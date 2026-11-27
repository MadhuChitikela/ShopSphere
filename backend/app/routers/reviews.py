from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.user import User
from app.models.product import Product
from app.models.order import Order, OrderItem, OrderStatus, PaymentStatus
from app.models.review import Review
from app.schemas.review import ReviewCreate, ReviewResponse
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/reviews", tags=["Reviews"])

@router.get("/product/{product_id}", response_model=List[ReviewResponse])
def get_product_reviews(product_id: int, db: Session = Depends(get_db)):
    """Retrieve all reviews for a given product"""
    reviews = db.query(Review).filter(Review.product_id == product_id).order_by(Review.created_at.desc()).all()
    return reviews

@router.post("", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def submit_review(
    rev_in: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Submit customer rating and review.
    Checks if user previously purchased the product to award 'Verified Purchase' badge.
    Recalculates product average rating and count.
    """
    prod = db.query(Product).filter(Product.id == rev_in.product_id, Product.is_active == True).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")

    # Check if user already reviewed this product
    existing_rev = db.query(Review).filter(
        Review.product_id == rev_in.product_id,
        Review.user_id == current_user.id
    ).first()
    if existing_rev:
        raise HTTPException(status_code=400, detail="You have already submitted a review for this product")

    # Check verified purchase
    verified_order = db.query(OrderItem).join(Order, Order.id == OrderItem.order_id).filter(
        Order.user_id == current_user.id,
        OrderItem.product_id == prod.id,
        Order.status != OrderStatus.CANCELLED.value
    ).first()
    is_verified = verified_order is not None

    new_review = Review(
        product_id=prod.id,
        user_id=current_user.id,
        rating=rev_in.rating,
        title=rev_in.title,
        comment=rev_in.comment,
        is_verified_purchase=is_verified
    )
    db.add(new_review)
    db.commit()
    db.refresh(new_review)

    # Recalculate average rating & review count for product
    stats = db.query(
        func.avg(Review.rating).label("avg_rating"),
        func.count(Review.id).label("total_reviews")
    ).filter(Review.product_id == prod.id).first()

    prod.rating = round(float(stats.avg_rating or 0.0), 1)
    prod.review_count = int(stats.total_reviews or 0)
    db.commit()

    return new_review
