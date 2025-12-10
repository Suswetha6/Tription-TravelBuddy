from fastapi import APIRouter, Depends
from database import SessionLocal
from sqlalchemy.orm import Session
import models , schemas

router = APIRouter(prefix="/trips", tags=["Trips"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/", response_model=schemas.TripResponse)
def create_trip(data: schemas.TripCreate, db: Session = Depends(get_db)):
    trip = models.Trip(**data.dict())
    db.add(trip)
    db.commit()
    db.refresh(trip)
    return trip

@router.get("/", response_model=list[schemas.TripResponse] )
def get_trips(db: Session = Depends(get_db)):
    
    return db.query(models.Trip).all()

@router.put("/{trip_id}", response_model=schemas.TripResponse)
def update_trip(trip_id: int, data: schemas.TripCreate, db: Session = Depends(get_db)):
    trip = db.query(models.Trip).filter(models.Trip.id == trip_id).first()
    if not trip:
        # In a real app, raise HTTPException(status_code=404, detail="Trip not found")
        return None
    
    for key, value in data.dict().items():
        setattr(trip, key, value)
    
    db.commit()
    db.refresh(trip)
    return trip

@router.delete("/{trip_id}")
def delete_trip(trip_id: int, db: Session = Depends(get_db)):
    trip = db.query(models.Trip).filter(models.Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    
    db.delete(trip)
    db.commit()
    return {"message": "Trip deleted successfully"}
