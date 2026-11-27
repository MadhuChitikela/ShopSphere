import re
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.category import Category
from app.models.product import Product
from app.schemas.category import CategoryCreate, CategoryUpdate, CategoryResponse
from app.services.auth_service import require_admin

router = APIRouter(prefix="/categories", tags=["Categories"])

def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    return re.sub(r'[-\s]+', '-', text)

@router.get("", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    """List all categories with live active product count"""
    categories = db.query(Category).order_by(Category.name.asc()).all()
    results = []
    for cat in categories:
        count = db.query(func.count(Product.id)).filter(
            Product.category_id == cat.id,
            Product.is_active == True
        ).scalar() or 0
        cat_dict = {
            "id": cat.id,
            "name": cat.name,
            "slug": cat.slug,
            "description": cat.description,
            "image_url": cat.image_url,
            "created_at": cat.created_at,
            "product_count": count
        }
        results.append(cat_dict)
    return results

@router.get("/{slug_or_id}", response_model=CategoryResponse)
def get_category(slug_or_id: str, db: Session = Depends(get_db)):
    """Get category by slug or numeric ID"""
    if slug_or_id.isdigit():
        cat = db.query(Category).filter(Category.id == int(slug_or_id)).first()
    else:
        cat = db.query(Category).filter(Category.slug == slug_or_id).first()

    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")

    count = db.query(func.count(Product.id)).filter(
        Product.category_id == cat.id,
        Product.is_active == True
    ).scalar() or 0

    return {
        "id": cat.id,
        "name": cat.name,
        "slug": cat.slug,
        "description": cat.description,
        "image_url": cat.image_url,
        "created_at": cat.created_at,
        "product_count": count
    }

@router.post("", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    cat_in: CategoryCreate,
    admin=Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Admin: Add a new category"""
    slug = cat_in.slug or slugify(cat_in.name)
    existing = db.query(Category).filter((Category.name == cat_in.name) | (Category.slug == slug)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category with this name or slug already exists")

    new_cat = Category(
        name=cat_in.name,
        slug=slug,
        description=cat_in.description,
        image_url=cat_in.image_url
    )
    db.add(new_cat)
    db.commit()
    db.refresh(new_cat)
    return new_cat

@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: int,
    cat_in: CategoryUpdate,
    admin=Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Admin: Update an existing category"""
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")

    if cat_in.name is not None:
        cat.name = cat_in.name
    if cat_in.slug is not None:
        cat.slug = cat_in.slug
    elif cat_in.name is not None:
        cat.slug = slugify(cat_in.name)
    if cat_in.description is not None:
        cat.description = cat_in.description
    if cat_in.image_url is not None:
        cat.image_url = cat_in.image_url

    db.commit()
    db.refresh(cat)
    return cat

@router.delete("/{category_id}")
def delete_category(
    category_id: int,
    admin=Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Admin: Delete a category (checks if products belong to it first)"""
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")

    prod_count = db.query(Product).filter(Product.category_id == category_id).count()
    if prod_count > 0:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete category: {prod_count} product(s) are associated with it"
        )

    db.delete(cat)
    db.commit()
    return {"message": "Category deleted successfully"}
