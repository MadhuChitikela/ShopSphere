from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.order import Order, OrderStatus, PaymentStatus, Payment
from app.schemas.payment import (
    RazorpayOrderCreate, RazorpayOrderResponse, RazorpayPaymentVerify, PaymentResponse
)
from app.schemas.order import OrderResponse
from app.services.auth_service import get_current_user
from app.services.razorpay_service import razorpay_service

router = APIRouter(prefix="/payments", tags=["Payments (Razorpay Test Mode)"])

@router.post("/razorpay/create-order", response_model=RazorpayOrderResponse)
def create_razorpay_order(
    req: RazorpayOrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Step 1: Create a Razorpay test mode payment order for an existing ShopSphere order.
    """
    order = db.query(Order).filter(Order.id == req.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if current_user.role != "admin" and order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Unauthorized access to order")

    if order.payment_status == PaymentStatus.COMPLETED.value:
        raise HTTPException(status_code=400, detail="This order is already paid")

    # Call Razorpay service
    rzp_order = razorpay_service.create_order(
        amount=order.total_amount,
        receipt=order.order_number,
        currency="INR"
    )

    # Record Payment in database
    payment = Payment(
        order_id=order.id,
        razorpay_order_id=rzp_order["id"],
        amount=order.total_amount,
        currency="INR",
        status="created"
    )
    db.add(payment)
    db.commit()

    return RazorpayOrderResponse(
        razorpay_order_id=rzp_order["id"],
        amount=rzp_order["amount"],
        currency=rzp_order["currency"],
        key_id=rzp_order["key_id"],
        order_id=order.id,
        order_number=order.order_number,
        is_test_mode=razorpay_service.is_test_mode
    )

@router.post("/razorpay/verify", response_model=OrderResponse)
def verify_razorpay_payment(
    verify_data: RazorpayPaymentVerify,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Step 2: Server-side cryptographic signature verification of Razorpay payment.
    Never trusts frontend claims without HMAC SHA-256 validation.
    """
    order = db.query(Order).filter(Order.id == verify_data.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if current_user.role != "admin" and order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Unauthorized access to order")

    # Verify signature
    is_valid, msg = razorpay_service.verify_signature(
        razorpay_order_id=verify_data.razorpay_order_id,
        razorpay_payment_id=verify_data.razorpay_payment_id,
        razorpay_signature=verify_data.razorpay_signature
    )

    if not is_valid:
        # Mark payment failed
        payment = db.query(Payment).filter(
            Payment.order_id == order.id,
            Payment.razorpay_order_id == verify_data.razorpay_order_id
        ).first()
        if payment:
            payment.status = "failed"
            payment.error_message = msg
            db.commit()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Payment signature verification failed: {msg}"
        )

    # Find or update payment record
    payment = db.query(Payment).filter(
        Payment.order_id == order.id,
        Payment.razorpay_order_id == verify_data.razorpay_order_id
    ).first()

    if not payment:
        payment = Payment(
            order_id=order.id,
            razorpay_order_id=verify_data.razorpay_order_id,
            amount=order.total_amount,
            currency="INR"
        )
        db.add(payment)

    payment.razorpay_payment_id = verify_data.razorpay_payment_id
    payment.razorpay_signature = verify_data.razorpay_signature
    payment.status = "captured"

    # Update order status
    order.payment_status = PaymentStatus.COMPLETED.value
    order.status = OrderStatus.CONFIRMED.value

    db.commit()
    db.refresh(order)
    return order

@router.post("/razorpay/failed")
def handle_failed_payment(
    req: RazorpayOrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Logs payment failure or abandonment"""
    order = db.query(Order).filter(Order.id == req.order_id).first()
    if order and (current_user.role == "admin" or order.user_id == current_user.id):
        order.payment_status = PaymentStatus.FAILED.value
        db.commit()
    return {"message": "Payment marked as failed"}
