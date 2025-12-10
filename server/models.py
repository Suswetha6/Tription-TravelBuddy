from sqlalchemy import Column, Integer, String, Date
from sqlalchemy.types import JSON
from database import Base

class Trip(Base):
    __tablename__ = "trips"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    start_date = Column(Date)
    end_date = Column(Date)
    itinerary = Column(JSON, default=[])
    expenses = Column(JSON, default=[])
    images = Column(JSON, default=[])