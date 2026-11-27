import os
import json
from typing import List
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = os.getenv("PROJECT_NAME", "ShopSphere E-Commerce API")
    API_V1_STR: str = os.getenv("API_V1_STR", "/api/v1")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./shopsphere.db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "shopsphere_super_secret_jwt_key_change_in_production_min_32_chars")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "10080"))
    
    # CORS
    raw_cors = os.getenv("BACKEND_CORS_ORIGINS", '["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173", "http://127.0.0.1:3000"]')
    try:
        BACKEND_CORS_ORIGINS: List[str] = json.loads(raw_cors) if isinstance(raw_cors, str) else ["*"]
    except Exception:
        BACKEND_CORS_ORIGINS: List[str] = ["*"]

    # Razorpay
    RAZORPAY_KEY_ID: str = os.getenv("RAZORPAY_KEY_ID", "rzp_test_shopsphere_mock")
    RAZORPAY_KEY_SECRET: str = os.getenv("RAZORPAY_KEY_SECRET", "shopsphere_mock_secret_key")
    RAZORPAY_TEST_MODE: bool = os.getenv("RAZORPAY_TEST_MODE", "true").lower() in ("true", "1", "t")

settings = Settings()
