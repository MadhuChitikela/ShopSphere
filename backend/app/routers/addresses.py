from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, Address
from app.schemas.user import AddressCreate, AddressUpdate, AddressResponse
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/addresses", tags=["Addresses"])

@router.get("", response_model=List[AddressResponse])
def get_user_addresses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all saved shipping addresses for current user"""
    return db.query(Address).filter(Address.user_id == current_user.id).order_by(Address.is_default.desc()).all()

@router.post("", response_model=AddressResponse, status_code=status.HTTP_201_CREATED)
def create_address(
    addr_in: AddressCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add a new delivery address"""
    # If set as default or first address, unset other defaults
    existing_count = db.query(Address).filter(Address.user_id == current_user.id).count()
    is_default = addr_in.is_default or (existing_count == 0)

    if is_default:
        db.query(Address).filter(Address.user_id == current_user.id).update({"is_default": False})

    new_addr = Address(
        user_id=current_user.id,
        full_name=addr_in.full_name,
        phone=addr_in.phone,
        street=addr_in.street,
        city=addr_in.city,
        state=addr_in.state,
        postal_code=addr_in.postal_code,
        country=addr_in.country,
        is_default=is_default
    )
    db.add(new_addr)
    db.commit()
    db.refresh(new_addr)
    return new_addr

@router.put("/{address_id}", response_model=AddressResponse)
def update_address(
    address_id: int,
    addr_update: AddressUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update an existing address"""
    addr = db.query(Address).filter(Address.id == address_id, Address.user_id == current_user.id).first()
    if not addr:
        raise HTTPException(status_code=404, detail="Address not found")

    update_data = addr_update.dict(exclude_unset=True)
    if update_data.get("is_default"):
        db.query(Address).filter(Address.user_id == current_user.id).update({"is_default": False})

    for key, val in update_data.items():
        setattr(addr, key, val)

    db.commit()
    db.refresh(addr)
    return addr

@router.delete("/{address_id}")
def delete_address(
    address_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a saved address"""
    addr = db.query(Address).filter(Address.id == address_id, Address.user_id == current_user.id).first()
    if not addr:
        raise HTTPException(status_code=404, detail="Address not found")

    db.delete(addr)
    db.commit()
    return {"message": "Address deleted successfully"}

@router.put("/{address_id}/default", response_model=AddressResponse)
def set_default_address(
    address_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark an address as default"""
    addr = db.query(Address).filter(Address.id == address_id, Address.user_id == current_user.id).first()
    if not addr:
        raise HTTPException(status_code=404, detail="Address not found")

    db.query(Address).filter(Address.user_id == current_user.id).update({"is_default": False})
    addr.is_default = True
    db.commit()
    db.refresh(addr)
    return addr
