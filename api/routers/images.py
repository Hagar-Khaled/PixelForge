import base64
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from audit import log_event
from deps import get_current_user, get_db
from models import SavedImage
from schemas import SavedImageCreate, SavedImageRead, SavedImageUpdate, b64_to_bytes
from security import csrf_protect

router = APIRouter(prefix="/images", tags=["images"])


def _to_read(model: SavedImage, include_data: bool = True) -> SavedImageRead:
    image_b64 = None
    if include_data and model.image_data:
        image_b64 = base64.b64encode(model.image_data).decode("utf-8")

    return SavedImageRead(
        id=model.id,
        name=model.name,
        filter_name=model.filter_name,
        is_ascii=model.is_ascii,
        ascii_text=model.ascii_text,
        image_b64=image_b64,
        created_at=model.created_at,
    )


@router.post("", response_model=SavedImageRead)
def create_image(
    payload: SavedImageCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _: None = Depends(csrf_protect),
):
    image_data = b64_to_bytes(payload.image_b64)
    item = SavedImage(
        user_id=current_user.id,
        name=payload.name,
        filter_name=payload.filter_name,
        is_ascii=payload.is_ascii,
        ascii_text=payload.ascii_text,
        image_data=image_data,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    log_event(db, "images.create", request, user_id=current_user.id, detail={"image_id": item.id})
    return _to_read(item, include_data=True)


@router.get("", response_model=List[SavedImageRead])
def list_images(
    include_data: bool = False,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    items = db.query(SavedImage).filter(SavedImage.user_id == current_user.id).all()
    return [_to_read(item, include_data=include_data) for item in items]


@router.get("/{image_id}", response_model=SavedImageRead)
def get_image(
    image_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    item = (
        db.query(SavedImage)
        .filter(SavedImage.id == image_id, SavedImage.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image not found")
    return _to_read(item, include_data=True)


@router.put("/{image_id}", response_model=SavedImageRead)
def update_image(
    image_id: int,
    payload: SavedImageUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _: None = Depends(csrf_protect),
):
    item = (
        db.query(SavedImage)
        .filter(SavedImage.id == image_id, SavedImage.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image not found")

    if payload.name is not None:
        item.name = payload.name
    if payload.filter_name is not None:
        item.filter_name = payload.filter_name
    if payload.is_ascii is not None:
        item.is_ascii = payload.is_ascii
    if payload.ascii_text is not None:
        item.ascii_text = payload.ascii_text
    if payload.image_b64 is not None:
        item.image_data = b64_to_bytes(payload.image_b64)

    db.commit()
    db.refresh(item)
    log_event(db, "images.update", request, user_id=current_user.id, detail={"image_id": item.id})
    return _to_read(item, include_data=True)


@router.delete("/{image_id}", status_code=204)
def delete_image(
    image_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _: None = Depends(csrf_protect),
):
    item = (
        db.query(SavedImage)
        .filter(SavedImage.id == image_id, SavedImage.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image not found")

    db.delete(item)
    db.commit()
    log_event(db, "images.delete", request, user_id=current_user.id, detail={"image_id": image_id})
    return None
