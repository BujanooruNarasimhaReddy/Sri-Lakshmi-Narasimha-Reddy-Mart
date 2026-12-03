# SRI LAKSHMI NARASIMHA MART - SYSTEM ARCHITECTURE

## 1. High-Level Architecture

The platform uses a decoupled three-tier architecture combining high-speed browser-based React components with a Node.js/Express REST API and a relational database:

```
+------------------------------------------------------------------------+
|                            CLIENT TIER                                 |
|  React 18 + Vite + TailwindCSS + Lucide Icons + Recharts + jsPDF        |
|  - Flipkart-style Grocery Storefront                                   |
|  - Supermarket POS Touch & Barcode Terminal                            |
|  - Store Admin & Financials Dashboard                                  |
+-----------------------------------+------------------------------------+
                                    | REST APIs (JSON over HTTP)
                                    v
+------------------------------------------------------------------------+
|                          APPLICATION TIER                              |
|  Node.js + Express.js                                                  |
|  - JWT Authentication & RBAC Authorization Middleware                  |
|  - POS Billing Engine & Dynamic UPI QR Generator                       |
|  - Inventory & Batch Expiry Tracker                                    |
|  - Procurement & Supplier Ledger Engine                                |
|  - Financial & Daily Drawer Reconciliation                             |
+-----------------------------------+------------------------------------+
                                    | ORM (Sequelize)
                                    v
+------------------------------------------------------------------------+
|                            DATA TIER                                   |
|  MySQL (Production Schema) / SQLite (Zero-friction local persistence)  |
|  - 28 Tables with Foreign Keys, Constraints, and Indexes               |
+------------------------------------------------------------------------+
```

---

## 2. Role-Based Access Control (RBAC) Matrix

| Role | Storefront | POS Terminal | Inventory Audit | Suppliers / PO | Staff Roster | Financials / P&L |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Super Admin** | Full | Full | Full | Full | Full | Full |
| **Store Owner** | Full | Full | Full | Full | Full | Full |
| **Store Manager**| Full | Full | Full | Full | Full | View Only |
| **Billing Staff**| View | Full | View | No | View Attendance | No |
| **Cashier** | View | Full | View | No | View Attendance | Drawer Closing |
| **Inventory Mgr**| View | No | Full | Inward PO | View Attendance | No |
| **Purchase Mgr** | View | No | View | Full | View Attendance | Purchase Ledger |
| **Accountant** | View | View | View | Ledger | Payroll | Full |
| **Delivery Staff**| View | No | No | No | View Attendance | Delivery Tracking |
| **Customer** | Full | No | No | No | Profile | Personal Orders |

---

## 3. Database Schema Overview (28 Tables)

1. `users`: Credentials, hashed passwords (bcrypt), assigned roles, contact details.
2. `roles`: Master system roles and security hierarchy.
3. `permissions`: Module-specific read/write capabilities.
4. `branches`: Multi-branch store outlets (KPHB, Dilsukhnagar, Vijayawada).
5. `warehouses`: Storage locations and square footage metrics.
6. `customers`: Customer records, addresses, loyalty points, wallet balance, credit ledger.
7. `employees`: 13 staff roles, salaries, shift timings, bank account details.
8. `categories`: 12 core grocery categories with icons and slugs.
9. `brands`: Grocery brands (Daawat, Tata Sampann, Aashirvaad, Amul, etc.).
10. `products`: Master item records with MRP, cost, selling price, GST%, barcodes, SKUs.
11. `product_variants`: Pack sizes (500g, 1kg, 5kg, 10kg, 1L, 5L) with individual barcodes.
12. `suppliers`: Vendor profiles, GSTINs, credit terms, and balances due.
13. `purchases`: Inward purchase orders and procurement invoices.
14. `purchase_items`: Line items received with quantity and unit cost.
15. `inventory`: Batch tracking, warehouse assignment, and expiry threshold alerts.
16. `stock_movements`: Complete chronological audit of stock adjustments.
17. `orders`: E-commerce orders and in-store POS transactions.
18. `order_items`: Line items sold with tax rate and quantity.
19. `invoices`: Official tax invoices, customer phone, cashier ID, print counters.
20. `payments`: Payment records (Cash, UPI, Card, Split) with transaction IDs.
21. `refunds`: Returns and counter cancellations with justification.
22. `deliveries`: 9-stage fulfillment pipeline, rider assignments, 4-digit OTP codes.
23. `attendance`: Daily biometric time clocks (check-in/check-out).
24. `expenses`: Store operating expenses (Rent, Power, Salaries, Logistics, Maintenance).
25. `coupons`: Promotional codes (`WELCOME10`, `FRESH50`) with discount caps.
26. `loyalty_points`: History of reward points earned and redeemed.
27. `salaries`: Monthly payroll disbursement logs.
28. `audit_logs`: System administrator actions with IP tracking.
