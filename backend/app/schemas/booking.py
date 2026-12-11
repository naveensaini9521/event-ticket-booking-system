from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field


class BookingRequest(BaseModel):
    tickets: int = Field(ge=1)

class BookingEventSummary(BaseModel):
    id: int
    name: str
    venue: str
    event_datetime: datetime

    model_config = {"from_attributes": True}

class BookingResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    tickets: int
    ticket_price: Decimal
    total_price: Decimal
    status: str
    booked_at: datetime
    event: BookingEventSummary | None = None


    model_config = {"from_attributes": True}
    
class BookingCancelResponse(BaseModel):
    id: int
    status: str
    seats_restored: int