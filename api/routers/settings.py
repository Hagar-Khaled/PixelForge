from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from audit import log_event
from deps import get_current_user, get_db
from models import UserSettings
from schemas import UserSettingsRead, UserSettingsUpdate, settings_to_dict, settings_to_json
from security import csrf_protect

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("/me", response_model=UserSettingsRead)
def get_settings(current_user=Depends(get_current_user)):
    settings: UserSettings = current_user.settings
    return UserSettingsRead(settings=settings_to_dict(settings.settings_json))


@router.put("/me", response_model=UserSettingsRead)
def update_settings(
    payload: UserSettingsUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _: None = Depends(csrf_protect),
):
    settings: UserSettings = current_user.settings
    settings.settings_json = settings_to_json(payload.settings)
    db.commit()
    db.refresh(settings)
    log_event(db, "settings.update", request, user_id=current_user.id)
    return UserSettingsRead(settings=settings_to_dict(settings.settings_json))
