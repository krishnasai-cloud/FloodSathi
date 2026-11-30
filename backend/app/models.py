from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime
from .database import Base

class EmergencyRequest(Base):
    __tablename__ = "requests"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), default="")
    phone = Column(String(30), default="")
    location = Column(String(300), default="")
    description = Column(Text, nullable=False)
    category = Column(String(60), default="Rescue")
    priority = Column(String(20), default="Medium")
    status = Column(String(30), default="Received")
    language = Column(String(20), default="en-IN")
    created_at = Column(DateTime, default=datetime.utcnow)

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    message = Column(Text, nullable=False)
    area = Column(String(200), default="All areas")
    created_at = Column(DateTime, default=datetime.utcnow)
