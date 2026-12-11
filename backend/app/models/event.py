from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import CheckConstraint, DateTime, Integer, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Event(Base):
    __tablename__ = "events"

    __table_args__ = (
        CheckConstraint("available_seats <= total_seats", name="ck_events_available_lte_total"),
        CheckConstraint("available_seats >= 0", name="ck_events_available_non_negative"),
        CheckConstraint("total_seats >= 0", name="ck_events_total_non_negative"),
        CheckConstraint("ticket_price >= 0", name="ck_events_price_non_negative"),
        CheckConstraint("category IN ('concert','conference','sports','theatre')", name="ck_events_category_valid"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    event_code: Mapped[str] = mapped_column(String(50), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    venue: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    event_datetime: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    ticket_price: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    total_seats: Mapped[int] = mapped_column(Integer, nullable=False)
    available_seats: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now())

    bookings: Mapped[list["Booking"]] = relationship(back_populates="event", cascade="all, delete-orphan")  # noqa: F821

    def is_sold_out(self) -> bool:
        return self.available_seats <= 0

    def is_in_the_past(self, now: datetime | None = None) -> bool:
        now = now or datetime.now(timezone.utc)
        return self.event_datetime <= now

    def __repr__(self) -> str:
        return f"<Event id={self.id} code={self.event_code!r} available={self.available_seats}/{self.total_seats}>"