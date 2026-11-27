import re
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, asc
from app.database import get_db
from app.models.product import Product, ProductImage, InventoryLog
from app.models.category import Category
from app.schemas.product import (
    ProductCreate, ProductUpdate, ProductResponse, ProductDetailResponse,
    PaginatedProducts, StockUpdate
)
from app.services.auth_service import require_admin

router = APIRouter(prefix="/products", tags=["Products"])

def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    return re.sub(r'[-\s]+', '-', text)

@router.get("", response_model=PaginatedProducts)
def list_products(
    db: Session = Depends(get_db),
    q: Optional[str] = None,
    category: Optional[str] = None,
    brand: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    min_rating: Optional[float] = None,
    in_stock: Optional[bool] = None,
    sort: Optional[str] = "newest",
    page: int = 1,
    page_size: int = 12
):
    """
    Search and filter products with comprehensive criteria, sorting, and pagination.
    """
    query = db.query(Product).filter(Product.is_active == True)

    # 1. Search Query
    if q and isinstance(q, str) and q.strip():
        search_terms = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(search_terms),
                Product.brand.ilike(search_terms),
                Product.description.ilike(search_terms)
            )
        )

    # 2. Category Filter
    if category and isinstance(category, str) and category.strip():
        cat_clean = category.strip()
        if cat_clean.isdigit():
            query = query.filter(Product.category_id == int(cat_clean))
        else:
            cat_obj = db.query(Category).filter(Category.slug == cat_clean).first()
            if cat_obj:
                query = query.filter(Product.category_id == cat_obj.id)
            else:
                return PaginatedProducts(items=[], total=0, page=page, page_size=page_size, total_pages=0)

    # 3. Brand Filter
    if brand and isinstance(brand, str) and brand.strip():
        query = query.filter(Product.brand.ilike(f"%{brand.strip()}%"))

    # 4. Price Filter
    if min_price is not None:
        query = query.filter(Product.price >= min_price)
    if max_price is not None:
        query = query.filter(Product.price <= max_price)

    # 5. Rating Filter
    if min_rating is not None:
        query = query.filter(Product.rating >= min_rating)

    # 6. In Stock Filter
    if in_stock is True:
        query = query.filter(Product.stock > 0)

    # 7. Sorting
    if sort == "price_asc":
        query = query.order_by(asc(Product.price))
    elif sort == "price_desc":
        query = query.order_by(desc(Product.price))
    elif sort == "rating":
        query = query.order_by(desc(Product.rating), desc(Product.review_count))
    elif sort == "popularity":
        query = query.order_by(desc(Product.review_count), desc(Product.rating))
    elif sort == "featured":
        query = query.order_by(desc(Product.is_featured), desc(Product.id))
    else: # newest
        query = query.order_by(desc(Product.created_at))

    total = query.count()
    total_pages = (total + page_size - 1) // page_size if total > 0 else 0
    offset = max(0, (page - 1) * page_size)
    items = query.offset(offset).limit(page_size).all()

    return PaginatedProducts(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

@router.get("/featured", response_model=List[ProductResponse])
def get_featured_products(
    limit: int = 8,
    db: Session = Depends(get_db)
):
    """Retrieve featured products for homepage hero carousel and promotions"""
    products = db.query(Product).filter(
        Product.is_active == True,
        Product.is_featured == True
    ).order_by(desc(Product.rating)).limit(limit).all()

    if len(products) < limit:
        existing_ids = [p.id for p in products]
        more = db.query(Product).filter(
            Product.is_active == True,
            ~Product.id.in_(existing_ids) if existing_ids else True
        ).order_by(desc(Product.rating)).limit(limit - len(products)).all()
        products.extend(more)

    return products

@router.get("/brands", response_model=List[str])
def get_brands(db: Session = Depends(get_db)):
    """List unique active product brands for filters"""
    brands = db.query(Product.brand).filter(
        Product.is_active == True
    ).distinct().order_by(Product.brand.asc()).all()
    return [b[0] for b in brands if b[0]]

@router.get("/{slug_or_id}", response_model=ProductDetailResponse)
def get_product(slug_or_id: str, db: Session = Depends(get_db)):
    """Retrieve complete product details with images, category, and review count"""
    if slug_or_id.isdigit():
        prod = db.query(Product).filter(Product.id == int(slug_or_id)).first()
    else:
        prod = db.query(Product).filter(Product.slug == slug_or_id).first()

    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")

    return prod

@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    prod_in: ProductCreate,
    admin=Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Admin: Create a new product with image gallery"""
    cat = db.query(Category).filter(Category.id == prod_in.category_id).first()
    if not cat:
        raise HTTPException(status_code=400, detail="Invalid category ID")

    base_slug = prod_in.slug or slugify(prod_in.name)
    slug = base_slug
    counter = 1
    while db.query(Product).filter(Product.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    new_prod = Product(
        name=prod_in.name,
        slug=slug,
        description=prod_in.description,
        price=prod_in.price,
        discount_percent=prod_in.discount_percent,
        category_id=prod_in.category_id,
        brand=prod_in.brand,
        stock=prod_in.stock,
        is_featured=prod_in.is_featured,
        is_active=prod_in.is_active
    )
    db.add(new_prod)
    db.commit()
    db.refresh(new_prod)

    if prod_in.image_urls:
        for idx, url in enumerate(prod_in.image_urls):
            img = ProductImage(
                product_id=new_prod.id,
                image_url=url,
                is_primary=(idx == 0),
                display_order=idx
            )
            db.add(img)
        db.commit()

    if new_prod.stock > 0:
        inv_log = InventoryLog(
            product_id=new_prod.id,
            change_amount=new_prod.stock,
            reason="initial_stock",
            new_stock_level=new_prod.stock
        )
        db.add(inv_log)
        db.commit()

    db.refresh(new_prod)
    return new_prod

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    prod_in: ProductUpdate,
    admin=Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Admin: Update product details and inventory"""
    prod = db.query(Product).filter(Product.id == product_id).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")

    if prod_in.category_id is not None:
        cat = db.query(Category).filter(Category.id == prod_in.category_id).first()
        if not cat:
            raise HTTPException(status_code=400, detail="Invalid category ID")
        prod.category_id = prod_in.category_id

    if prod_in.name is not None:
        prod.name = prod_in.name
    if prod_in.description is not None:
        prod.description = prod_in.description
    if prod_in.price is not None:
        prod.price = prod_in.price
    if prod_in.discount_percent is not None:
        prod.discount_percent = prod_in.discount_percent
    if prod_in.brand is not None:
        prod.brand = prod_in.brand
    if prod_in.is_featured is not None:
        prod.is_featured = prod_in.is_featured
    if prod_in.is_active is not None:
        prod.is_active = prod_in.is_active

    if prod_in.stock is not None and prod_in.stock != prod.stock:
        change = prod_in.stock - prod.stock
        prod.stock = prod_in.stock
        inv_log = InventoryLog(
            product_id=prod.id,
            change_amount=change,
            reason="manual_edit",
            new_stock_level=prod.stock
        )
        db.add(inv_log)

    if prod_in.image_urls is not None:
        db.query(ProductImage).filter(ProductImage.product_id == prod.id).delete()
        for idx, url in enumerate(prod_in.image_urls):
            img = ProductImage(
                product_id=prod.id,
                image_url=url,
                is_primary=(idx == 0),
                display_order=idx
            )
            db.add(img)

    db.commit()
    db.refresh(prod)
    return prod

@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    admin=Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Admin: Deactivate or remove product"""
    prod = db.query(Product).filter(Product.id == product_id).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")

    prod.is_active = False
    db.commit()
    return {"message": "Product deactivated successfully"}

@router.patch("/{product_id}/stock", response_model=ProductResponse)
def adjust_product_stock(
    product_id: int,
    stock_in: StockUpdate,
    admin=Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Admin: Quick stock increment/decrement with audit log"""
    prod = db.query(Product).filter(Product.id == product_id).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")

    new_stock = prod.stock + stock_in.quantity_change
    if new_stock < 0:
        raise HTTPException(status_code=400, detail="Stock cannot be negative")

    prod.stock = new_stock
    inv_log = InventoryLog(
        product_id=prod.id,
        change_amount=stock_in.quantity_change,
        reason=stock_in.reason,
        new_stock_level=new_stock
    )
    db.add(inv_log)
    db.commit()
    db.refresh(prod)
    return prod
