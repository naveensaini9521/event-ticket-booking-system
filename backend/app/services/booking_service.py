from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User
from app.schemas.booking import BookingRequest


def book_tickets(
    db: Session, event_id: int, user: User, payload: BookingRequest
) -> Booking:
    # Lock the event row for the duration of the transaction.
    # This prevents two concurrent bookings from overselling the last seat.
    event = (
        db.query(Event)
        .filter(Event.id == event_id)
        .with_for_update()
        .first()
    )
    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )

    if event.event_datetime <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot book a past event",
        )

    if payload.tickets > event.available_seats:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only {event.available_seats} seats available",
        )

    total_price = event.ticket_price * payload.tickets
    booking = Booking(
        user_id=user.id,
        event_id=event.id,
        tickets=payload.tickets,
        ticket_price=event.ticket_price,
        total_price=total_price,
        status="confirmed",
    )
    event.available_seats -= payload.tickets

    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking

def list_user_bookings(db: Session, user: User) -> list[Booking]:
    return (
        db.query(Booking)
        .options(joinedload(Booking.event))
        .filter(Booking.user_id == user.id)
        .order_by(Booking.booked_at.desc())
        .all()
    )


def cancel_booking(db: Session, booking_id: int, user: User) -> Booking:
    booking = (
        db.query(Booking)
        .filter(Booking.id == booking_id)
        .with_for_update()
        .first()
    )
    if booking is None:
        raise HTTPException(status_code=404, detail="Booking not found")

    if booking.user_id != user.id:
        raise HTTPException(status_code=403, detail="Not your booking")

    if booking.status == "cancelled":
        raise HTTPException(status_code=400, detail="Booking already cancelled")

    event = db.query(Event).filter(Event.id == booking.event_id).with_for_update().first()
    if event.event_datetime <= datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Cannot cancel a past event")

    booking.status = "cancelled"
    booking.cancelled_at = datetime.now(timezone.utc)
    event.available_seats += booking.tickets

    db.commit()
    db.refresh(booking)
    return booking