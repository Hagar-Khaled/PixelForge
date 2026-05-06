import json
from typing import Any, Dict, Optional

from fastapi import Request
from sqlalchemy.orm import Session

from models import AuditLog


def log_event(
    db: Session,
    event: str,
    request: Request,
    user_id: Optional[int] = None,
    detail: Optional[Dict[str, Any]] = None,
) -> None:
    record = AuditLog(
        user_id=user_id,
        event=event,
        detail_json=json.dumps(detail or {}),
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    db.add(record)
    db.commit()
