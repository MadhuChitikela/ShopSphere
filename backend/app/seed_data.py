import json
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models.user import User, Address
from app.models.category import Category
from app.models.product import Product, ProductImage, InventoryLog
from app.models.cart import Cart
from app.models.order import Order, OrderItem, OrderStatus, PaymentStatus, Payment
from app.models.review import Review
from app.services.auth_service import hash_password

def seed_database(db: Session):
    """Populates realistic initial data if the database is clean"""
    # Check if admin already exists
    admin_exists = db.query(User).filter(User.email == "admin@shopsphere.com").first()
    if admin_exists:
        return # Database already seeded

    print("[ShopSphere] Seeding demo users, categories, products, orders, and reviews...")

    # 1. Users
    admin_user = User(
        name="Alex Mercer (Admin)",
        email="admin@shopsphere.com",
        hashed_password=hash_password("Admin@123"),
        role="admin",
        phone="+91 98765 43210",
        avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
        is_active=True
    )
    db.add(admin_user)

    customer_user = User(
        name="John Doe",
        email="customer@shopsphere.com",
        hashed_password=hash_password("Customer@123"),
        role="customer",
        phone="+91 91234 56789",
        avatar_url="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200",
        is_active=True
    )
    db.add(customer_user)

    sarah_user = User(
        name="Sarah Jenkins",
        email="sarah@shopsphere.com",
        hashed_password=hash_password("Customer@123"),
        role="customer",
        phone="+91 98989 89898",
        avatar_url="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
        is_active=True
    )
    db.add(sarah_user)
    db.commit()

    # 2. Addresses
    addr1 = Address(
        user_id=customer_user.id,
        full_name="John Doe",
        phone="+91 91234 56789",
        street="742 Evergreen Terrace, Suite 4B",
        city="Bengaluru",
        state="Karnataka",
        postal_code="560001",
        country="India",
        is_default=True
    )
    addr2 = Address(
        user_id=customer_user.id,
        full_name="John Doe (Office)",
        phone="+91 91234 56789",
        street="Tech Park Tower 3, Floor 5",
        city="Bengaluru",
        state="Karnataka",
        postal_code="560100",
        country="India",
        is_default=False
    )
    addr3 = Address(
        user_id=sarah_user.id,
        full_name="Sarah Jenkins",
        phone="+91 98989 89898",
        street="12 Marine Drive, Apt 101",
        city="Mumbai",
        state="Maharashtra",
        postal_code="400020",
        country="India",
        is_default=True
    )
    db.add_all([addr1, addr2, addr3])

    # Carts for users
    db.add(Cart(user_id=customer_user.id))
    db.add(Cart(user_id=sarah_user.id))
    db.commit()

    # 3. Categories
    categories_data = [
        {
            "name": "Electronics",
            "slug": "electronics",
            "description": "Cutting-edge gadgets, premium audio, smartphones, and computing essentials.",
            "image_url": "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800"
        },
        {
            "name": "Fashion & Apparel",
            "slug": "fashion",
            "description": "Contemporary wardrobe staples, designer jackets, and everyday comfort wear.",
            "image_url": "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800"
        },
        {
            "name": "Home & Living",
            "slug": "home-living",
            "description": "Minimalist home aesthetics, smart ambient lights, and ergonomic decor.",
            "image_url": "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800"
        },
        {
            "name": "Footwear",
            "slug": "footwear",
            "description": "Performance sneakers, athletic footwear, and timeless leather boots.",
            "image_url": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800"
        },
        {
            "name": "Beauty & Personal Care",
            "slug": "beauty",
            "description": "Organic skincare regimens, restorative serums, and wellness grooming.",
            "image_url": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800"
        },
        {
            "name": "Sports & Fitness",
            "slug": "sports",
            "description": "Smart fitness trackers, workout gear, and outdoor activity equipment.",
            "image_url": "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800"
        }
    ]

    cat_map = {}
    for cdata in categories_data:
        cat = Category(**cdata)
        db.add(cat)
        db.commit()
        db.refresh(cat)
        cat_map[cat.slug] = cat.id

    # 4. Products Data
    products_seed = [
        {
            "name": "Sony WH-1000XM5 Wireless Noise Cancelling Headphones",
            "slug": "sony-wh-1000xm5-wireless-headphones",
            "description": "Industry-leading noise canceling with two processors and eight microphones for unprecedented noise reduction. Exceptional sound quality with newly developed 30mm driver unit and crystal clear hands-free calling with 4 beamforming microphones.",
            "price": 29990.0,
            "discount_percent": 15.0,
            "category_id": cat_map["electronics"],
            "brand": "Sony",
            "stock": 35,
            "rating": 4.8,
            "review_count": 128,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800",
                "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800"
            ]
        },
        {
            "name": "Apple Watch Ultra 2 GPS + Cellular Titanium",
            "slug": "apple-watch-ultra-2-titanium",
            "description": "The ultimate sports and adventure watch featuring a rugged 49mm titanium case, precision dual-frequency GPS, up to 36 hours of battery life, and specialized bands for athletes and explorers.",
            "price": 89900.0,
            "discount_percent": 10.0,
            "category_id": cat_map["electronics"],
            "brand": "Apple",
            "stock": 18,
            "rating": 4.9,
            "review_count": 94,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800",
                "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800"
            ]
        },
        {
            "name": "Nike Air Zoom Pegasus 40 Running Shoes",
            "slug": "nike-air-zoom-pegasus-40",
            "description": "A springy ride for any run with familiar responsiveness tailored just for you. Engineered mesh upper enhances breathability, while Nike React technology cushions your stride mile after mile.",
            "price": 10495.0,
            "discount_percent": 20.0,
            "category_id": cat_map["footwear"],
            "brand": "Nike",
            "stock": 42,
            "rating": 4.7,
            "review_count": 82,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
                "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800"
            ]
        },
        {
            "name": "Minimalist Scandinavian Oak Coffee Table",
            "slug": "minimalist-oak-coffee-table",
            "description": "Crafted from sustainably sourced solid white oak with organic bevelled edges and satin matte eco-friendly polyurethane finish. Designed to anchor your modern living room aesthetic.",
            "price": 18499.0,
            "discount_percent": 12.0,
            "category_id": cat_map["home-living"],
            "brand": "Nordic Craft",
            "stock": 8, # Low stock alert trigger
            "rating": 4.6,
            "review_count": 41,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=800",
                "https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=800"
            ]
        },
        {
            "name": "Premium Italian Nappa Leather Biker Jacket",
            "slug": "italian-nappa-leather-biker-jacket",
            "description": "Handcrafted from buttery-soft full-grain calfskin leather with heavy-duty brushed nickel hardware, asymmetrical zip closure, and tailored breathable quilted viscose lining.",
            "price": 24999.0,
            "discount_percent": 25.0,
            "category_id": cat_map["fashion"],
            "brand": "Milano Atelier",
            "stock": 14,
            "rating": 4.9,
            "review_count": 63,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800",
                "https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?w=800"
            ]
        },
        {
            "name": "Dyson Supersonic Hair Dryer Special Edition",
            "slug": "dyson-supersonic-hair-dryer",
            "description": "Fast drying with no extreme heat. Engineered for different hair types, powered by the Dyson digital motor V9. Includes 5 styling attachments including the Flyaway smoothing accessory.",
            "price": 34900.0,
            "discount_percent": 8.0,
            "category_id": cat_map["beauty"],
            "brand": "Dyson",
            "stock": 6, # Low stock alert trigger
            "rating": 4.8,
            "review_count": 110,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800",
                "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=800"
            ]
        },
        {
            "name": "Fujifilm X-T5 Mirrorless Digital Camera Body",
            "slug": "fujifilm-x-t5-mirrorless-camera",
            "description": "40.2MP non-stacked X-Trans 5 HR BSI sensor, 7-stop in-body image stabilization, 160MP Pixel Shift Multi-Shot, and 6.2K 30p internal video recording in a lightweight classic dials form factor.",
            "price": 149990.0,
            "discount_percent": 5.0,
            "category_id": cat_map["electronics"],
            "brand": "Fujifilm",
            "stock": 12,
            "rating": 4.9,
            "review_count": 52,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800",
                "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800"
            ]
        },
        {
            "name": "Adidas Ultraboost Light Running Shoes",
            "slug": "adidas-ultraboost-light-running-shoes",
            "description": "Experience epic energy return with the lightest Ultraboost yet. Features 30% lighter Light BOOST material, Linear Energy Push system, and a foot-hugging PRIMEKNIT+ textile upper.",
            "price": 18999.0,
            "discount_percent": 15.0,
            "category_id": cat_map["footwear"],
            "brand": "Adidas",
            "stock": 28,
            "rating": 4.6,
            "review_count": 74,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800",
                "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=800"
            ]
        },
        {
            "name": "Organic Botanic Peptide Facial Serum 50ml",
            "slug": "organic-botanic-peptide-facial-serum",
            "description": "Infused with plant-derived squalane, multi-weight hyaluronic acid, and copper tripeptide-1 to intensely hydrate, firm elasticity, and reduce the appearance of fine lines overnight.",
            "price": 2850.0,
            "discount_percent": 10.0,
            "category_id": cat_map["beauty"],
            "brand": "Lumina Botanicals",
            "stock": 65,
            "rating": 4.7,
            "review_count": 89,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800",
                "https://images.unsplash.com/photo-1608248597359-bb0d43a75ea9?w=800"
            ]
        },
        {
            "name": "Smart Ceramic Temperature-Control Mug 350ml",
            "slug": "smart-ceramic-temperature-control-mug",
            "description": "Maintains your preferred drinking temperature (120°F - 145°F) for up to 1.5 hours on a single charge or all day on the included redesigned charging coaster. Smartphone app connected.",
            "price": 11900.0,
            "discount_percent": 0.0,
            "category_id": cat_map["home-living"],
            "brand": "EmberTech",
            "stock": 22,
            "rating": 4.5,
            "review_count": 38,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800"
            ]
        },
        {
            "name": "Men's Relaxed Fit Japanese Selvedge Denim Jeans",
            "slug": "japanese-selvedge-denim-jeans",
            "description": "Woven on vintage shuttle looms in Okayama using 100% long-staple organic cotton. 13.5oz raw indigo denim that develops unique high-contrast fades and character over time.",
            "price": 8990.0,
            "discount_percent": 10.0,
            "category_id": cat_map["fashion"],
            "brand": "Kuroki Mills",
            "stock": 30,
            "rating": 4.8,
            "review_count": 47,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800"
            ]
        },
        {
            "name": "Garmin Fenix 7 Pro Solar Multisport GPS Smartwatch",
            "slug": "garmin-fenix-7-pro-solar",
            "description": "Harness the power of the sun with Power Glass solar charging lens. Features built-in LED flashlight, endurance score, Hill score, wrist-based running dynamics, and TopoActive maps.",
            "price": 79990.0,
            "discount_percent": 12.0,
            "category_id": cat_map["sports"],
            "brand": "Garmin",
            "stock": 15,
            "rating": 4.9,
            "review_count": 68,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800"
            ]
        }
    ]

    saved_products = []
    for pdata in products_seed:
        img_urls = pdata.pop("images", [])
        prod = Product(**pdata)
        db.add(prod)
        db.commit()
        db.refresh(prod)

        for idx, url in enumerate(img_urls):
            img = ProductImage(
                product_id=prod.id,
                image_url=url,
                is_primary=(idx == 0),
                display_order=idx
            )
            db.add(img)

        # Inventory log
        db.add(InventoryLog(
            product_id=prod.id,
            change_amount=prod.stock,
            reason="initial_catalog_seed",
            new_stock_level=prod.stock
        ))
        db.commit()
        saved_products.append(prod)

    # 5. Reviews
    reviews_data = [
        {
            "product_id": saved_products[0].id, # Sony headphones
            "user_id": customer_user.id,
            "rating": 5,
            "title": "Unrivalled noise cancellation and sound stage!",
            "comment": "Upgraded from the XM3s and the difference in microphone clarity and ambient noise cancellation on flights is astounding. Battery lasts several days of heavy work use.",
            "is_verified_purchase": True
        },
        {
            "product_id": saved_products[0].id,
            "user_id": sarah_user.id,
            "rating": 5,
            "title": "Super comfortable for all-day coding sessions",
            "comment": "The earcups are so soft and lightweight. Multipoint connection between my MacBook and iPhone works seamlessly. Worth every single penny.",
            "is_verified_purchase": True
        },
        {
            "product_id": saved_products[2].id, # Nike shoes
            "user_id": customer_user.id,
            "rating": 5,
            "title": "My daily 10k runner",
            "comment": "Pegasus 40 hits the sweet spot between durability and cushion. Ran over 150km in them so far and the tread shows almost no wear.",
            "is_verified_purchase": True
        },
        {
            "product_id": saved_products[4].id, # Leather jacket
            "user_id": sarah_user.id,
            "rating": 5,
            "title": "Impeccable craftsmanship and tailoring",
            "comment": "The leather smell and supple feel is exquisite. Looks fantastic dressed up with boots or dressed down with denim.",
            "is_verified_purchase": True
        }
    ]

    for rdata in reviews_data:
        db.add(Review(**rdata))
    db.commit()

    # 6. Sample Orders (Delivered, Shipped, Processing, Pending) for Analytics
    orders_data = [
        {
            "order_number": "ORD-20261125-98A1B",
            "user_id": customer_user.id,
            "address": addr1,
            "items": [(saved_products[0], 1), (saved_products[2], 1)],
            "status": OrderStatus.DELIVERED.value,
            "payment_status": PaymentStatus.COMPLETED.value,
            "days_ago": 3
        },
        {
            "order_number": "ORD-20261126-72C4D",
            "user_id": sarah_user.id,
            "address": addr3,
            "items": [(saved_products[4], 1)],
            "status": OrderStatus.SHIPPED.value,
            "payment_status": PaymentStatus.COMPLETED.value,
            "days_ago": 2
        },
        {
            "order_number": "ORD-20261127-14E5F",
            "user_id": customer_user.id,
            "address": addr1,
            "items": [(saved_products[1], 1)],
            "status": OrderStatus.PROCESSING.value,
            "payment_status": PaymentStatus.COMPLETED.value,
            "days_ago": 1
        },
        {
            "order_number": "ORD-20261127-89G6H",
            "user_id": sarah_user.id,
            "address": addr3,
            "items": [(saved_products[5], 1)],
            "status": OrderStatus.PENDING.value,
            "payment_status": PaymentStatus.PENDING.value,
            "days_ago": 0
        }
    ]

    for odata in orders_data:
        addr = odata["address"]
        snapshot = {
            "full_name": addr.full_name,
            "phone": addr.phone,
            "street": addr.street,
            "city": addr.city,
            "state": addr.state,
            "postal_code": addr.postal_code,
            "country": addr.country
        }

        subtotal = 0.0
        discount = 0.0
        order_items = []

        for prod, qty in odata["items"]:
            orig_price = float(prod.price)
            final_price = float(prod.final_price)
            subtotal += orig_price * qty
            discount += (orig_price - final_price) * qty
            order_items.append({
                "product_id": prod.id,
                "product_name": prod.name,
                "product_image": prod.images[0].image_url if prod.images else None,
                "price": final_price,
                "quantity": qty,
                "subtotal": round(final_price * qty, 2)
            })

        net = subtotal - discount
        shipping = 0.0 if net >= 500 else 50.0
        total = round(net + shipping, 2)
        created_time = datetime.utcnow() - timedelta(days=odata["days_ago"])

        order = Order(
            order_number=odata["order_number"],
            user_id=odata["user_id"],
            address_id=addr.id,
            shipping_address_snapshot=json.dumps(snapshot),
            subtotal=round(subtotal, 2),
            discount_amount=round(discount, 2),
            shipping_fee=shipping,
            total_amount=total,
            status=odata["status"],
            payment_status=odata["payment_status"],
            payment_method="razorpay",
            created_at=created_time,
            updated_at=created_time
        )
        db.add(order)
        db.commit()
        db.refresh(order)

        for oi in order_items:
            db.add(OrderItem(order_id=order.id, **oi))

        if odata["payment_status"] == PaymentStatus.COMPLETED.value:
            db.add(Payment(
                order_id=order.id,
                razorpay_order_id=f"order_{odata['order_number'].replace('-', '_')}",
                razorpay_payment_id=f"pay_{odata['order_number'].replace('-', '_')}",
                amount=total,
                currency="INR",
                status="captured",
                created_at=created_time
            ))
        db.commit()

    print("[ShopSphere] Database successfully seeded with catalog, demo accounts, and sample orders!")
