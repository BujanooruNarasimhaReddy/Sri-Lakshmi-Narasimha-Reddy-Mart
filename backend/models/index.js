const { DataTypes } = require('sequelize');
const { getSequelize } = require('../config/database');

function defineModels() {
  const sequelize = getSequelize();

  // 1. User
  const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.STRING, unique: true, allowNull: false },
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.ENUM(
        'Super Admin',
        'Store Owner',
        'Store Manager',
        'Billing Staff',
        'Cashier',
        'Inventory Manager',
        'Purchase Manager',
        'Accountant',
        'Delivery Staff',
        'Customer Support',
        'Customer'
      ),
      defaultValue: 'Customer',
    },
    fullName: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: true },
    status: { type: DataTypes.ENUM('active', 'inactive', 'suspended'), defaultValue: 'active' },
  }, { timestamps: true });

  // 2. Customer
  const Customer = sequelize.define('Customer', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: true },
    name: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: true },
    address: { type: DataTypes.TEXT, allowNull: true },
    city: { type: DataTypes.STRING, defaultValue: 'Hyderabad' },
    pincode: { type: DataTypes.STRING, defaultValue: '500001' },
    loyaltyPoints: { type: DataTypes.INTEGER, defaultValue: 100 },
    walletBalance: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
    membershipTier: { type: DataTypes.ENUM('Standard', 'Silver', 'Gold', 'Platinum'), defaultValue: 'Standard' },
    creditBalance: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
  }, { timestamps: true });

  // 3. Employee
  const Employee = sequelize.define('Employee', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: true },
    employeeCode: { type: DataTypes.STRING, unique: true, allowNull: false },
    fullName: { type: DataTypes.STRING, allowNull: false },
    designation: {
      type: DataTypes.ENUM(
        'Store Manager',
        'Billing Operator',
        'Cashier',
        'Sales Executive',
        'Stock Manager',
        'Inventory Assistant',
        'Purchase Executive',
        'Accountant',
        'Delivery Executive',
        'Packing Staff',
        'Customer Support',
        'Security Staff',
        'Cleaning Staff'
      ),
      allowNull: false,
    },
    department: { type: DataTypes.STRING, defaultValue: 'Retail Operations' },
    phone: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: true },
    salary: { type: DataTypes.DECIMAL(10, 2), defaultValue: 25000.00 },
    bankAccount: { type: DataTypes.STRING, defaultValue: '••••••••4829' },
    bankIfsc: { type: DataTypes.STRING, defaultValue: 'SBIN0001234' },
    shiftTiming: { type: DataTypes.STRING, defaultValue: 'Morning (07:00 AM - 03:30 PM)' },
    status: { type: DataTypes.ENUM('active', 'on_leave', 'resigned', 'terminated'), defaultValue: 'active' },
    joiningDate: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
  }, { timestamps: true });

  // 4. Category
  const Category = sequelize.define('Category', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    icon: { type: DataTypes.STRING, defaultValue: 'ShoppingBag' },
    image: { type: DataTypes.STRING, allowNull: true },
  }, { timestamps: true });

  // 5. Brand
  const Brand = sequelize.define('Brand', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    logo: { type: DataTypes.STRING, allowNull: true },
  }, { timestamps: true });

  // 6. Product
  const Product = sequelize.define('Product', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    sku: { type: DataTypes.STRING, unique: true, allowNull: false },
    barcode: { type: DataTypes.STRING, unique: true, allowNull: false },
    brandId: { type: DataTypes.INTEGER, allowNull: true },
    categoryId: { type: DataTypes.INTEGER, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    mrp: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    purchasePrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    sellingPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    discountPercent: { type: DataTypes.FLOAT, defaultValue: 0 },
    gstRate: { type: DataTypes.FLOAT, defaultValue: 5 }, // 0, 5, 12, 18
    stock: { type: DataTypes.FLOAT, defaultValue: 50 },
    unit: { type: DataTypes.STRING, defaultValue: '1 kg' },
    expiryDate: { type: DataTypes.DATEONLY, allowNull: true },
    mfgDate: { type: DataTypes.DATEONLY, allowNull: true },
    batchNumber: { type: DataTypes.STRING, defaultValue: 'BATCH-2026-A1' },
    supplierId: { type: DataTypes.INTEGER, allowNull: true },
    status: { type: DataTypes.ENUM('active', 'inactive', 'discontinued'), defaultValue: 'active' },
    isFeatured: { type: DataTypes.BOOLEAN, defaultValue: false },
    isDeal: { type: DataTypes.BOOLEAN, defaultValue: false },
    image: { type: DataTypes.STRING, allowNull: true },
  }, { timestamps: true });

  // 7. ProductVariant
  const ProductVariant = sequelize.define('ProductVariant', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    productId: { type: DataTypes.INTEGER, allowNull: false },
    variantName: { type: DataTypes.STRING, allowNull: false }, // 500g, 1kg, 5kg, etc.
    sku: { type: DataTypes.STRING, allowNull: false },
    barcode: { type: DataTypes.STRING, allowNull: false },
    mrp: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    sellingPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    stock: { type: DataTypes.INTEGER, defaultValue: 25 },
  }, { timestamps: true });

  // 8. Supplier
  const Supplier = sequelize.define('Supplier', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    contactPerson: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: true },
    gstin: { type: DataTypes.STRING, allowNull: false },
    address: { type: DataTypes.TEXT, allowNull: false },
    city: { type: DataTypes.STRING, defaultValue: 'Hyderabad' },
    state: { type: DataTypes.STRING, defaultValue: 'Telangana' },
    paymentTerms: { type: DataTypes.STRING, defaultValue: 'Net 30' },
    balanceDue: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
  }, { timestamps: true });

  // 9. Purchase
  const Purchase = sequelize.define('Purchase', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    poNumber: { type: DataTypes.STRING, unique: true, allowNull: false },
    supplierId: { type: DataTypes.INTEGER, allowNull: false },
    purchaseDate: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
    totalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    gstAmount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
    status: { type: DataTypes.ENUM('DRAFT', 'ORDERED', 'RECEIVED', 'CANCELLED'), defaultValue: 'RECEIVED' },
    paymentStatus: { type: DataTypes.ENUM('PAID', 'PARTIAL', 'PENDING'), defaultValue: 'PAID' },
    notes: { type: DataTypes.TEXT, allowNull: true },
  }, { timestamps: true });

  // 10. PurchaseItem
  const PurchaseItem = sequelize.define('PurchaseItem', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    purchaseId: { type: DataTypes.INTEGER, allowNull: false },
    productId: { type: DataTypes.INTEGER, allowNull: false },
    quantity: { type: DataTypes.FLOAT, allowNull: false },
    unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    gstRate: { type: DataTypes.FLOAT, defaultValue: 5 },
    totalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  }, { timestamps: true });

  // 11. Inventory
  const Inventory = sequelize.define('Inventory', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    productId: { type: DataTypes.INTEGER, allowNull: false },
    warehouseId: { type: DataTypes.INTEGER, defaultValue: 1 },
    batchNumber: { type: DataTypes.STRING, allowNull: false },
    quantity: { type: DataTypes.FLOAT, defaultValue: 0 },
    expiryDate: { type: DataTypes.DATEONLY, allowNull: true },
    alertThreshold: { type: DataTypes.INTEGER, defaultValue: 10 },
    status: { type: DataTypes.ENUM('NORMAL', 'LOW_STOCK', 'OUT_OF_STOCK', 'EXPIRED'), defaultValue: 'NORMAL' },
  }, { timestamps: true });

  // 12. StockMovement
  const StockMovement = sequelize.define('StockMovement', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    productId: { type: DataTypes.INTEGER, allowNull: false },
    movementType: { type: DataTypes.ENUM('IN', 'OUT', 'ADJUSTMENT', 'TRANSFER', 'DAMAGE', 'RETURN'), allowNull: false },
    quantity: { type: DataTypes.FLOAT, allowNull: false },
    reason: { type: DataTypes.STRING, allowNull: false },
    referenceId: { type: DataTypes.STRING, allowNull: true },
    createdBy: { type: DataTypes.STRING, defaultValue: 'System' },
  }, { timestamps: true });

  // 13. Order
  const Order = sequelize.define('Order', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    orderNumber: { type: DataTypes.STRING, unique: true, allowNull: false },
    customerId: { type: DataTypes.INTEGER, allowNull: true },
    orderType: { type: DataTypes.ENUM('ONLINE', 'POS'), defaultValue: 'ONLINE' },
    subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    discount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
    gst: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
    deliveryFee: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
    totalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    paymentMode: { type: DataTypes.ENUM('CASH', 'UPI', 'CARD', 'SPLIT', 'WALLET'), defaultValue: 'UPI' },
    paymentStatus: { type: DataTypes.ENUM('PAID', 'PENDING', 'FAILED', 'REFUNDED'), defaultValue: 'PAID' },
    orderStatus: {
      type: DataTypes.ENUM(
        'NEW',
        'CONFIRMED',
        'PROCESSING',
        'PACKING',
        'READY_FOR_DISPATCH',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
        'CANCELLED',
        'RETURNED'
      ),
      defaultValue: 'CONFIRMED',
    },
    deliveryExecutiveId: { type: DataTypes.INTEGER, allowNull: true },
    deliveryAddress: { type: DataTypes.TEXT, allowNull: true },
    deliverySlot: { type: DataTypes.STRING, defaultValue: 'Morning 7 AM - 10 AM' },
    trackingCode: { type: DataTypes.STRING, allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
  }, { timestamps: true });

  // 14. OrderItem
  const OrderItem = sequelize.define('OrderItem', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    orderId: { type: DataTypes.INTEGER, allowNull: false },
    productId: { type: DataTypes.INTEGER, allowNull: false },
    variantId: { type: DataTypes.INTEGER, allowNull: true },
    productName: { type: DataTypes.STRING, allowNull: false },
    quantity: { type: DataTypes.FLOAT, allowNull: false },
    unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    totalPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    gstRate: { type: DataTypes.FLOAT, defaultValue: 5 },
  }, { timestamps: true });

  // 15. Invoice
  const Invoice = sequelize.define('Invoice', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    invoiceNumber: { type: DataTypes.STRING, unique: true, allowNull: false },
    orderId: { type: DataTypes.INTEGER, allowNull: true },
    customerName: { type: DataTypes.STRING, defaultValue: 'Walk-in Customer' },
    customerPhone: { type: DataTypes.STRING, defaultValue: '9988776655' },
    cashierId: { type: DataTypes.INTEGER, allowNull: true },
    cashierName: { type: DataTypes.STRING, defaultValue: 'K. Rajesh (POS 01)' },
    paymentMode: { type: DataTypes.STRING, defaultValue: 'UPI' },
    subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    discount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
    taxAmount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
    totalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    cashTendered: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
    changeDue: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
    status: { type: DataTypes.ENUM('ACTIVE', 'CANCELLED', 'REFUNDED'), defaultValue: 'ACTIVE' },
    printedCount: { type: DataTypes.INTEGER, defaultValue: 1 },
  }, { timestamps: true });

  // 16. Payment
  const Payment = sequelize.define('Payment', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    referenceType: { type: DataTypes.ENUM('ORDER', 'PURCHASE', 'EXPENSE'), allowNull: false },
    referenceId: { type: DataTypes.STRING, allowNull: false },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    paymentMode: { type: DataTypes.ENUM('CASH', 'UPI', 'CARD', 'SPLIT', 'WALLET'), defaultValue: 'UPI' },
    transactionId: { type: DataTypes.STRING, allowNull: true },
    status: { type: DataTypes.ENUM('SUCCESS', 'PENDING', 'FAILED', 'REFUNDED'), defaultValue: 'SUCCESS' },
  }, { timestamps: true });

  // 17. Delivery
  const Delivery = sequelize.define('Delivery', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    orderId: { type: DataTypes.INTEGER, allowNull: false },
    executiveId: { type: DataTypes.INTEGER, allowNull: true },
    assignedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    deliveredAt: { type: DataTypes.DATE, allowNull: true },
    status: { type: DataTypes.ENUM('ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'FAILED'), defaultValue: 'ASSIGNED' },
    otpCode: { type: DataTypes.STRING, defaultValue: '4829' },
    proofUrl: { type: DataTypes.STRING, allowNull: true },
    deliveryNotes: { type: DataTypes.TEXT, allowNull: true },
  }, { timestamps: true });

  // 18. Attendance
  const Attendance = sequelize.define('Attendance', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    employeeId: { type: DataTypes.INTEGER, allowNull: false },
    date: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
    status: { type: DataTypes.ENUM('PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE'), defaultValue: 'PRESENT' },
    checkIn: { type: DataTypes.TIME, defaultValue: '07:05:00' },
    checkOut: { type: DataTypes.TIME, defaultValue: '15:35:00' },
    notes: { type: DataTypes.STRING, allowNull: true },
  }, { timestamps: true });

  // 19. Expense
  const Expense = sequelize.define('Expense', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    category: {
      type: DataTypes.ENUM('RENT', 'ELECTRICITY', 'SALARY', 'MAINTENANCE', 'TRANSPORT', 'MISC'),
      allowNull: false,
    },
    title: { type: DataTypes.STRING, allowNull: false },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    paymentMode: { type: DataTypes.ENUM('CASH', 'UPI', 'BANK_TRANSFER'), defaultValue: 'BANK_TRANSFER' },
    date: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
    approvedBy: { type: DataTypes.STRING, defaultValue: 'Store Owner' },
    notes: { type: DataTypes.TEXT, allowNull: true },
  }, { timestamps: true });

  // 20. Coupon
  const Coupon = sequelize.define('Coupon', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    code: { type: DataTypes.STRING, unique: true, allowNull: false },
    discountType: { type: DataTypes.ENUM('PERCENT', 'FLAT'), defaultValue: 'PERCENT' },
    discountValue: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    minOrderValue: { type: DataTypes.DECIMAL(10, 2), defaultValue: 499.00 },
    maxDiscount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 250.00 },
    validUntil: { type: DataTypes.DATEONLY, defaultValue: '2026-12-31' },
    usageLimit: { type: DataTypes.INTEGER, defaultValue: 1000 },
    usageCount: { type: DataTypes.INTEGER, defaultValue: 48 },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  }, { timestamps: true });

  // 21. Branch
  const Branch = sequelize.define('Branch', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    branchCode: { type: DataTypes.STRING, unique: true, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    address: { type: DataTypes.TEXT, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    managerName: { type: DataTypes.STRING, allowNull: false },
    status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
  }, { timestamps: true });

  // 22. AuditLog
  const AuditLog = sequelize.define('AuditLog', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: true },
    userName: { type: DataTypes.STRING, defaultValue: 'System' },
    action: { type: DataTypes.STRING, allowNull: false },
    entity: { type: DataTypes.STRING, allowNull: false },
    entityId: { type: DataTypes.STRING, allowNull: true },
    details: { type: DataTypes.TEXT, allowNull: true },
    ipAddress: { type: DataTypes.STRING, defaultValue: '127.0.0.1' },
  }, { timestamps: true });

  // 23. Banner (Offer Banners)
  const Banner = sequelize.define('Banner', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    subtitle: { type: DataTypes.STRING, allowNull: true },
    tag: { type: DataTypes.STRING, defaultValue: 'SPECIAL OFFER' },
    discount: { type: DataTypes.STRING, defaultValue: 'UP TO 40% OFF' },
    link: { type: DataTypes.STRING, defaultValue: '/category/all' },
    imageUrl: { type: DataTypes.TEXT, allowNull: false },
    position: { type: DataTypes.ENUM('hero', 'promo', 'bank', 'category'), defaultValue: 'hero' },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
  }, { timestamps: true });

  // Associations
  Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });
  Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });

  Product.belongsTo(Brand, { foreignKey: 'brandId', as: 'brand' });
  Brand.hasMany(Product, { foreignKey: 'brandId', as: 'products' });

  Product.hasMany(ProductVariant, { foreignKey: 'productId', as: 'variants' });
  ProductVariant.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

  Purchase.belongsTo(Supplier, { foreignKey: 'supplierId', as: 'supplier' });
  Supplier.hasMany(Purchase, { foreignKey: 'supplierId', as: 'purchases' });

  Purchase.hasMany(PurchaseItem, { foreignKey: 'purchaseId', as: 'items' });
  PurchaseItem.belongsTo(Purchase, { foreignKey: 'purchaseId', as: 'purchase' });
  PurchaseItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

  Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
  OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
  OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

  Order.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });
  Customer.hasMany(Order, { foreignKey: 'customerId', as: 'orders' });

  Order.hasOne(Invoice, { foreignKey: 'orderId', as: 'invoice' });
  Invoice.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

  Order.hasOne(Delivery, { foreignKey: 'orderId', as: 'delivery' });
  Delivery.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

  Employee.hasMany(Attendance, { foreignKey: 'employeeId', as: 'attendances' });
  Attendance.belongsTo(Employee, { foreignKey: 'employeeId', as: 'employee' });

  return {
    User,
    Customer,
    Employee,
    Category,
    Brand,
    Product,
    ProductVariant,
    Supplier,
    Purchase,
    PurchaseItem,
    Inventory,
    StockMovement,
    Order,
    OrderItem,
    Invoice,
    Payment,
    Delivery,
    Attendance,
    Expense,
    Coupon,
    Branch,
    AuditLog,
    Banner,
  };
}

module.exports = { defineModels };
