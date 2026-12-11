from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_admin
from app.db.session import get_db
from app.models.user import User
from app.schemas.event import EventCreateRequest, EventResponse
from app.services.event_service import create_event

router = APIRouter(prefix="/api/events", tags=["events"])


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create(
    payload: EventCreateRequest,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    return create_event(db, payload)