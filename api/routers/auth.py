from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Body, Depends, HTTPException, Request, Response, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from audit import log_event
from auth_utils import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    ACCESS_COOKIE_NAME,
    CSRF_COOKIE_NAME,
    COOKIE_SAMESITE,
    COOKIE_SECURE,
    REFRESH_TOKEN_EXPIRE_DAYS,
    REFRESH_COOKIE_NAME,
    create_access_token,
    create_refresh_token,
    decode_refresh_token,
    generate_csrf_token,
    hash_password,
    hash_token,
    verify_password,
)
from deps import get_current_user, get_db
from models import RefreshToken, User, UserProfile, UserSettings
from schemas import RefreshRequest, TokenPair, UserCreate, UserRead
from schemas import settings_to_json
from security import csrf_protect

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserRead)
def register(payload: UserCreate, request: Request, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    user = User(email=payload.email, password_hash=hash_password(payload.password))
    db.add(user)
    db.flush()

    profile = UserProfile(user_id=user.id)
    settings = UserSettings(user_id=user.id, settings_json=settings_to_json({}))
    db.add(profile)
    db.add(settings)
    db.commit()
    db.refresh(user)
    log_event(db, "auth.register", request, user_id=user.id)
    return user


def _issue_tokens(db: Session, user: User, device_id: Optional[str]) -> TokenPair:
    access_token = create_access_token(user.email, expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    refresh_token = create_refresh_token(user.email, expires_delta=timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS))

    token_record = RefreshToken(
        user_id=user.id,
        token_hash=hash_token(refresh_token),
        device_id=device_id,
        expires_at=datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS),
    )
    db.add(token_record)
    db.commit()

    return TokenPair(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        access_expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        refresh_expires_in=REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        device_id=device_id,
    )


def _set_auth_cookies(response: Response, tokens: TokenPair, csrf_token: str) -> None:
    response.set_cookie(
        ACCESS_COOKIE_NAME,
        tokens.access_token,
        httponly=True,
        samesite=COOKIE_SAMESITE,
        secure=COOKIE_SECURE,
        max_age=tokens.access_expires_in,
    )
    response.set_cookie(
        REFRESH_COOKIE_NAME,
        tokens.refresh_token,
        httponly=True,
        samesite=COOKIE_SAMESITE,
        secure=COOKIE_SECURE,
        max_age=tokens.refresh_expires_in,
    )
    response.set_cookie(
        CSRF_COOKIE_NAME,
        csrf_token,
        httponly=False,
        samesite=COOKIE_SAMESITE,
        secure=COOKIE_SECURE,
        max_age=tokens.refresh_expires_in,
    )


def _revoke_all_tokens(db: Session, user_id: int) -> None:
    db.query(RefreshToken).filter(
        RefreshToken.user_id == user_id,
        RefreshToken.revoked_at.is_(None),
    ).update({RefreshToken.revoked_at: datetime.utcnow()})
    db.commit()


@router.post("/login", response_model=TokenPair)
def login(
    request: Request,
    response: Response,
    set_cookies: bool = False,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        log_event(db, "auth.login_failed", request, detail={"email": form_data.username})
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    device_id = request.headers.get("x-device-id")
    tokens = _issue_tokens(db, user, device_id)
    if set_cookies:
        csrf_token = generate_csrf_token()
        _set_auth_cookies(response, tokens, csrf_token)
    log_event(db, "auth.login", request, user_id=user.id, detail={"device_id": device_id})
    return tokens


@router.post("/refresh", response_model=TokenPair)
def refresh_tokens(
    request: Request,
    response: Response,
    payload: RefreshRequest = Body(default=RefreshRequest()),
    set_cookies: bool = False,
    _: None = Depends(csrf_protect),
    db: Session = Depends(get_db),
):
    refresh_token = payload.refresh_token or request.cookies.get(REFRESH_COOKIE_NAME)
    device_id = payload.device_id or request.headers.get("x-device-id")
    if not refresh_token:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Refresh token required")

    subject = decode_refresh_token(refresh_token)
    if subject is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    user = db.query(User).filter(User.email == subject).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    token_hash = hash_token(refresh_token)
    token_record = (
        db.query(RefreshToken)
        .filter(
            RefreshToken.user_id == user.id,
            RefreshToken.token_hash == token_hash,
        )
        .first()
    )

    if not token_record:
        log_event(db, "auth.refresh_invalid", request, user_id=user.id, detail={"device_id": device_id})
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token expired or revoked")

    if token_record.revoked_at is not None:
        _revoke_all_tokens(db, user.id)
        log_event(db, "auth.refresh_reuse_detected", request, user_id=user.id, detail={"device_id": device_id})
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token revoked")

    if token_record.expires_at <= datetime.utcnow():
        token_record.revoked_at = datetime.utcnow()
        db.commit()
        log_event(db, "auth.refresh_expired", request, user_id=user.id, detail={"device_id": device_id})
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token expired")

    if device_id and token_record.device_id and token_record.device_id != device_id:
        log_event(db, "auth.refresh_device_mismatch", request, user_id=user.id)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Device mismatch")

    token_record.revoked_at = datetime.utcnow()
    token_record.last_used_at = datetime.utcnow()

    tokens = _issue_tokens(db, user, token_record.device_id or device_id)
    token_record.replaced_by_hash = hash_token(tokens.refresh_token)
    db.commit()

    if set_cookies:
        csrf_token = generate_csrf_token()
        _set_auth_cookies(response, tokens, csrf_token)
    log_event(db, "auth.refresh", request, user_id=user.id, detail={"device_id": device_id})
    return tokens


@router.post("/logout", status_code=204)
def logout(
    request: Request,
    response: Response,
    payload: RefreshRequest = Body(default=RefreshRequest()),
    _: None = Depends(csrf_protect),
    db: Session = Depends(get_db),
):
    refresh_token = payload.refresh_token or request.cookies.get(REFRESH_COOKIE_NAME)
    if not refresh_token:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Refresh token required")

    token_hash = hash_token(refresh_token)
    token_record = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
    if token_record and token_record.revoked_at is None:
        token_record.revoked_at = datetime.utcnow()
        db.commit()
        log_event(db, "auth.logout", request, user_id=token_record.user_id)
    response.delete_cookie(ACCESS_COOKIE_NAME)
    response.delete_cookie(REFRESH_COOKIE_NAME)
    response.delete_cookie(CSRF_COOKIE_NAME)
    return None


@router.post("/logout-all", status_code=204)
def logout_all(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _revoke_all_tokens(db, current_user.id)
    response.delete_cookie(ACCESS_COOKIE_NAME)
    response.delete_cookie(REFRESH_COOKIE_NAME)
    response.delete_cookie(CSRF_COOKIE_NAME)
    log_event(db, "auth.logout_all", request, user_id=current_user.id)
    return None
