from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field
from app.schemas.user import UserResponse

class ReviewCreate(BaseModel):
    product_id: int
    rating: int = Field(..., ge=1, le=5)
    title: Optional[str] = Field(None, max_length=150)
    comment: str = Field(..., min_length=5)

class ReviewResponse(BaseModel):
    id: int
    product_id: int
    user_id: int
    rating: int
    title: Optional[str]
    comment: str
    is_verified_purchase: bool
    created_at: datetime
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True
