from typing import List, Dict, Any
from pydantic import BaseModel
from app.schemas.order import OrderResponse
from app.schemas.product import ProductResponse

class MetricCard(BaseModel):
    title: str
    value: float
    formatted_value: str
    change_percent: float
    trend: str # "up", "down", "neutral"

class BestSellerItem(BaseModel):
    product_id: int
    name: str
    brand: str
    price: float
    image_url: str
    units_sold: int
    revenue: float

class LowStockProduct(BaseModel):
    id: int
    name: str
    brand: str
    stock: int
    price: float
    image_url: str

class SalesTrendPoint(BaseModel):
    date: str
    sales: float
    orders_count: int

class AdminDashboardStats(BaseModel):
    total_sales: float
    total_orders: int
    total_customers: int
    total_products: int
    low_stock_count: int
    recent_orders: List[OrderResponse]
    sales_trends: List[SalesTrendPoint]
    best_sellers: List[BestSellerItem]
    low_stock_products: List[LowStockProduct]
