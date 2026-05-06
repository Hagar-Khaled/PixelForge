import base64
import json
from datetime import datetime
from typing import Any, Dict, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenPair(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str
    access_expires_in: int
    refresh_expires_in: int
    device_id: Optional[str] = None


class RefreshRequest(BaseModel):
    refresh_token: Optional[str] = None
    device_id: Optional[str] = None


class UserBase(BaseModel):
    email: EmailStr


class UserCreate(UserBase):
    password: str = Field(min_length=6)


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    password: Optional[str] = Field(default=None, min_length=6)


class UserRead(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class UserProfileBase(BaseModel):
    display_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_b64: Optional[str] = None


class UserProfileUpdate(UserProfileBase):
    pass


class UserProfileRead(UserProfileBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


class UserSettingsRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    settings: Dict[str, Any]


class UserSettingsUpdate(BaseModel):
    settings: Dict[str, Any]


class SavedImageBase(BaseModel):
    name: str
    filter_name: Optional[str] = None
    is_ascii: bool = False
    ascii_text: Optional[str] = None
    image_b64: Optional[str] = None


class SavedImageCreate(SavedImageBase):
    pass


class SavedImageUpdate(BaseModel):
    name: Optional[str] = None
    filter_name: Optional[str] = None
    is_ascii: Optional[bool] = None
    ascii_text: Optional[str] = None
    image_b64: Optional[str] = None


class SavedImageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    filter_name: Optional[str] = None
    is_ascii: bool
    ascii_text: Optional[str] = None
    image_b64: Optional[str] = None
    created_at: datetime


def avatar_to_b64(raw: Optional[bytes]) -> Optional[str]:
    if raw is None:
        return None
    return base64.b64encode(raw).decode("utf-8")


def b64_to_bytes(data: Optional[str]) -> Optional[bytes]:
    if data is None:
        return None
    if data.startswith("data:") and "," in data:
        data = data.split(",", 1)[1]
    return base64.b64decode(data)


def settings_to_dict(raw: str) -> Dict[str, Any]:
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {}


def settings_to_json(data: Dict[str, Any]) -> str:
    return json.dumps(data)
