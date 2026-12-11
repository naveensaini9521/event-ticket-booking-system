from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.event import Event
from app.schemas.event import EventCreateRequest


def create_event(db: Session, payload: EventCreateRequest) -> Event:
    existing = db.query(Event).filter(Event.event_code == payload.event_code).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Event code '{payload.event_code}' already exists",
        )

    event = Event(
        event_code=payload.event_code,
        name=payload.name,
        venue=payload.venue,
        category=payload.category,
        event_datetime=payload.event_datetime,
        ticket_price=payload.ticket_price,
        total_seats=payload.total_seats,
        available_seats=payload.total_seats,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event