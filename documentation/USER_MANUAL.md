# SRI LAKSHMI NARASIMHA MART - OPERATOR & USER MANUAL

Welcome to the comprehensive operating guide for **SRI LAKSHMI NARASIMHA MART**.

---

## 1. Online Grocery Shopping

1. **Browsing Groceries**:
   - Navigate to `http://localhost:5173`.
   - Use the category bar to explore: Rice & Grains, Dals & Pulses, Cooking Oils & Ghee, Vegetables, Fruits, Dairy, Spices, Snacks, Household, Personal Care, Baby Products, and Pooja Items.
2. **Variants & Pack Sizes**:
   - On any product card, click the variant pills (`500 g`, `1 kg`, `5 kg`) to instantly update the pricing.
3. **Cart & Coupons**:
   - Click **Add to Basket** to increment item quantity.
   - Open **Cart** (`/cart`) to enter promotional codes (e.g., `WELCOME10`, `FRESH50`).
4. **Checkout & Delivery Slots**:
   - Choose your preferred delivery window: Morning (7-10 AM), Afternoon (12-3 PM), or Evening (5-9 PM).
   - Select UPI, Card, or Cash on Delivery and click **Place Grocery Order**.
   - View your celebratory confirmation, complete with printable thermal slip and A4 Tax Invoice!

---

## 2. Supermarket POS Billing Terminal (`/pos`)

1. **Barcode Scanner Operation**:
   - Ensure the cursor is inside the green **Scan Barcode** input (or press `F2`).
   - Scan any product barcode using a USB barcode scanner or type a barcode (e.g., `8901030823451`, `8901030381005`, `8906014640019`) and hit Enter.
2. **Weight-Based Billing**:
   - For loose items (e.g. Tomatoes, Onions, Potatoes, Rice loose), click the item tile in the left grid.
   - Enter measured scale weight in kg (e.g., `1.45 kg`).
   - The POS automatically calculates the exact line price based on per-kg rates.
3. **Customer Phone & Loyalty Lookup**:
   - Type the customer's 10-digit mobile number in the top right.
   - If registered, their name and loyalty points appear automatically.
   - Click **Redeem Points** to apply an instant price deduction.
4. **Payment Processing**:
   - **Cash**: Enter cash tendered (e.g. ₹2000). The system immediately displays the exact change to return to the shopper.
   - **UPI**: Displays a dynamic, scannable UPI QR code on the counter monitor encoded with the exact bill amount.
   - **Card / Split**: Record split payment between Cash and UPI.
5. **Invoice Printing**:
   - Click **Thermal (F12)** for instant 58mm/80mm receipt generation with barcode and store GSTIN.
   - Click **A4 Tax Invoice** for full GST compliance printing or PDF download.

---

## 3. Store Management & Administration (`/admin`)

1. **Command Center**:
   - Review live turnover, gross margins, COGS, and hourly footfall.
2. **Inventory Auditing (`/admin/inventory`)**:
   - Check stock alerts for items below 25 units.
   - Perform stock adjustments with reason tracking.
   - Generate and print sheets of Code128 shelf barcode labels.
3. **Suppliers & Purchase Orders (`/admin/suppliers`)**:
   - Maintain vendor directory and GSTIN numbers.
   - Inward bulk shipments via purchase orders (PO).
   - Settle pending vendor account balances.
4. **Staff Management (`/admin/staff`)**:
   - View all 13 designations: Store Manager, Billing Operator, Cashier, Sales Executive, Stock Manager, Inventory Assistant, Purchase Executive, Accountant, Delivery Executive, Packing Staff, Customer Support, Security Staff, Cleaning Staff.
   - Punch daily attendance and monitor duty rosters.
5. **Financial Reconciliation (`/admin/financials`)**:
   - End-of-day register closing: compare actual drawer cash against expected system sales.
   - Generate P&L statements and export complete audit data to Excel, CSV, or PDF.
