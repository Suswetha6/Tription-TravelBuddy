from pydantic import BaseModel
from typing import List, Any
from datetime import date

class TripBase(BaseModel):
    name: str
    start_date: date
    end_date: date
    itinerary: List[Any] = []
    expenses: List[Any] = []
    images: List[str] = []

class TripCreate(TripBase):
    pass

class TripResponse(TripBase):
    id: int
    
    class Config:
        orm_mode = True
