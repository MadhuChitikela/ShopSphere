from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.product import Product
from app.models.cart import Cart, CartItem
from app.schemas.cart import CartItemAdd, CartItemUpdate, CartResponse, CartItemResponse
from app.schemas.product import ProductResponse
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/cart", tags=["Shopping Cart"])

def get_or_create_cart(user_id: int, db: Session) -> Cart:
    """Helper to ensure user has a cart in the database"""
    cart = db.query(Cart).filter(Cart.user_id == user_id).first()
    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        db.commit()
        db.refresh(cart)
    return cart

def compute_cart_response(cart: Cart) -> CartResponse:
    """Calculates all line items, subtotals, savings, and grand total"""
    items_response = []
    subtotal = 0.0
    discount_amount = 0.0
    total_items = 0

    for item in cart.items:
        prod = item.product
        if not prod or not prod.is_active:
            continue
        
        orig_price = float(prod.price)
        final_price = float(prod.final_price)
        qty = item.quantity
        
        item_subtotal = round(orig_price * qty, 2)
        item_total = round(final_price * qty, 2)
        item_discount = round(item_subtotal - item_total, 2)

        subtotal += item_subtotal
        discount_amount += item_discount
        total_items += qty

        items_response.append(CartItemResponse(
            id=item.id,
            product_id=prod.id,
            quantity=qty,
            product=ProductResponse.from_orm(prod),
            subtotal=item_subtotal,
            discount_amount=item_discount,
            total=item_total
        ))

    # Shipping fee rule: Free shipping for orders over 500, else 50
    net_items_total = subtotal - discount_amount
    shipping_fee = 0.0 if (net_items_total >= 500 or total_items == 0) else 50.0
    total_amount = round(net_items_total + shipping_fee, 2)

    return CartResponse(
        id=cart.id,
        user_id=cart.user_id,
        items=items_response,
        total_items=total_items,
        subtotal=round(subtotal, 2),
        discount_amount=round(discount_amount, 2),
        shipping_fee=shipping_fee,
        total_amount=total_amount
    )

@router.get("", response_model=CartResponse)
def get_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve current user's shopping cart with computed prices and stock verification"""
    cart = get_or_create_cart(current_user.id, db)
    return compute_cart_response(cart)

@router.post("/items", response_model=CartResponse)
def add_to_cart(
    item_in: CartItemAdd,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add a product to cart or increment quantity with stock validation"""
    prod = db.query(Product).filter(Product.id == item_in.product_id, Product.is_active == True).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found or inactive")

    if prod.stock <= 0:
        raise HTTPException(status_code=400, detail="This product is currently out of stock")

    cart = get_or_create_cart(current_user.id, db)
    cart_item = db.query(CartItem).filter(
        CartItem.cart_id == cart.id,
        CartItem.product_id == prod.id
    ).first()

    if cart_item:
        new_qty = cart_item.quantity + item_in.quantity
        if new_qty > prod.stock:
            raise HTTPException(
                status_code=400,
                detail=f"Only {prod.stock} unit(s) available in stock. You already have {cart_item.quantity} in your cart."
            )
        cart_item.quantity = new_qty
    else:
        if item_in.quantity > prod.stock:
            raise HTTPException(
                status_code=400,
                detail=f"Requested quantity ({item_in.quantity}) exceeds available stock ({prod.stock})"
            )
        cart_item = CartItem(
            cart_id=cart.id,
            product_id=prod.id,
            quantity=item_in.quantity
        )
        db.add(cart_item)

    db.commit()
    db.refresh(cart)
    return compute_cart_response(cart)

@router.put("/items/{item_id}", response_model=CartResponse)
def update_cart_item(
    item_id: int,
    item_in: CartItemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update item quantity in cart"""
    cart = get_or_create_cart(current_user.id, db)
    cart_item = db.query(CartItem).filter(
        CartItem.id == item_id,
        CartItem.cart_id == cart.id
    ).first()

    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    prod = cart_item.product
    if item_in.quantity > prod.stock:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot set quantity to {item_in.quantity}: only {prod.stock} unit(s) available in stock"
        )

    cart_item.quantity = item_in.quantity
    db.commit()
    db.refresh(cart)
    return compute_cart_response(cart)

@router.delete("/items/{item_id}", response_model=CartResponse)
def remove_cart_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Remove item from cart"""
    cart = get_or_create_cart(current_user.id, db)
    cart_item = db.query(CartItem).filter(
        CartItem.id == item_id,
        CartItem.cart_id == cart.id
    ).first()

    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    db.delete(cart_item)
    db.commit()
    db.refresh(cart)
    return compute_cart_response(cart)

@router.delete("/clear")
def clear_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Clear all items from user's cart"""
    cart = get_or_create_cart(current_user.id, db)
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    db.commit()
    return {"message": "Cart cleared successfully"}
