from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.product import Product
from app.models.cart import Cart, CartItem, Wishlist
from app.schemas.cart import WishlistAdd, WishlistItemResponse
from app.schemas.product import ProductResponse
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/wishlist", tags=["Wishlist"])

@router.get("", response_model=List[WishlistItemResponse])
def get_wishlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve all products currently in the user's wishlist"""
    items = db.query(Wishlist).filter(Wishlist.user_id == current_user.id).order_by(Wishlist.created_at.desc()).all()
    # Filter only active products
    valid_items = [item for item in items if item.product and item.product.is_active]
    return valid_items

@router.post("", response_model=WishlistItemResponse, status_code=status.HTTP_201_CREATED)
def add_to_wishlist(
    item_in: WishlistAdd,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add a product to the user's wishlist"""
    prod = db.query(Product).filter(Product.id == item_in.product_id, Product.is_active == True).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")

    existing = db.query(Wishlist).filter(
        Wishlist.user_id == current_user.id,
        Wishlist.product_id == prod.id
    ).first()

    if existing:
        return existing

    new_item = Wishlist(user_id=current_user.id, product_id=prod.id)
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item

@router.delete("/{product_id}")
def remove_from_wishlist(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Remove a product from wishlist"""
    item = db.query(Wishlist).filter(
        Wishlist.user_id == current_user.id,
        Wishlist.product_id == product_id
    ).first()

    if not item:
        raise HTTPException(status_code=404, detail="Item not in wishlist")

    db.delete(item)
    db.commit()
    return {"message": "Item removed from wishlist"}

@router.post("/{product_id}/move-to-cart")
def move_wishlist_to_cart(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Move a product from wishlist directly to shopping cart"""
    prod = db.query(Product).filter(Product.id == product_id, Product.is_active == True).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")

    if prod.stock <= 0:
        raise HTTPException(status_code=400, detail="Cannot move to cart: product is out of stock")

    # 1. Add to cart
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart:
        cart = Cart(user_id=current_user.id)
        db.add(cart)
        db.commit()
        db.refresh(cart)

    cart_item = db.query(CartItem).filter(
        CartItem.cart_id == cart.id,
        CartItem.product_id == prod.id
    ).first()

    if cart_item:
        if cart_item.quantity + 1 <= prod.stock:
            cart_item.quantity += 1
    else:
        cart_item = CartItem(cart_id=cart.id, product_id=prod.id, quantity=1)
        db.add(cart_item)

    # 2. Remove from wishlist
    db.query(Wishlist).filter(
        Wishlist.user_id == current_user.id,
        Wishlist.product_id == product_id
    ).delete()

    db.commit()
    return {"message": "Product moved to cart successfully"}
