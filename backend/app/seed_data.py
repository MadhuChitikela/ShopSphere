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
        },
        # Catalog Expansion (48 Products)
        {
            "name": "Apple MacBook Pro 14\" M3 Pro Chip 18GB 512GB",
            "slug": "apple-macbook-pro-14-m3-pro",
            "description": "Mind-blowing performance with the M3 Pro chip featuring a 12-core CPU and 18-core GPU. Liquid Retina XDR display with ProMotion 120Hz and up to 18 hours of battery life.",
            "price": 199900.0,
            "discount_percent": 7.0,
            "category_id": cat_map["electronics"],
            "brand": "Apple",
            "stock": 15,
            "rating": 4.9,
            "review_count": 142,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
                "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800"
            ]
        },
        {
            "name": "Sony PlayStation 5 Slim Console Digital Edition",
            "slug": "sony-playstation-5-slim-digital",
            "description": "Next-gen gaming with lightning-fast loading via ultra-high speed SSD, deeper immersion with haptic feedback, adaptive triggers, and 3D Audio technology.",
            "price": 44990.0,
            "discount_percent": 10.0,
            "category_id": cat_map["electronics"],
            "brand": "Sony",
            "stock": 24,
            "rating": 4.8,
            "review_count": 215,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800",
                "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800"
            ]
        },
        {
            "name": "Samsung Galaxy S24 Ultra 5G AI Smartphone 256GB",
            "slug": "samsung-galaxy-s24-ultra-5g",
            "description": "Titanium exterior with Galaxy AI live translate, Circle to Search, 200MP camera with ProVisual engine, and Snapdragon 8 Gen 3 for Galaxy processor.",
            "price": 129999.0,
            "discount_percent": 12.0,
            "category_id": cat_map["electronics"],
            "brand": "Samsung",
            "stock": 20,
            "rating": 4.8,
            "review_count": 98,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800",
                "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800"
            ]
        },
        {
            "name": "Bose QuietComfort 45 Wireless Noise Cancelling Headphones",
            "slug": "bose-quietcomfort-45-wireless-headphones",
            "description": "Iconic quiet, comfort, and sound. TriPort acoustic architecture delivers depth and fullness. 24 hours of battery life on a single 2.5-hour charge.",
            "price": 29900.0,
            "discount_percent": 15.0,
            "category_id": cat_map["electronics"],
            "brand": "Bose",
            "stock": 30,
            "rating": 4.7,
            "review_count": 164,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800"
            ]
        },
        {
            "name": "Dell UltraSharp 27\" 4K UHD USB-C Hub IPS Monitor",
            "slug": "dell-ultrasharp-27-4k-uhd-monitor",
            "description": "Brilliant 4K clarity with IPS Black technology delivering 2000:1 contrast ratio, 98% DCI-P3 color coverage, and 90W power delivery over single USB-C cable.",
            "price": 48500.0,
            "discount_percent": 10.0,
            "category_id": cat_map["electronics"],
            "brand": "Dell",
            "stock": 18,
            "rating": 4.8,
            "review_count": 45,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800"
            ]
        },
        {
            "name": "Logitech MX Master 3S Wireless Performance Mouse",
            "slug": "logitech-mx-master-3s-mouse",
            "description": "Quiet Clicks with 8,000 DPI track-on-glass sensor and MagSpeed electromagnetic scrolling that scrolls 1,000 lines per second. Ergonomic thumb rest.",
            "price": 9995.0,
            "discount_percent": 15.0,
            "category_id": cat_map["electronics"],
            "brand": "Logitech",
            "stock": 40,
            "rating": 4.9,
            "review_count": 320,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800"
            ]
        },
        {
            "name": "Keychron Q1 Pro Custom Wireless Mechanical Keyboard",
            "slug": "keychron-q1-pro-wireless-mechanical-keyboard",
            "description": "Full aluminum 75% layout QMK/VIA wireless mechanical keyboard with double-gasket design, hot-swappable switches, and programmable rotary knob.",
            "price": 16499.0,
            "discount_percent": 8.0,
            "category_id": cat_map["electronics"],
            "brand": "Keychron",
            "stock": 22,
            "rating": 4.9,
            "review_count": 88,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800"
            ]
        },
        {
            "name": "GoPro HERO12 Black Action Camera 5.3K60 Video",
            "slug": "gopro-hero12-black-action-camera",
            "description": "Incredible 5.3K video quality, HyperSmooth 6.0 video stabilization with 360° Horizon Lock, rugged waterproof build down to 33ft, and Bluetooth audio support.",
            "price": 37990.0,
            "discount_percent": 10.0,
            "category_id": cat_map["electronics"],
            "brand": "GoPro",
            "stock": 19,
            "rating": 4.6,
            "review_count": 72,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800"
            ]
        },
        {
            "name": "Zara Premium Oversized Heavyweight Cotton Hoodie",
            "slug": "zara-premium-oversized-cotton-hoodie",
            "description": "Spun from 450 GSM French Terry organic cotton with relaxed drop-shoulder silhouette, double-layered hood, and ribbed cuffs. Minimalist streetwear staple.",
            "price": 3990.0,
            "discount_percent": 15.0,
            "category_id": cat_map["fashion"],
            "brand": "Zara",
            "stock": 55,
            "rating": 4.6,
            "review_count": 112,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800"
            ]
        },
        {
            "name": "Levi's Vintage 501 Original Fit Straight Leg Jeans",
            "slug": "levis-vintage-501-original-fit-jeans",
            "description": "The quintessential denim blueprint since 1873. Sits at the natural waist with regular fit through the thigh and signature button fly. 100% durable cotton denim.",
            "price": 4499.0,
            "discount_percent": 20.0,
            "category_id": cat_map["fashion"],
            "brand": "Levi's",
            "stock": 60,
            "rating": 4.7,
            "review_count": 240,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1542272604-780c96856453?w=800"
            ]
        },
        {
            "name": "Ray-Ban Classic Aviator Polarized Sunglasses",
            "slug": "ray-ban-classic-aviator-polarized",
            "description": "Timeless teardrop pilot shape designed originally for US Aviators in 1937. Crystal green polarized lenses with 100% UV400 protection and gold metal frame.",
            "price": 10890.0,
            "discount_percent": 10.0,
            "category_id": cat_map["fashion"],
            "brand": "Ray-Ban",
            "stock": 35,
            "rating": 4.8,
            "review_count": 190,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800"
            ]
        },
        {
            "name": "Ralph Lauren Classic Fit Oxford Cotton Shirt",
            "slug": "ralph-lauren-classic-oxford-shirt",
            "description": "Tailored from combed long-staple cotton oxford cloth. Finished with a button-down point collar, box-pleated back yoke, and signature embroidered Pony emblem.",
            "price": 8500.0,
            "discount_percent": 12.0,
            "category_id": cat_map["fashion"],
            "brand": "Ralph Lauren",
            "stock": 28,
            "rating": 4.8,
            "review_count": 84,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800"
            ]
        },
        {
            "name": "Calvin Klein Minimalist Merino Wool Overcoat",
            "slug": "calvin-klein-minimalist-merino-overcoat",
            "description": "Crafted from refined double-faced Australian merino wool blend with clean notched lapels, horn buttons, welt pockets, and a streamlined modern drape.",
            "price": 19990.0,
            "discount_percent": 20.0,
            "category_id": cat_map["fashion"],
            "brand": "Calvin Klein",
            "stock": 14,
            "rating": 4.9,
            "review_count": 51,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800"
            ]
        },
        {
            "name": "H&M Linen Blend Resort Collar Casual Shirt",
            "slug": "hm-linen-blend-resort-shirt",
            "description": "Breezy lightweight linen-cotton weave designed with a relaxed Cuban open collar, straight hem, and side slits for effortless warm-weather layering.",
            "price": 2299.0,
            "discount_percent": 10.0,
            "category_id": cat_map["fashion"],
            "brand": "H&M",
            "stock": 70,
            "rating": 4.5,
            "review_count": 68,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800"
            ]
        },
        {
            "name": "De'Longhi Magnifica S Automatic Bean-to-Cup Espresso Machine",
            "slug": "delonghi-magnifica-s-espresso-machine",
            "description": "Built-in conical burr grinder with 13 grind settings, 15-bar professional pressure pump, and manual cappuccino steam wand for barista-quality microfoam.",
            "price": 46990.0,
            "discount_percent": 12.0,
            "category_id": cat_map["home-living"],
            "brand": "De'Longhi",
            "stock": 10,
            "rating": 4.8,
            "review_count": 85,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800"
            ]
        },
        {
            "name": "Philips Smart Wi-Fi LED Ambient Floor Lamp",
            "slug": "philips-smart-wifi-ambient-floor-lamp",
            "description": "16 million colors and tunable warm-to-cool white light. Compatible with Alexa, Apple Home, and Google Assistant. Modern matte aluminum cylinder design.",
            "price": 12499.0,
            "discount_percent": 15.0,
            "category_id": cat_map["home-living"],
            "brand": "Philips Hue",
            "stock": 25,
            "rating": 4.6,
            "review_count": 42,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800"
            ]
        },
        {
            "name": "KitchenAid Artisan Series 5-Quart Tilt-Head Stand Mixer",
            "slug": "kitchenaid-artisan-5qt-stand-mixer",
            "description": "Enduring die-cast metal construction with 10 speeds, 59-point planetary mixing action, and includes stainless steel bowl, flat beater, dough hook, and wire whip.",
            "price": 52990.0,
            "discount_percent": 10.0,
            "category_id": cat_map["home-living"],
            "brand": "KitchenAid",
            "stock": 12,
            "rating": 4.9,
            "review_count": 130,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?w=800"
            ]
        },
        {
            "name": "Handwoven New Zealand Wool Geometric Area Rug (6x9 ft)",
            "slug": "handwoven-wool-geometric-rug",
            "description": "Artisan hand-tufted from 100% premium un-dyed New Zealand wool with Scandinavian minimalist pattern and durable cotton backing for plush underfoot comfort.",
            "price": 15999.0,
            "discount_percent": 25.0,
            "category_id": cat_map["home-living"],
            "brand": "Artisan Loom",
            "stock": 16,
            "rating": 4.7,
            "review_count": 39,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=800"
            ]
        },
        {
            "name": "Aromatherapy Ultrasonic Essential Oil Diffuser & Humidifier",
            "slug": "aromatherapy-ultrasonic-oil-diffuser",
            "description": "Quiet whisper ultrasonic technology disperses therapeutic scents across up to 400 sq.ft. Includes ambient LED mood lighting and auto shut-off protection.",
            "price": 3499.0,
            "discount_percent": 10.0,
            "category_id": cat_map["home-living"],
            "brand": "Muji",
            "stock": 45,
            "rating": 4.7,
            "review_count": 95,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800"
            ]
        },
        {
            "name": "Ergonomic Memory Foam Cervical Support Pillow",
            "slug": "ergonomic-memory-foam-support-pillow",
            "description": "Orthopedic contour wave design aligns the neck and spine to relieve pressure points for back and side sleepers. Infused with cooling gel memory foam.",
            "price": 2999.0,
            "discount_percent": 18.0,
            "category_id": cat_map["home-living"],
            "brand": "SleepWell Luxe",
            "stock": 50,
            "rating": 4.6,
            "review_count": 110,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800"
            ]
        },
        {
            "name": "Nike Air Jordan 1 Retro High OG Chicago Lost & Found",
            "slug": "nike-air-jordan-1-retro-chicago",
            "description": "The legend that started it all. Premium cracked leather upper with classic red, black, and white color blocking, encapsulated Air-Sole heel unit, and retro tongue tag.",
            "price": 16995.0,
            "discount_percent": 5.0,
            "category_id": cat_map["footwear"],
            "brand": "Nike",
            "stock": 16,
            "rating": 4.9,
            "review_count": 310,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800"
            ]
        },
        {
            "name": "New Balance 990v6 Made in USA Heritage Grey",
            "slug": "new-balance-990v6-heritage-grey",
            "description": "Crafted with at least 70% American materials. FuelCell foam midsole delivers propulsive energy return alongside classic pigskin suede and mesh upper construction.",
            "price": 22999.0,
            "discount_percent": 10.0,
            "category_id": cat_map["footwear"],
            "brand": "New Balance",
            "stock": 20,
            "rating": 4.8,
            "review_count": 88,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1539185441755-769473a23570?w=800"
            ]
        },
        {
            "name": "Puma Velocity Nitro 3 Road Running Shoes",
            "slug": "puma-velocity-nitro-3-running-shoes",
            "description": "Engineered for daily miles with advanced NITRO foam technology for superior responsiveness and cushioning in a featherlight package. PUMAGRIP durable outsole.",
            "price": 8999.0,
            "discount_percent": 20.0,
            "category_id": cat_map["footwear"],
            "brand": "Puma",
            "stock": 35,
            "rating": 4.6,
            "review_count": 54,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800"
            ]
        },
        {
            "name": "Dr. Martens 1460 Smooth Leather 8-Eye Boots",
            "slug": "dr-martens-1460-smooth-leather-boots",
            "description": "The quintessential British punk boot. Built with tough smooth leather, yellow welt stitching, grooved edges, and the air-cushioned bouncing AirWair sole.",
            "price": 14999.0,
            "discount_percent": 10.0,
            "category_id": cat_map["footwear"],
            "brand": "Dr. Martens",
            "stock": 22,
            "rating": 4.8,
            "review_count": 145,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=800"
            ]
        },
        {
            "name": "Birkenstock Arizona Birko-Flor Unisex Two-Strap Sandals",
            "slug": "birkenstock-arizona-sandals",
            "description": "Legendary contoured cork-latex footbed conforms to the shape of your foot with arch support and deep heel cup. Skin-friendly durable Birko-Flor upper straps.",
            "price": 6990.0,
            "discount_percent": 0.0,
            "category_id": cat_map["footwear"],
            "brand": "Birkenstock",
            "stock": 40,
            "rating": 4.7,
            "review_count": 205,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?w=800"
            ]
        },
        {
            "name": "Asics Gel-Kayano 30 Stability Road Running Shoes",
            "slug": "asics-gel-kayano-30-running-shoes",
            "description": "Revolutionary 4D GUIDANCE SYSTEM provides adaptive stability for overpronators. FF BLAST PLUS ECO cushioning and PureGEL technology in the rearfoot.",
            "price": 15999.0,
            "discount_percent": 15.0,
            "category_id": cat_map["footwear"],
            "brand": "Asics",
            "stock": 25,
            "rating": 4.8,
            "review_count": 92,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800"
            ]
        },
        {
            "name": "The Ordinary Niacinamide 10% + Zinc 1% Oil Control Serum 60ml",
            "slug": "the-ordinary-niacinamide-10-zinc-1",
            "description": "High-strength vitamin and mineral blemish formula that significantly reduces skin blemishes, congestion, and balances visible sebum activity.",
            "price": 750.0,
            "discount_percent": 0.0,
            "category_id": cat_map["beauty"],
            "brand": "The Ordinary",
            "stock": 120,
            "rating": 4.8,
            "review_count": 420,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800"
            ]
        },
        {
            "name": "CeraVe Hydrating Facial Cleanser with Ceramides & Hyaluronic Acid 473ml",
            "slug": "cerave-hydrating-facial-cleanser",
            "description": "Developed with dermatologists. Gently removes dirt, oil, and makeup without disrupting the skin's natural protective barrier. MVE technology for 24hr hydration.",
            "price": 1299.0,
            "discount_percent": 10.0,
            "category_id": cat_map["beauty"],
            "brand": "CeraVe",
            "stock": 85,
            "rating": 4.9,
            "review_count": 380,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800"
            ]
        },
        {
            "name": "Chanel Coco Mademoiselle Eau De Parfum Vaporisateur 100ml",
            "slug": "chanel-coco-mademoiselle-eau-de-parfum",
            "description": "An oriental fragrance with a bold, determined character. Sparks of vibrant orange give way to clear heart notes of Grasse jasmine and May rose, accented by patchouli.",
            "price": 14500.0,
            "discount_percent": 5.0,
            "category_id": cat_map["beauty"],
            "brand": "Chanel",
            "stock": 18,
            "rating": 4.9,
            "review_count": 210,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800"
            ]
        },
        {
            "name": "Oral-B iO Series 9 Electric Toothbrush with Magnetic Technology",
            "slug": "oral-b-io-series-9-electric-toothbrush",
            "description": "Revolutionary magnetic iO technology delivers a professional clean feeling and gentle brushing experience. 3D teeth tracking with AI to monitor your brushing across 16 zones.",
            "price": 18990.0,
            "discount_percent": 15.0,
            "category_id": cat_map["beauty"],
            "brand": "Oral-B",
            "stock": 22,
            "rating": 4.7,
            "review_count": 67,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1559591937-e1032b4b45ef?w=800"
            ]
        },
        {
            "name": "Laneige Lip Sleeping Mask Berry Intense Moisture Therapy 20g",
            "slug": "laneige-lip-sleeping-mask-berry",
            "description": "Enriched with Berry Fruit Complex, Vitamin C, and coconut oil to deliver intense moisture and antioxidants while you sleep, leaving lips visibly smooth and supple.",
            "price": 1420.0,
            "discount_percent": 12.0,
            "category_id": cat_map["beauty"],
            "brand": "Laneige",
            "stock": 90,
            "rating": 4.8,
            "review_count": 295,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800"
            ]
        },
        {
            "name": "Bowflex SelectTech 552 Adjustable Dumbbells Pair (5 to 52.5 lbs)",
            "slug": "bowflex-selecttech-552-dumbbells",
            "description": "Replaces 15 sets of weights. Adjusts from 5 to 52.5 lbs with the turn of a dial. Space-efficient selectorized system with durable molding for quiet workouts.",
            "price": 38990.0,
            "discount_percent": 15.0,
            "category_id": cat_map["sports"],
            "brand": "Bowflex",
            "stock": 14,
            "rating": 4.9,
            "review_count": 180,
            "is_featured": True,
            "images": [
                "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800"
            ]
        },
        {
            "name": "Manduka PRO Yoga Mat 6mm High Density Cushioning",
            "slug": "manduka-pro-yoga-mat-6mm",
            "description": "Unmatched density and cushion to protect joints during intense yoga flows. Closed-cell surface keeps moisture and bacteria out. Lifetime guarantee.",
            "price": 9800.0,
            "discount_percent": 10.0,
            "category_id": cat_map["sports"],
            "brand": "Manduka",
            "stock": 30,
            "rating": 4.8,
            "review_count": 94,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800"
            ]
        },
        {
            "name": "Theragun PRO Plus Percussive Therapy Deep Muscle Treatment",
            "slug": "theragun-pro-plus-percussive-massager",
            "description": "Commercial-grade deep muscle treatment with quiet proprietary brushless motor, customizable 16mm amplitude, 5 built-in speeds, and rotating arm.",
            "price": 42990.0,
            "discount_percent": 10.0,
            "category_id": cat_map["sports"],
            "brand": "Therabody",
            "stock": 15,
            "rating": 4.8,
            "review_count": 78,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800"
            ]
        },
        {
            "name": "Hydro Flask 32 oz Wide Mouth Vacuum Insulated Stainless Steel Bottle",
            "slug": "hydro-flask-32-oz-wide-mouth",
            "description": "TempShield double-wall vacuum insulation keeps cold beverages ice cold for up to 24 hours or piping hot for 12 hours. Pure 18/8 pro-grade stainless steel.",
            "price": 3499.0,
            "discount_percent": 10.0,
            "category_id": cat_map["sports"],
            "brand": "Hydro Flask",
            "stock": 65,
            "rating": 4.8,
            "review_count": 185,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800"
            ]
        },
        {
            "name": "Speedo Fastskin Hyper Elite Mirror Competition Swimming Goggles",
            "slug": "speedo-fastskin-hyper-elite-goggles",
            "description": "Packed with hydrodynamic and performance-enhancing technologies. Hydroscopic lens profile for maximum foveal & peripheral vision with minimal head movement.",
            "price": 4999.0,
            "discount_percent": 12.0,
            "category_id": cat_map["sports"],
            "brand": "Speedo",
            "stock": 38,
            "rating": 4.7,
            "review_count": 52,
            "is_featured": False,
            "images": [
                "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800"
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
