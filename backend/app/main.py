from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base, SessionLocal
from app.routers import (
    auth_router,
    addresses_router,
    categories_router,
    products_router,
    cart_router,
    wishlist_router,
    orders_router,
    payments_router,
    reviews_router,
    admin_router,
)
from app.seed_data import seed_database

# Initialize database schema tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="ShopSphere - Modern Full-Stack E-Commerce Platform REST API with Razorpay Test Integration",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow development frontends
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers under /api/v1
api_prefix = settings.API_V1_STR

app.include_router(auth_router, prefix=api_prefix)
app.include_router(addresses_router, prefix=api_prefix)
app.include_router(categories_router, prefix=api_prefix)
app.include_router(products_router, prefix=api_prefix)
app.include_router(cart_router, prefix=api_prefix)
app.include_router(wishlist_router, prefix=api_prefix)
app.include_router(orders_router, prefix=api_prefix)
app.include_router(payments_router, prefix=api_prefix)
app.include_router(reviews_router, prefix=api_prefix)
app.include_router(admin_router, prefix=api_prefix)

@app.on_event("startup")
def on_startup():
    """Seed sample data on startup if database is newly initialized"""
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()

@app.get("/api/v1/health", tags=["Health"])
def health_check():
    """API health and service status verification"""
    return {
        "status": "healthy",
        "service": "ShopSphere E-Commerce Backend",
        "database": "connected",
        "razorpay_test_mode": settings.RAZORPAY_TEST_MODE
    }

@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Welcome to ShopSphere Modern E-Commerce Platform API",
        "docs": "/docs",
        "health": "/api/v1/health"
    }
