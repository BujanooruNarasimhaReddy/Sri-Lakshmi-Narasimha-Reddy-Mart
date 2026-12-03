# SRI LAKSHMI NARASIMHA MART

> **Modern Supermarket Management & Flipkart-Style Grocery E-Commerce Platform**

---

## 🌟 Overview

**SRI LAKSHMI NARASIMHA MART** is an end-to-end, enterprise-grade supermarket management system and online grocery platform built to provide both a Flipkart/BigBasket-style shopping experience for customers and a physical supermarket point-of-sale (POS) billing and back-office management system for store managers and cashiers.

The application unifies:
1. **Online Grocery Shopping**: Modern Flipkart-style storefront with categories, daily deals, flash discounts, variant pickers, wishlists, and express checkout.
2. **Physical Supermarket POS Billing**: High-speed touch and barcode scanner terminal, weight-based commodity billing, dynamic customer UPI QR codes, cash tender/change calculators, and dual printing (80mm Thermal Receipt + A4 Tax Invoice).
3. **Inventory & Stock Management**: Real-time batch numbers, expiry alerts, low-stock notifications, stock adjustments, and printable Code128 barcode shelf labels.
4. **Staff & HR Management**: Complete directory for all 13 supermarket roles, biometric attendance punch registers, shift timings, and payroll records.
5. **Supplier & Purchase Management**: Vendor profiles, GSTIN validation, Purchase Orders (PO), inward stock verification, and payment ledgers.
6. **Customer CRM & Loyalty**: Shopper profiles, 5% reward loyalty point engine, in-store digital wallet, and customer credit ledger (Khata / Udhar).
7. **Delivery & Logistics Tracking**: 9-stage fulfillment pipeline, delivery partner allocation, and 4-digit doorstep delivery OTP confirmation.
8. **Financial Management & Analytics**: Daily register closing, cash drawer reconciliation, store operating expense logs (rent, electricity, salaries), P&L statements, and GST tax reports with PDF, Excel, and CSV export.

---

## 🛠️ Technology Stack

- **Frontend**: React.js 18 with Vite, TailwindCSS, Lucide Icons, Recharts, jsPDF, jspdf-autotable, SheetJS (xlsx).
- **Backend**: Node.js with Express.js REST APIs.
- **Database**: MySQL (full production schema in `database/sri_lakshmi_narasimha_mart.sql`) with dual Sequelize connector that falls back to SQLite for instant local development.
- **Authentication**: JSON Web Tokens (JWT) with Role-Based Access Control (RBAC).
- **Barcode & QR Generation**: High-contrast SVG Code128 barcode generator and dynamic 2D UPI payment QR code renderer (`upi://pay?...`).
- **Invoicing**: 58mm/80mm Thermal Receipt format and GST Tax A4 Invoice with CGST/SGST tax breakdown.
- **Image Upload & Storage**: Multer file upload engine for products and banners with static serving under `/uploads`, direct URL input, and built-in curated Unsplash grocery image gallery.
- **Dynamic Offer Banners**: Flipkart-style hero carousel with dark contrast overlays, bank/UPI cashback strips, and mid-page 3-column promo cards managed via Admin Dashboard.

---

## 📸 Real Images & Offer Banners

### 1. Real Product Photography
- **All 103 items** are seeded with high-resolution, realistic grocery photography across Basmati rice, dals, cooking oils, fresh vegetables, fruits, dairy, spices, snacks, baby care, and household items.
- **Hover Zoom & Error Fallbacks**: Smooth scale transitions with fallbacks if an external image link is unreachable.

### 2. Multi-Mode Image Upload System
- **1-Click Upload Button**: Accessible from every `ProductCard`, the `ProductDetailPage`, and each table row in `InventoryPage`.
- **Drag & Drop Local Files**: Upload any `.jpg`, `.png`, or `.webp` file directly from your computer. Files are stored on the server at `backend/uploads/products/`.
- **Direct Image URL**: Enter any public photo link (e.g. Unsplash, CDN).
- **Curated Grocery Gallery**: Choose from pre-configured staple grains, farm vegetables, pure oils, dairy, and snack packs with 1 click.

### 3. Dynamic Offer Banners & Campaigns
- **Hero Carousel**: High-impact banners with dark gradients, promo tags (*MEGA SAVINGS FESTIVAL*, *DIRECT FROM FARMERS*), and call-to-action shop buttons.
- **Bank & UPI Cashback Strip**: PhonePe (₹50 Flat), Google Pay (up to ₹100), SBI Cards (10% Off), and Cash On Delivery badges.
- **3-Column Mid-Page Promos**: Dedicated cards for Dairy & Milk, Crispy Snacks, and Aromatic Spices.
- **Offer Banner Management**: Store Owners and Super Admins can add, upload custom banner imagery, configure promo tags, and delete banners live from the **Admin Dashboard** (`/admin`).


---

## 👥 Role-Based Access & Default Credentials

Use the **1-Click Role Switcher** in the top navigation bar or log in with these credentials:

| Role | Username | Password | Dedicated Starting View |
|---|---|---|---|
| **Super Admin** | `superadmin` | `password123` | `/admin` (System Command Center) |
| **Store Owner** | `storeowner` | `password123` | `/admin` (Financials & Analytics) |
| **Store Manager** | `storemanager` | `password123` | `/admin` (Store Operations) |
| **Billing Staff** | `billingstaff` | `password123` | `/pos` (POS Billing Counter) |
| **Cashier** | `cashier` | `password123` | `/pos` (Cash Register & Billing) |
| **Inventory Manager** | `inventorymgr` | `password123` | `/admin/inventory` (Stock & Batches) |
| **Purchase Manager** | `purchasemgr` | `password123` | `/admin/suppliers` (Vendor Purchases) |
| **Accountant** | `accountant` | `password123` | `/admin/financials` (P&L & Ledgers) |
| **Delivery Staff** | `deliveryboy` | `password123` | `/admin/orders` (Rider Dispatch) |
| **Customer Support** | `support` | `password123` | `/admin/customers` (CRM & Feedback) |
| **Customer** | `customer` | `password123` | `/` (Online Grocery Store) |

---

## 🛒 Grocery Product Catalog (All Categories Supported)

1. **Rice and Grains**: Basmati rice (Daawat, India Gate), Sona Masoori, Brown rice, Raw rice, Idli rice, Wheat flour (Aashirvaad Chakki Atta), Ragi, Jowar, Bajra, Millets, Corn flour.
2. **Dals and Pulses**: Toor dal (Tata Sampann unpolished), Moong dal, Urad dal, Chana dal, Masoor dal, Green gram, Chickpeas (Kabuli Chana), Rajma, Black gram.
3. **Cooking Oils & Ghee**: Freedom Sunflower oil, Cold-pressed Groundnut oil, Fortune Rice bran oil, Palmolein oil, Mustard oil, Coconut oil, Sesame til oil, Pure Desi Cow Ghee (Amul).
4. **Fresh Vegetables**: Farm desi tomatoes, Agra golden potatoes, Red onions, Purple brinjal, Carrots, French beans, Cabbage, Cauliflower, Palak spinach, Green chillies, Drumsticks, Ladies' finger.
5. **Fresh Fruits**: Kashmiri royal apples, Robusta bananas, Nagpur oranges, Banganapalli mangoes, Black grapes, Red pomegranates, Honey papaya, Kiran watermelons, Thai guavas, Pineapples.
6. **Dairy Products**: Heritage toned milk, Amul Masti thick curd, Amul pasteurized butter, Cheese slices, Fresh Malai Paneer, Spiced buttermilk, Greek yogurt.
7. **Masala and Spices**: Everest turmeric powder, Chilli powder, MDH coriander powder, Garam masala, Cumin seeds (Jeera), Black pepper, Green cardamom, Cloves, Cinnamon bark, Mustard seeds.
8. **Snacks and Beverages**: Parle-G, Britannia Good Day, Lay's magic masala chips, Haldiram's bhujia, Dairy Milk chocolates, Thums Up, Real mango juice, Red Label tea, Bru coffee, Horlicks.
9. **Household Products**: Surf Excel Matic, Vim dishwash gel, Lizol floral disinfectant, Harpic toilet cleaner, Scotch-Brite scrubs, Oxo-biodegradable garbage bags, Godrej Aer room fresheners, Origami tissues.
10. **Personal Care**: Dettol original soap, Head & Shoulders shampoo, Colgate strong teeth toothpaste, Oral-B toothbrushes, Almond hair oil, Himalaya neem face wash, Vaseline body lotion, Dettol handwash.
11. **Baby Products**: Pampers diaper pants, Himalaya gentle baby wipes, Baby soap, No-tears baby shampoo, Nestlé Cerelac.
12. **Pooja Items & Others**: Pure Bhimseni camphor, Mangaldeep agarbatti, Dry fruits combo (Cashews & Almonds), Fresh brown bread, Kitchen aluminium foil.

---

## 🚀 Quick Start Guide

### 1. Launch Everything via `start.sh`

```bash
cd "SRI LAKSHMI NARASIMHA MART"
./start.sh
```

This single command will:
1. Ensure ports `5000` and `5173` are clean.
2. Initialize and synchronize the database with 100+ grocery items, 13 staff designations, suppliers, coupons, and orders.
3. Start the Node.js Express Backend on `http://localhost:5000`.
4. Start the Vite React Frontend on `http://localhost:5173`.

### 2. Manual Startup

**Backend:**
```bash
cd "SRI LAKSHMI NARASIMHA MART/backend"
npm start
```

**Frontend:**
```bash
cd "SRI LAKSHMI NARASIMHA MART/frontend"
npm run dev
```

---

## 📁 Project Folder Structure

```
SRI LAKSHMI NARASIMHA MART/
├── backend/
│   ├── config/
│   │   └── database.js             # Dual MySQL/SQLite Sequelize engine
│   ├── controllers/
│   │   ├── authController.js       # Login, Register, OTP flows
│   │   ├── productController.js    # Groceries, variants, barcode lookup
│   │   ├── categoryController.js   # 12 categories
│   │   ├── orderController.js      # E-Commerce & POS orders
│   │   ├── posController.js        # High-speed POS billing, thermal slip, cash drawer
│   │   ├── inventoryController.js  # Batches, expiry, stock adjustments
│   │   ├── supplierController.js   # Vendors, POs, ledgers
│   │   ├── staffController.js      # 13 roles roster & attendance
│   │   ├── customerController.js   # CRM, loyalty points, customer wallet, khata
│   │   ├── analyticsController.js  # Sales telemetry & P&L statements
│   │   ├── expenseController.js    # Operational store expenses
│   │   ├── couponController.js     # Promotional codes & discounts
│   │   ├── bannerController.js     # Dynamic offer banners & campaigns
│   │   └── uploadController.js     # Multer image uploads & base64 parser
│   ├── uploads/
│   │   ├── products/               # Uploaded real product images
│   │   └── banners/                # Uploaded promotional campaign banners
│   ├── middleware/
│   │   └── auth.js                 # JWT verification & RBAC authorization
│   ├── models/
│   │   └── index.js                # 23 Sequelize ORM models & associations
│   ├── routes/
│   │   └── api.js                  # Clean REST API endpoints with upload & banner routes
│   ├── services/
│   │   ├── seedRunner.js           # 100+ items seed data
│   │   └── updateRealImages.js     # Real high-resolution Unsplash grocery photo updater
│   ├── data/                       # Local SQLite storage fallback
│   ├── server.js                   # Express server bootstrap (with static /uploads)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Flipkart-style sticky header with sidebar toggle
│   │   │   ├── CategoryBar.jsx     # Category icon navigation strip
│   │   │   ├── Sidebar.jsx         # Fixed left sidebar navigation (collapsible rail)
│   │   │   ├── ProductCard.jsx     # Real image photo card with hover zoom & upload trigger
│   │   │   ├── ImageUploadModal.jsx# Drag-and-drop file upload, URL & gallery picker
│   │   │   ├── ThermalReceipt.jsx  # 80mm printable thermal receipt with UPI QR
│   │   │   ├── A4Invoice.jsx       # Standard GST Tax Invoice with PDF export
│   │   │   ├── BarcodeRenderer.jsx # Pure SVG Code128 barcode generator
│   │   │   ├── QrCodeRenderer.jsx  # Pure SVG QR Code renderer for dynamic UPI
│   │   │   └── Footer.jsx          # Fixed bottom footer bar with expandable directory drawer
│   │   ├── context/
│   │   │   ├── AuthContext.jsx     # Authentication & 1-click role switcher
│   │   │   └── CartContext.jsx     # Cart, coupons, wishlist state
│   │   ├── pages/
│   │   │   ├── HomePage.jsx        # Real hero banner carousel, bank offers, 3-col promos
│   │   │   ├── CategoryPage.jsx    # Filterable catalog with sidebar
│   │   │   ├── ProductDetailPage.jsx# High-res photo display & upload modal trigger
│   │   │   ├── CartPage.jsx        # Cart checkout & 2-hour delivery slot selection
│   │   │   ├── WishlistPage.jsx    # Saved groceries
│   │   │   ├── PosBillingPage.jsx  # Supermarket POS terminal with item thumbnails
│   │   │   ├── AdminDashboard.jsx  # Command center + Offer Banners Manager
│   │   │   ├── InventoryPage.jsx   # Stock control, photo thumbnails & 1-click upload
│   │   │   ├── SuppliersPage.jsx   # Vendor purchases & ledgers
│   │   │   ├── StaffPage.jsx       # 13 staff designations & attendance punch
│   │   │   ├── CustomersPage.jsx   # CRM, loyalty points, wallet, credit khata
│   │   │   ├── OrdersPage.jsx      # 9-stage delivery pipeline & OTP verify
│   │   │   ├── FinancialsPage.jsx  # P&L, daily cash closing, Excel/PDF export
│   │   │   └── LoginPage.jsx       # Auth, registration, OTP reset, persona switcher
│   │   ├── services/
│   │   │   └── api.js              # Axios HTTP client
│   │   ├── App.jsx                 # Routes & layout wrappers
│   │   ├── index.css               # Tailwind directives & print CSS
│   │   └── main.jsx
│   ├── public/
│   │   └── mart-icon.svg
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── database/
│   └── sri_lakshmi_narasimha_mart.sql # Complete 28-table MySQL dump
├── documentation/
│   ├── API_DOCUMENTATION.md        # Full REST API specs
│   ├── USER_MANUAL.md              # Operator user manual
│   └── SYSTEM_ARCHITECTURE.md      # Architecture & RBAC matrix
├── reports/
│   └── sample_reports.json         # Sample audit & telemetry dataset
├── start.sh                        # One-click startup script
└── README.md
```

---

## 🔮 Future Enhancements Ready

- AI-driven grocery replenishment forecasting based on seasonal demand trends.
- Automated WhatsApp notifications on order dispatch and invoice delivery.
- Voice-based grocery search in regional Indian languages (Telugu, Hindi, Kannada, Tamil).
- Customer monthly grocery subscription auto-refill plans (Milk, Rice, Oils).
