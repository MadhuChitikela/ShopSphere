import json
import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, Address
from app.models.product import Product, InventoryLog
from app.models.cart import Cart, CartItem
from app.models.order import Order, OrderItem, OrderStatus, PaymentStatus, Payment
from app.schemas.order import OrderCreate, OrderResponse, PaginatedOrders
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/orders", tags=["Orders & Checkout"])

def generate_order_number() -> str:
    """Generates unique professional order identifier like ORD-20261127-A8B9C"""
    now = datetime.utcnow().strftime("%Y%m%d")
    short_uuid = uuid.uuid4().hex[:6].upper()
    return f"ORD-{now}-{short_uuid}"

@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order_from_cart(
    order_in: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Checkout: Validates cart, address and stock, locks inventory,
    creates the order record, order items, and empties user cart.
    """
    # 1. Verify address
    address = db.query(Address).filter(
        Address.id == order_in.address_id,
        Address.user_id == current_user.id
    ).first()
    if not address:
        raise HTTPException(status_code=400, detail="Invalid shipping address selected")

    # 2. Get user cart
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart or not cart.items:
        raise HTTPException(status_code=400, detail="Your shopping cart is empty")

    # 3. Validate stock for all items
    order_items_data = []
    subtotal = 0.0
    discount_amount = 0.0

    for item in cart.items:
        prod = item.product
        if not prod or not prod.is_active:
            raise HTTPException(status_code=400, detail=f"Product is no longer available")
        if item.quantity > prod.stock:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for '{prod.name}'. Requested: {item.quantity}, Available: {prod.stock}"
            )

        orig_price = float(prod.price)
        final_price = float(prod.final_price)
        qty = item.quantity

        line_subtotal = round(orig_price * qty, 2)
        line_total = round(final_price * qty, 2)
        line_discount = round(line_subtotal - line_total, 2)

        subtotal += line_subtotal
        discount_amount += line_discount

        order_items_data.append({
            "product": prod,
            "product_id": prod.id,
            "product_name": prod.name,
            "product_image": prod.images[0].image_url if prod.images else None,
            "price": final_price,
            "quantity": qty,
            "subtotal": line_total
        })

    # 4. Calculate shipping & total
    net_items_total = subtotal - discount_amount
    shipping_fee = 0.0 if net_items_total >= 500 else 50.0
    total_amount = round(net_items_total + shipping_fee, 2)

    # 5. Snapshot shipping address
    address_snapshot = {
        "full_name": address.full_name,
        "phone": address.phone,
        "street": address.street,
        "city": address.city,
        "state": address.state,
        "postal_code": address.postal_code,
        "country": address.country
    }

    # 6. Create Order record
    order_number = generate_order_number()
    order = Order(
        order_number=order_number,
        user_id=current_user.id,
        address_id=address.id,
        shipping_address_snapshot=json.dumps(address_snapshot),
        subtotal=round(subtotal, 2),
        discount_amount=round(discount_amount, 2),
        shipping_fee=shipping_fee,
        total_amount=total_amount,
        status=OrderStatus.PENDING.value,
        payment_status=PaymentStatus.PENDING.value,
        payment_method=order_in.payment_method,
        notes=order_in.notes
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    # 7. Create OrderItems & deduct inventory stock
    for item_data in order_items_data:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item_data["product_id"],
            product_name=item_data["product_name"],
            product_image=item_data["product_image"],
            price=item_data["price"],
            quantity=item_data["quantity"],
            subtotal=item_data["subtotal"]
        )
        db.add(order_item)

        # Inventory deduction & log
        prod = item_data["product"]
        prod.stock -= item_data["quantity"]
        inv_log = InventoryLog(
            product_id=prod.id,
            change_amount=-item_data["quantity"],
            reason=f"order_{order.order_number}",
            new_stock_level=prod.stock
        )
        db.add(inv_log)

    # 8. Clear user cart
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()

    db.commit()
    db.refresh(order)
    return order

@router.get("", response_model=PaginatedOrders)
def list_my_orders(
    page: int = 1,
    page_size: int = 10,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve paginated order history for the current customer"""
    query = db.query(Order).filter(Order.user_id == current_user.id)
    if status and isinstance(status, str) and status.strip():
        query = query.filter(Order.status == status.strip())

    total = query.count()
    total_pages = (total + page_size - 1) // page_size if total > 0 else 0
    orders = query.order_by(Order.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()

    return PaginatedOrders(
        items=orders,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

@router.get("/{order_id}", response_model=OrderResponse)
def get_order_by_id(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get full order details with receipt breakdown and status timeline"""
    query = db.query(Order).filter(Order.id == order_id)
    if current_user.role != "admin":
        query = query.filter(Order.user_id == current_user.id)

    order = query.first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    return order

@router.post("/{order_id}/cancel", response_model=OrderResponse)
def cancel_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Cancel order if not yet shipped and restore inventory stock"""
    query = db.query(Order).filter(Order.id == order_id)
    if current_user.role != "admin":
        query = query.filter(Order.user_id == current_user.id)

    order = query.first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status in (OrderStatus.SHIPPED.value, OrderStatus.DELIVERED.value, OrderStatus.CANCELLED.value):
        raise HTTPException(
            status_code=400,
            detail=f"Order cannot be cancelled in its current status: '{order.status}'"
        )

    order.status = OrderStatus.CANCELLED.value
    order.payment_status = PaymentStatus.REFUNDED.value if order.payment_status == PaymentStatus.COMPLETED.value else PaymentStatus.FAILED.value

    # Restore inventory
    for item in order.items:
        if item.product_id:
            prod = db.query(Product).filter(Product.id == item.product_id).first()
            if prod:
                prod.stock += item.quantity
                inv_log = InventoryLog(
                    product_id=prod.id,
                    change_amount=item.quantity,
                    reason=f"cancel_{order.order_number}",
                    new_stock_level=prod.stock
                )
                db.add(inv_log)

    db.commit()
    db.refresh(order)
    return order
