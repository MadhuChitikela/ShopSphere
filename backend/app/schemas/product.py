from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field
from app.schemas.category import CategoryResponse

class ProductImageBase(BaseModel):
    image_url: str
    is_primary: bool = False
    display_order: int = 0

class ProductImageCreate(ProductImageBase):
    pass

class ProductImageResponse(ProductImageBase):
    id: int
    product_id: int

    class Config:
        from_attributes = True

class ProductBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    slug: Optional[str] = None
    description: str = Field(..., min_length=10)
    price: float = Field(..., gt=0)
    discount_percent: float = Field(default=0.0, ge=0.0, le=100.0)
    category_id: int
    brand: str = Field(..., min_length=1, max_length=100)
    stock: int = Field(default=0, ge=0)
    is_featured: bool = False
    is_active: bool = True

class ProductCreate(ProductBase):
    image_urls: Optional[List[str]] = []

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    discount_percent: Optional[float] = Field(None, ge=0.0, le=100.0)
    category_id: Optional[int] = None
    brand: Optional[str] = None
    stock: Optional[int] = Field(None, ge=0)
    is_featured: Optional[bool] = None
    is_active: Optional[bool] = None
    image_urls: Optional[List[str]] = None

class StockUpdate(BaseModel):
    quantity_change: int # Positive for restock, negative for deduction
    reason: str = "manual_adjustment"

class ProductResponse(ProductBase):
    id: int
    slug: str
    final_price: float
    rating: float
    review_count: int
    created_at: datetime
    images: List[ProductImageResponse] = []
    category: Optional[CategoryResponse] = None

    class Config:
        from_attributes = True

class ProductDetailResponse(ProductResponse):
    pass

class PaginatedProducts(BaseModel):
    items: List[ProductResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
