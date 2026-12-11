from datetime import datetime
from decimal import Decimal
from typing import Literal

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_admin
from app.db.session import get_db
from app.models.user import User
from app.schemas.event import (
    Category,
    EventCreateRequest,
    EventResponse,
    EventSearchQuery,
)
from app.services.event_service import (
    create_event,
    list_upcoming_events,
    search_events,
)

router = APIRouter(prefix="/api/events", tags=["events"])


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create(
    payload: EventCreateRequest,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    return create_event(db, payload)


@router.get("", response_model=list[EventResponse])
def list_events(db: Session = Depends(get_db)):
    return list_upcoming_events(db)


@router.get("/search", response_model=list[EventResponse])
def search(
    name: str | None = Query(None),
    venue: str | None = Query(None),
    category: Category | None = Query(None),
    min_price: Decimal | None = Query(None),
    max_price: Decimal | None = Query(None),
    from_date: datetime | None = Query(None),
    to_date: datetime | None = Query(None),
    db: Session = Depends(get_db),
):
    q = EventSearchQuery(
        name=name,
        venue=venue,
        category=category,
        min_price=min_price,
        max_price=max_price,
        from_date=from_date,
        to_date=to_date,
    )
    return search_events(db, q)