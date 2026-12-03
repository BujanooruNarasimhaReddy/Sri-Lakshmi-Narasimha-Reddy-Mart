# SRI LAKSHMI NARASIMHA MART - API DOCUMENTATION

This document provides complete technical specifications for the RESTful APIs powering the **SRI LAKSHMI NARASIMHA MART** Supermarket Management & Grocery E-Commerce platform.

Base URL: `http://localhost:5000/api`

---

## 1. Authentication Endpoints

### POST `/auth/login`
Authenticate customer, administrative, or operational staff members.
- **Request Body**:
  ```json
  {
    "username": "superadmin",
    "password": "password123"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "token": "eyJhbGciOi...",
    "user": {
      "id": 1,
      "username": "superadmin",
      "role": "Super Admin",
      "email": "superadmin@slnmart.com",
      "fullName": "Sri Lakshmi Narasimha Admin"
    }
  }
  ```

### POST `/auth/demo-login`
Instant 1-click persona authorization for all 11 roles (Super Admin, Store Owner, Store Manager, Billing Staff, Cashier, Inventory Manager, Purchase Manager, Accountant, Delivery Staff, Customer Support, Customer).

### POST `/auth/register`
Register new retail customer. Awards **100 Welcome Loyalty Points** + **₹50 Wallet Bonus**.

### POST `/auth/forgot-password` & `/auth/verify-otp` & `/auth/reset-password`
End-to-end OTP verification workflow.

---

## 2. Product & Catalog Endpoints

### GET `/products`
Search and filter supermarket groceries.
- **Query Parameters**:
  - `search`: Keyword for name, barcode, SKU, description
  - `category`: Category slug (e.g. `rice-grains`, `vegetables`)
  - `brand`: Brand name filter
  - `isDeal`: `true` for Deal of the Day items
  - `isFeatured`: `true` for top shelf featured groceries
  - `sort`: `price_asc`, `price_desc`, `discount_desc`, `newest`

### GET `/products/barcode/:barcode`
High-speed lookup by Code128 / EAN13 barcode or SKU. Supports both parent products and specific variants (e.g. 500g, 1kg, 5kg).

### GET `/products/alerts/low-stock-expiry`
Returns products below minimum threshold (&lt;25 units) or expiring within 30 days.

---

## 3. Supermarket POS Billing Endpoints

### GET `/pos/scan/:barcode`
Dedicated rapid point-of-sale scanner endpoint. Returns structured pricing, GST%, and weight-based indicators.

### POST `/pos/sale`
Executes in-store point of sale transaction:
- Deducts stock immediately
- Creates Order and OrderItems
- Generates unique invoice number (`SLNM-INV-XXXXXX`)
- Generates dynamic UPI payment QR string
- Returns Thermal Receipt (58mm/80mm) and A4 Tax Invoice data payload.

### GET `/pos/invoices/:invoiceNumber`
Fetches complete invoice metadata for duplicate bill printing.

### POST `/pos/invoices/:invoiceNumber/cancel`
Cancels bill, restores items to active inventory, and registers refund.

### GET `/pos/daily-closing`
Reconciles cashier drawer cash, UPI collections, card transactions, and expected cash closing float.

---

## 4. Inventory Endpoints

### GET `/inventory/summary`
Returns total stock count, inventory valuation in INR, low stock and out-of-stock tallies.

### POST `/inventory/adjust`
Allows adding (+), subtracting (-), or setting exact stock with audit logging.

### GET `/inventory/movements`
Full chronological ledger of inward, sale, transfer, and return stock transactions.

---

## 5. Orders & Logistics Endpoints

### POST `/orders`
Creates customer online grocery order with address, delivery time slot, payment mode, and coupon discount.

### GET `/orders`
List orders filtered by status (`NEW`, `CONFIRMED`, `PROCESSING`, `PACKING`, `READY_FOR_DISPATCH`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`).

### PATCH `/orders/:id/assign`
Assigns an on-duty delivery executive to the shipment.

### POST `/orders/:id/verify-otp`
Validates 4-digit customer delivery OTP to mark order as safely delivered.

---

## 6. Financials & Management Endpoints

### GET `/analytics/dashboard`
Live telemetry: today's sales, gross profit, net profit, 7-day revenue trend, payment method split, and category sales.

### GET `/expenses` & POST `/expenses`
Operational expenses ledger (Rent, Power, Salaries, Transport, Maintenance).

### GET `/staff` & POST `/staff/attendance`
Employee directory across all 13 designations and biometric attendance punch records.

### GET `/customers` & PATCH `/customers/:id/wallet`
Customer CRM, loyalty point adjustments, and credit ledger (Khata / Udhar).

---

## 13. Image Uploads & Static Media

### 13.1 Upload Product Image
- **Endpoint**: `POST /api/upload/product`
- **Content-Type**: `multipart/form-data`
- **Body**:
  - `image`: File (Binary image)
  - `productId`: (Optional) ID of product to associate directly
- **Response**:
```json
{
  "success": true,
  "imageUrl": "http://localhost:5000/uploads/products/product-1710000000000.jpg"
}
```

### 13.2 Upload Offer Banner Image
- **Endpoint**: `POST /api/upload/banner`
- **Content-Type**: `multipart/form-data`
- **Body**:
  - `image`: File (Binary image)
- **Response**:
```json
{
  "success": true,
  "imageUrl": "http://localhost:5000/uploads/banners/banner-1710000000000.jpg"
}
```

---

## 14. Offer Banners & Marketing Campaigns

### 14.1 Get Active Banners
- **Endpoint**: `GET /api/banners`
- **Query Params**:
  - `position`: `hero` | `promo` | `mid` (Optional)

### 14.2 Create New Banner
- **Endpoint**: `POST /api/banners`
- **Headers**: `Authorization: Bearer <ADMIN_JWT>`
- **Body**:
```json
{
  "title": "MEGA FESTIVE SAVINGS SALE",
  "subtitle": "Flat 40% Off on Basmati Rice & Desi Ghee",
  "tag": "FESTIVAL SPECIAL",
  "position": "hero",
  "link": "/category/rice-grains",
  "imageUrl": "http://localhost:5000/uploads/banners/banner-1.jpg"
}
```

### 14.3 Delete Banner
- **Endpoint**: `DELETE /api/banners/:id`
- **Headers**: `Authorization: Bearer <ADMIN_JWT>`

