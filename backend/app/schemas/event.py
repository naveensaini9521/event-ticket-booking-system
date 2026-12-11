from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field


Category = Literal["concert", "conference", "sports", "theatre"]


class EventCreateRequest(BaseModel):
    event_code: str = Field(min_length=1, max_length=50)
    name: str = Field(min_length=1, max_length=200)
    venue: str = Field(min_length=1, max_length=200)
    category: Category
    event_datetime: datetime
    ticket_price: Decimal = Field(gt=0)
    total_seats: int = Field(ge=1)


class EventResponse(BaseModel):
    id: int
    event_code: str
    name: str
    venue: str
    category: str
    event_datetime: datetime
    ticket_price: Decimal
    total_seats: int
    available_seats: int

    model_config = {"from_attributes": True}