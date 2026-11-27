from typing import Optional
from datetime import datetime
from pydantic import BaseModel

class RazorpayOrderCreate(BaseModel):
    order_id: int

class RazorpayOrderResponse(BaseModel):
    razorpay_order_id: str
    amount: int # Amount in paise (e.g. 50000 = Rs. 500.00)
    currency: str
    key_id: str
    order_id: int
    order_number: str
    is_test_mode: bool

class RazorpayPaymentVerify(BaseModel):
    order_id: int
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

class PaymentResponse(BaseModel):
    id: int
    order_id: int
    razorpay_order_id: Optional[str]
    razorpay_payment_id: Optional[str]
    amount: float
    currency: str
    status: str
    payment_method: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
