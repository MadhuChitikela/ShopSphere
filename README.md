# ShopSphere – Modern Full-Stack E-Commerce Platform

ShopSphere is an enterprise-grade, modern full-stack e-commerce web platform engineered with **React.js (Vite)**, **Tailwind CSS**, **Python (FastAPI)**, **SQLAlchemy**, and **PostgreSQL**, featuring full **Razorpay Test Mode** payment integration and an **Admin Dashboard**.

Designed as a portfolio project, ShopSphere delivers a customer shopping experience alongside a management suite for platform administrators.

---

## 🌟 Key Platform Highlights

- **Dual-Experience Architecture**:
  - **Customer Storefront**: Product discovery, real-time search, multi-faceted filtering, persistent cart, wishlist, multi-step checkout, Razorpay test payment, order tracking timelines, and verified customer reviews.
  - **Admin Executive Suite**: Role-protected analytics portal displaying total sales revenue, order volumes, inventory audit thresholds, best-selling catalog items, 7-day sales trends, category managers, customer directories, and order fulfillment status controls.
- **Razorpay Test Mode Integration**:
  - Server-side order creation (`/api/v1/payments/razorpay/create-order`).
  - Cryptographic **HMAC SHA-256** signature verification (`/api/v1/payments/razorpay/verify`).
  - Interactive **Razorpay Sandbox Simulator** modal for test cards, UPI, and netbanking, with simulated success and failure triggers.
- **Security & Reliability**:
  - **JWT Authentication** (Bearer tokens with 7-day expiration).
  - Secure **bcrypt** password hashing.
  - Role-based authorization (`customer` vs `admin`).
  - Atomic stock deductions and inventory restorations upon order cancellations.
  - Zero storage of cardholder secrets on client or server.
- **Database Flexibility**:
  - Native **PostgreSQL** schema for production and Docker deployments.
  - Automatic zero-config **SQLite** fallback for rapid local testing.
  - Automated initial data seeder pre-populating catalog items, categories, reviews, demo orders, and credentials.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Context API, Lucide Icons |
| **Backend** | Python 3.10+, FastAPI, SQLAlchemy 2.0, Pydantic v2, PyJWT, bcrypt, Uvicorn |
| **Database** | PostgreSQL 15 (Docker) / SQLite (Zero-config local fallback) |
| **Payment Gateway** | Razorpay Sandbox / Test Mode (HMAC-SHA256 Signature Verification) |
| **DevOps & Containers**| Docker, Docker Compose, Nginx Alpine, Multi-stage builds |

---

## 👥 Pre-Configured Demo Accounts

For immediate testing, the database automatically initializes with two accounts:

| Role | Email | Password | Access Capabilities |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@shopsphere.com` | `Admin@123` | Full Admin Dashboard, Sales KPIs, Products, Orders, Categories, Inventory, Customers |
| **Customer** | `customer@shopsphere.com` | `Customer@123` | Shopping, Add to Cart, Saved Wishlist, Checkout, Razorpay Payment, Order Tracking, Reviews |

> **Tip:** The Login page includes one-click **"Customer Demo"** and **"Admin Demo"** buttons that fill these credentials instantly.

---

## 📐 Architecture & Database Schema

The database model is built with SQLAlchemy with primary keys, foreign key constraints, cascade deletes, and indexes:

```mermaid
erDiagram
    USERS ||--o{ ADDRESSES : "has many"
    USERS ||--o| CARTS : "owns"
    USERS ||--o{ WISHLISTS : "saves"
    USERS ||--o{ ORDERS : "places"
    USERS ||--o{ REVIEWS : "writes"
    
    CATEGORIES ||--o{ PRODUCTS : "contains"
    
    PRODUCTS ||--o{ PRODUCT_IMAGES : "has gallery"
    PRODUCTS ||--o{ CART_ITEMS : "added to"
    PRODUCTS ||--o{ ORDER_ITEMS : "purchased in"
    PRODUCTS ||--o{ INVENTORY_LOGS : "stock audited"
    PRODUCTS ||--o{ REVIEWS : "reviewed in"
    
    CARTS ||--o{ CART_ITEMS : "contains"
    
    ORDERS ||--o{ ORDER_ITEMS : "itemized in"
    ORDERS ||--o{ PAYMENTS : "paid via"
```

### Table Definitions:
- `users`: User profiles, role (`customer` or `admin`), hashed passwords, contact info.
- `addresses`: Shipping destinations with default address designation.
- `categories`: Product departments with slugs and product counts.
- `products`: Product catalog with pricing, discount %, stock levels, ratings, and brands.
- `product_images`: Multi-image gallery per product.
- `carts` & `cart_items`: Cart persistence per authenticated user with quantity controls.
- `wishlists`: Saved items with one-click move to cart.
- `orders` & `order_items`: Placed orders, immutable address snapshots, financial breakdowns, and statuses.
- `payments`: Razorpay transaction logs, `razorpay_order_id`, `razorpay_payment_id`, and signatures.
- `reviews`: Star ratings (1-5), verified purchase badges, titles, and comments.
- `inventory_logs`: Audit trail for stock changes (restocks, orders, manual adjustments, cancellations).

---

## 🚀 Getting Started Locally

### Prerequisites
- Python 3.10 or higher
- Node.js 18+ & npm
- Git

---

### Step 1: Clone Repository
```bash
git clone https://github.com/your-username/shopsphere.git
cd shopsphere
```

---

### Step 2: Backend Setup (FastAPI)

1. Open a terminal and navigate to `backend/`:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   # Windows
   python -m venv venv
   .\venv\Scripts\activate

   # Linux / macOS
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure environment:
   - A default `.env` file is pre-configured with SQLite fallback and test mode keys:
   ```ini
   DATABASE_URL="sqlite:///./shopsphere.db"
   SECRET_KEY="shopsphere_super_secret_jwt_key_change_in_production_min_32_chars"
   ALGORITHM="HS256"
   ACCESS_TOKEN_EXPIRE_MINUTES=10080
   RAZORPAY_KEY_ID="rzp_test_shopsphere_mock"
   RAZORPAY_KEY_SECRET="shopsphere_mock_secret_key"
   RAZORPAY_TEST_MODE=true
   ```
5. Start the FastAPI backend server:
   ```bash
   python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   *The database tables and seed catalog will initialize automatically on first startup.*
   - Swagger Interactive API Documentation: **http://127.0.0.1:8000/docs**
   - Healthcheck Endpoint: **http://127.0.0.1:8000/api/v1/health**

---

### Step 3: Frontend Setup (React + Vite)

1. Open a second terminal and navigate to `frontend/`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser at:
   **http://localhost:5173**

---

## 🐳 Docker Production Deployment

To run the entire platform (PostgreSQL database, FastAPI backend, and Nginx-served React frontend) with a single command:

```bash
docker-compose up --build
```

- **Frontend Application**: `http://localhost` (Port 80)
- **Backend API & Swagger Docs**: `http://localhost:8000/docs`
- **PostgreSQL Database**: `localhost:5432` (Persistent Docker volume `postgres_data`)

---

## 💳 Razorpay Test Mode Payment Flow

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Customer (Browser)
    participant Front as React Frontend
    participant API as FastAPI Backend
    participant DB as PostgreSQL DB
    participant RZP as Razorpay Gateway

    Customer->>Front: Clicks "Proceed to Payment"
    Front->>API: POST /api/v1/orders (address_id, notes)
    API->>DB: Verify stock, snapshot address, deduct stock
    API->>Front: Return created order (Order #)
    Front->>API: POST /api/v1/payments/razorpay/create-order
    API->>RZP: Create payment order (amount in paise)
    API->>Front: Return razorpay_order_id & key
    Front->>Customer: Displays Razorpay Test Checkout Modal
    Customer->>Front: Completes test payment (Card / UPI)
    Front->>API: POST /api/v1/payments/razorpay/verify (signature, order_id, payment_id)
    API->>API: Cryptographic HMAC-SHA256 signature verification
    API->>DB: Mark order "confirmed" & payment "completed"
    API->>Front: Order confirmation confirmed
    Front->>Customer: Redirect to /payment/result?status=success
```

---

## 🌐 REST API Endpoints Reference

### Authentication (`/api/v1/auth`)
- `POST /register`: Register customer account & initialize cart.
- `POST /login`: Authenticate customer/admin & return signed JWT.
- `GET /me`: Get current authenticated user profile & addresses.
- `PUT /me`: Update personal profile (name, phone).
- `PUT /me/password`: Change account password.

### Products & Search (`/api/v1/products`)
- `GET /`: Paginated products with filters (`q`, `category`, `brand`, `min_price`, `max_price`, `min_rating`, `in_stock`, `sort`).
- `GET /featured`: Homepage featured & top-rated items.
- `GET /brands`: Unique brand directory.
- `GET /{slug_or_id}`: Comprehensive product detail with gallery and reviews.
- `POST /` *(Admin)*: Create new catalog product with images.
- `PUT /{id}` *(Admin)*: Update product pricing and specifications.
- `DELETE /{id}` *(Admin)*: Deactivate catalog item.
- `PATCH /{id}/stock` *(Admin)*: Quick inventory restock adjustment.

### Shopping Cart (`/api/v1/cart`)
- `GET /`: Retrieve user cart with subtotals, savings, and shipping calculations.
- `POST /items`: Add product with stock validation.
- `PUT /items/{id}`: Modify item quantity.
- `DELETE /items/{id}`: Remove item.
- `DELETE /clear`: Empty shopping cart.

### Wishlist (`/api/v1/wishlist`)
- `GET /`: List saved wishlist products.
- `POST /`: Add item to wishlist.
- `DELETE /{product_id}`: Remove item from wishlist.
- `POST /{product_id}/move-to-cart`: Move directly from wishlist into active cart.

### Orders & Tracking (`/api/v1/orders`)
- `POST /`: Checkout cart, lock inventory, snapshot delivery address.
- `GET /`: Paginated order history for current customer.
- `GET /{order_id}`: Full itemized receipt with visual progress timeline.
- `POST /{order_id}/cancel`: Cancel pending order and restore stock.

### Payments (`/api/v1/payments`)
- `POST /razorpay/create-order`: Generate Razorpay payment order.
- `POST /razorpay/verify`: Cryptographic HMAC-SHA256 signature verification.
- `POST /razorpay/failed`: Log transaction abandonment or failure.

### Customer Reviews (`/api/v1/reviews`)
- `GET /product/{id}`: Product review history.
- `POST /`: Submit rating (1-5) and comment with verified purchaser badge.

### Admin Operations (`/api/v1/admin`)
- `GET /analytics`: KPI cards, 7-day sales trends, best-sellers, inventory alerts.
- `GET /orders`: Admin order management list with status filters.
- `PUT /orders/{id}/status`: Advance order lifecycle status (`Processing`, `Shipped`, `Delivered`, `Cancelled`).
- `GET /customers`: Customer directory with lifetime order counts and spend.
- `GET /inventory`: Warehouse stock audit with low-stock alerts.

---

## 🔒 Security Best Practices Implemented

1. **Password Security**: Passwords are never stored in plaintext; hashed with bcrypt using salted rounds.
2. **Server-Side Verification**: Frontend payment claims are never accepted without validating the cryptographic HMAC-SHA256 signature using the secret key.
3. **Environment Segregation**: Sensitive credentials (`SECRET_KEY`, `RAZORPAY_KEY_SECRET`) are managed strictly via environment variables.
4. **Access Control**: Admin endpoints require administrative JWT claims (`require_admin` dependency). Customers are restricted to viewing only their own orders, addresses, and carts.
5. **Inventory Integrity**: Stock availability is validated atomically before order creation to prevent overselling. Cancellations return stock back to inventory.

---

## 📄 License

This project is licensed under the MIT License.
Designed and built for software engineering portfolio evaluation.
