from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from audit import log_event
from deps import get_current_user, get_db
from models import UserProfile
from schemas import UserProfileRead, UserProfileUpdate, avatar_to_b64, b64_to_bytes
from security import csrf_protect

router = APIRouter(prefix="/profiles", tags=["profiles"])


@router.get("/me", response_model=UserProfileRead)
def get_profile(current_user=Depends(get_current_user)):
    profile = current_user.profile
    return UserProfileRead(
        id=profile.id,
        display_name=profile.display_name,
        bio=profile.bio,
        avatar_b64=avatar_to_b64(profile.avatar_image),
    )


@router.put("/me", response_model=UserProfileRead)
def update_profile(
    payload: UserProfileUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _: None = Depends(csrf_protect),
):
    profile: UserProfile = current_user.profile
    if payload.display_name is not None:
        profile.display_name = payload.display_name
    if payload.bio is not None:
        profile.bio = payload.bio
    if payload.avatar_b64 is not None:
        profile.avatar_image = b64_to_bytes(payload.avatar_b64)

    db.commit()
    db.refresh(profile)
    log_event(db, "profiles.update", request, user_id=current_user.id)
    return UserProfileRead(
        id=profile.id,
        display_name=profile.display_name,
        bio=profile.bio,
        avatar_b64=avatar_to_b64(profile.avatar_image),
    )
