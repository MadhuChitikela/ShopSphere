from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, func
from app.database import get_db
from app.models.user import User
from app.models.order import Order, OrderItem, OrderStatus, PaymentStatus
from app.models.product import Product, InventoryLog
from app.schemas.analytics import AdminDashboardStats, LowStockProduct
from app.schemas.order import OrderResponse, OrderStatusUpdate, PaginatedOrders
from app.schemas.user import UserResponse
from app.services.auth_service import require_admin
from app.services.analytics_service import get_admin_dashboard_metrics

router = APIRouter(prefix="/admin", tags=["Admin Dashboard"])

@router.get("/analytics", response_model=AdminDashboardStats)
def get_analytics(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Retrieve full dashboard overview KPIs, sales trends, and inventory alerts"""
    return get_admin_dashboard_metrics(db)

@router.get("/orders", response_model=PaginatedOrders)
def list_all_orders(
    page: int = 1,
    page_size: int = 15,
    status: Optional[str] = None,
    search: Optional[str] = None,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Admin: Manage and filter all customer orders"""
    query = db.query(Order).join(User, User.id == Order.user_id, isouter=True)

    if status and isinstance(status, str) and status.strip():
        query = query.filter(Order.status == status.strip())

    if search and isinstance(search, str) and search.strip():
        search_term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Order.order_number.ilike(search_term),
                User.name.ilike(search_term),
                User.email.ilike(search_term)
            )
        )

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

@router.put("/orders/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    status_update: OrderStatusUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Admin: Advance order lifecycle (e.g. Processing -> Shipped -> Delivered)"""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    valid_statuses = [s.value for s in OrderStatus]
    new_status = status_update.status.lower()
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")

    old_status = order.status
    order.status = new_status
    if status_update.notes:
        order.notes = status_update.notes

    if new_status == OrderStatus.DELIVERED.value and order.payment_status == PaymentStatus.PENDING.value:
        order.payment_status = PaymentStatus.COMPLETED.value

    if new_status == OrderStatus.CANCELLED.value and old_status != OrderStatus.CANCELLED.value:
        order.payment_status = PaymentStatus.REFUNDED.value if order.payment_status == PaymentStatus.COMPLETED.value else PaymentStatus.FAILED.value
        for item in order.items:
            if item.product_id:
                prod = db.query(Product).filter(Product.id == item.product_id).first()
                if prod:
                    prod.stock += item.quantity
                    inv_log = InventoryLog(
                        product_id=prod.id,
                        change_amount=item.quantity,
                        reason=f"admin_cancel_{order.order_number}",
                        new_stock_level=prod.stock
                    )
                    db.add(inv_log)

    db.commit()
    db.refresh(order)
    return order

@router.get("/customers")
def list_customers(
    page: int = 1,
    page_size: int = 20,
    search: Optional[str] = None,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Admin: Customer directory with aggregate order counts and spend"""
    query = db.query(User).filter(User.role == "customer")
    if search and isinstance(search, str) and search.strip():
        search_term = f"%{search.strip()}%"
        query = query.filter(or_(User.name.ilike(search_term), User.email.ilike(search_term)))

    total = query.count()
    users = query.order_by(User.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()

    customer_list = []
    for u in users:
        order_stats = db.query(
            func.count(Order.id).label("total_orders"),
            func.sum(Order.total_amount).label("total_spent")
        ).filter(Order.user_id == u.id, Order.status != OrderStatus.CANCELLED.value).first()

        customer_list.append({
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "phone": u.phone,
            "avatar_url": u.avatar_url,
            "is_active": u.is_active,
            "created_at": u.created_at,
            "total_orders": int(order_stats.total_orders or 0),
            "total_spent": round(float(order_stats.total_spent or 0.0), 2)
        })

    return {
        "items": customer_list,
        "total": total,
        "page": page,
        "page_size": page_size
    }

@router.get("/inventory")
def get_inventory_management(
    low_stock_only: bool = False,
    search: Optional[str] = None,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Admin: Real-time stock audit list"""
    query = db.query(Product).filter(Product.is_active == True)
    if low_stock_only:
        query = query.filter(Product.stock <= 10)
    if search and isinstance(search, str) and search.strip():
        s = f"%{search.strip()}%"
        query = query.filter(or_(Product.name.ilike(s), Product.brand.ilike(s)))

    products = query.order_by(Product.stock.asc()).all()
    results = []
    for p in products:
        results.append({
            "id": p.id,
            "name": p.name,
            "brand": p.brand,
            "category": p.category.name if p.category else "Uncategorized",
            "price": p.price,
            "final_price": p.final_price,
            "stock": p.stock,
            "is_low_stock": p.stock <= 10,
            "image_url": p.images[0].image_url if p.images else None
        })
    return results
