from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from datetime import datetime, timezone

from app.models.event import Event
from app.schemas.event import EventCreateRequest, EventSearchQuery, EventUpdateRequest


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

def list_upcoming_events(db: Session) -> list[Event]:
    now = datetime.now(timezone.utc)
    return (
        db.query(Event)
        .filter(Event.event_datetime > now)
        .order_by(Event.event_datetime.asc())
        .all()
    )


def search_events(db: Session, q: EventSearchQuery) -> list[Event]:
    now = datetime.now(timezone.utc)
    query = db.query(Event).filter(Event.event_datetime > now)

    if q.name:
        query = query.filter(Event.name.ilike(f"%{q.name}%"))
    if q.venue:
        query = query.filter(Event.venue.ilike(f"%{q.venue}%"))
    if q.category:
        query = query.filter(Event.category == q.category)
    if q.min_price is not None:
        query = query.filter(Event.ticket_price >= q.min_price)
    if q.max_price is not None:
        query = query.filter(Event.ticket_price <= q.max_price)
    if q.from_date:
        query = query.filter(Event.event_datetime >= q.from_date)
    if q.to_date:
        query = query.filter(Event.event_datetime <= q.to_date)

    return query.order_by(Event.event_datetime.asc()).all()

def add_seats(db: Session, event_id: int, seats: int) -> Event:
    event = db.query(Event).filter(Event.id == event_id).with_for_update().first()
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    event.total_seats += seats
    event.available_seats += seats
    db.commit()
    db.refresh(event)
    return event


def update_event(db: Session, event_id: int, payload: EventUpdateRequest) -> Event:
    event = (
        db.query(Event).filter(Event.id == event_id).with_for_update().first()
    )
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    # Unique code check — only if the code is actually changing
    if payload.event_code and payload.event_code != event.event_code:
        clash = (
            db.query(Event)
            .filter(Event.event_code == payload.event_code, Event.id != event_id)
            .first()
        )
        if clash:
            raise HTTPException(
                status_code=409,
                detail=f"Event code '{payload.event_code}' already exists",
            )

    # Seat capacity validation — cannot reduce below already-booked count
    if payload.total_seats is not None:
        booked = event.total_seats - event.available_seats
        if payload.total_seats < booked:
            raise HTTPException(
                status_code=400,
                detail=f"Cannot reduce total seats below {booked} already booked",
            )
        diff = payload.total_seats - event.total_seats
        event.total_seats = payload.total_seats
        event.available_seats += diff

    # Apply the simple scalar fields
    for field in (
        "event_code",
        "name",
        "venue",
        "category",
        "event_datetime",
        "ticket_price",
    ):
        value = getattr(payload, field)
        if value is not None:
            setattr(event, field, value)

    db.commit()
    db.refresh(event)
    return event

def delete_event(db: Session, event_id: int) -> None:
    event = db.query(Event).filter(Event.id == event_id).first()
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    try:
        db.delete(event)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Cannot delete event with existing bookings",
        )