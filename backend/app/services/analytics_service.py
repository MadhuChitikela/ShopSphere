from datetime import datetime, timedelta
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from app.models.order import Order, OrderItem, OrderStatus, PaymentStatus
from app.models.user import User
from app.models.product import Product
from app.schemas.analytics import AdminDashboardStats, BestSellerItem, LowStockProduct, SalesTrendPoint
from app.schemas.order import OrderResponse

def get_admin_dashboard_metrics(db: Session) -> AdminDashboardStats:
    """Computes comprehensive e-commerce analytics for admin dashboard"""
    # 1. Total Sales (excluding cancelled orders)
    total_sales_query = db.query(func.sum(Order.total_amount)).filter(
        Order.status != OrderStatus.CANCELLED.value
    ).scalar()
    total_sales = float(total_sales_query or 0.0)

    # 2. Total Orders
    total_orders = db.query(func.count(Order.id)).scalar() or 0

    # 3. Total Customers
    total_customers = db.query(func.count(User.id)).filter(User.role == "customer").scalar() or 0

    # 4. Total Products
    total_products = db.query(func.count(Product.id)).filter(Product.is_active == True).scalar() or 0

    # 5. Low-stock products (< 10 units)
    low_stock_query = db.query(Product).filter(
        Product.is_active == True,
        Product.stock <= 10
    ).order_by(Product.stock.asc()).all()
    low_stock_count = len(low_stock_query)
    
    low_stock_products = [
        LowStockProduct(
            id=p.id,
            name=p.name,
            brand=p.brand,
            stock=p.stock,
            price=p.final_price,
            image_url=p.images[0].image_url if p.images else "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
        )
        for p in low_stock_query[:8]
    ]

    # 6. Recent Orders (Latest 6)
    recent_orders_db = db.query(Order).order_by(Order.created_at.desc()).limit(6).all()
    recent_orders = [OrderResponse.from_orm(o) for o in recent_orders_db]

    # 7. Sales Trends (past 7 days)
    today = datetime.utcnow().date()
    sales_trends: List[SalesTrendPoint] = []
    
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        start_of_day = datetime.combine(day, datetime.min.time())
        end_of_day = datetime.combine(day, datetime.max.time())
        
        day_stats = db.query(
            func.sum(Order.total_amount).label("sales"),
            func.count(Order.id).label("count")
        ).filter(
            Order.created_at >= start_of_day,
            Order.created_at <= end_of_day,
            Order.status != OrderStatus.CANCELLED.value
        ).first()

        sales_val = float(day_stats.sales or 0.0)
        count_val = int(day_stats.count or 0)
        
        sales_trends.append(SalesTrendPoint(
            date=day.strftime("%b %d"),
            sales=sales_val,
            orders_count=count_val
        ))

    # 8. Best-Selling Products
    best_sellers_query = db.query(
        OrderItem.product_id,
        OrderItem.product_name,
        func.sum(OrderItem.quantity).label("total_sold"),
        func.sum(OrderItem.subtotal).label("total_rev")
    ).join(Order, Order.id == OrderItem.order_id).filter(
        Order.status != OrderStatus.CANCELLED.value
    ).group_by(
        OrderItem.product_id,
        OrderItem.product_name
    ).order_by(desc("total_sold")).limit(5).all()

    best_sellers: List[BestSellerItem] = []
    for item in best_sellers_query:
        # fetch product image if available
        prod = db.query(Product).filter(Product.id == item.product_id).first() if item.product_id else None
        img = prod.images[0].image_url if (prod and prod.images) else "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
        brand_val = prod.brand if prod else "ShopSphere"
        price_val = prod.final_price if prod else 0.0
        
        best_sellers.append(BestSellerItem(
            product_id=item.product_id or 0,
            name=item.product_name,
            brand=brand_val,
            price=price_val,
            image_url=img,
            units_sold=int(item.total_sold or 0),
            revenue=round(float(item.total_rev or 0.0), 2)
        ))

    return AdminDashboardStats(
        total_sales=round(total_sales, 2),
        total_orders=total_orders,
        total_customers=total_customers,
        total_products=total_products,
        low_stock_count=low_stock_count,
        recent_orders=recent_orders,
        sales_trends=sales_trends,
        best_sellers=best_sellers,
        low_stock_products=low_stock_products
    )
