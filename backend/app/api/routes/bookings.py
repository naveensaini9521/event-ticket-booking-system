from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.booking import (
    BookingCancelResponse,
    BookingRequest,
    BookingResponse,
)
from app.services.booking_service import (
    book_tickets,
    cancel_booking,
    list_user_bookings,
)

# 1. Router for Events (Booking)
events_router = APIRouter(prefix="/api/events", tags=["bookings"])

# 2. Router for Bookings (Me & Cancel)
bookings_router = APIRouter(prefix="/api/bookings", tags=["bookings"])


@events_router.post(
    "/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def book(
    event_id: int,
    payload: BookingRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return book_tickets(db, event_id, current_user, payload)


@bookings_router.get("/me", response_model=list[BookingResponse])
def my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return list_user_bookings(db, current_user)


@bookings_router.post("/{booking_id}/cancel", response_model=BookingCancelResponse)
def cancel(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = cancel_booking(db, booking_id, current_user)
    return {
        "id": booking.id,
        "status": booking.status,
        "seats_restored": booking.tickets,
    }