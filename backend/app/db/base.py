from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

from app.models.user import User       # noqa
from app.models.event import Event     # noqa
from app.models.booking import Booking # noqa