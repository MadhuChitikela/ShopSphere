from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field

class OrderItemResponse(BaseModel):
    id: int
    product_id: Optional[int]
    product_name: str
    product_image: Optional[str]
    price: float
    quantity: int
    subtotal: float

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    address_id: int
    notes: Optional[str] = None
    payment_method: str = "razorpay"

class OrderStatusUpdate(BaseModel):
    status: str = Field(..., description="pending, confirmed, processing, shipped, delivered, cancelled")
    notes: Optional[str] = None

class OrderResponse(BaseModel):
    id: int
    order_number: str
    user_id: Optional[int]
    status: str
    payment_status: str
    payment_method: str
    subtotal: float
    discount_amount: float
    shipping_fee: float
    total_amount: float
    shipping_address_snapshot: str
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse] = []

    class Config:
        from_attributes = True

class PaginatedOrders(BaseModel):
    items: List[OrderResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
