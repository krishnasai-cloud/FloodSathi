from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class RequestCreate(BaseModel):
    name: str = ""
    phone: str = ""
    location: str = ""
    description: str = Field(min_length=3, max_length=5000)
    category: str = "Rescue"
    priority: Optional[str] = None
    language: str = "en-IN"

class RequestUpdate(BaseModel):
    status: str

class RequestOut(BaseModel):
    id: int
    name: str
    phone: str
    location: str
    description: str
    category: str
    priority: str
    status: str
    language: str
    created_at: datetime
    class Config:
        from_attributes = True

class AlertCreate(BaseModel):
    message: str
    area: str = "All areas"

class AlertOut(BaseModel):
    id: int
    message: str
    area: str
    created_at: datetime
    class Config:
        from_attributes = True
