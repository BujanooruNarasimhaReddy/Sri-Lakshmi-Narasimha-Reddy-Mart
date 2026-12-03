const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

module.exports = (models) => {
  const router = express.Router();

  const authController = require('../controllers/authController')(models);
  const productController = require('../controllers/productController')(models);
  const categoryController = require('../controllers/categoryController')(models);
  const orderController = require('../controllers/orderController')(models);
  const posController = require('../controllers/posController')(models);
  const inventoryController = require('../controllers/inventoryController')(models);
  const supplierController = require('../controllers/supplierController')(models);
  const staffController = require('../controllers/staffController')(models);
  const customerController = require('../controllers/customerController')(models);
  const analyticsController = require('../controllers/analyticsController')(models);
  const expenseController = require('../controllers/expenseController')(models);
  const couponController = require('../controllers/couponController')(models);
  const bannerController = require('../controllers/bannerController')(models);
  const uploadController = require('../controllers/uploadController')(models);

  // Health check
  router.get('/health', (req, res) => {
    res.json({
      status: 'UP',
      app: 'SRI LAKSHMI NARASIMHA MART',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    });
  });

  // Authentication
  router.post('/auth/login', authController.login);
  router.post('/auth/demo-login', authController.demoLogin);
  router.post('/auth/register', authController.register);
  router.post('/auth/forgot-password', authController.forgotPassword);
  router.post('/auth/verify-otp', authController.verifyOtp);
  router.post('/auth/reset-password', authController.resetPassword);
  router.get('/auth/me', authenticateToken, authController.getProfile);

  // Products
  router.get('/products', productController.getAllProducts);
  router.get('/products/alerts/low-stock-expiry', productController.getLowStockAndExpiry);
  router.get('/products/barcode/:barcode', productController.getProductByBarcode);
  router.get('/products/:id', productController.getProductById);
  router.post('/products', authenticateToken, authorizeRoles('Store Manager', 'Inventory Manager'), productController.createProduct);
  router.put('/products/:id', authenticateToken, authorizeRoles('Store Manager', 'Inventory Manager'), productController.updateProduct);
  router.delete('/products/:id', authenticateToken, authorizeRoles('Store Manager'), productController.deleteProduct);

  // Categories
  router.get('/categories', categoryController.getAllCategories);
  router.post('/categories', authenticateToken, authorizeRoles('Store Manager'), categoryController.createCategory);

  // Orders
  router.get('/orders', orderController.getAllOrders);
  router.get('/orders/:id', orderController.getOrderById);
  router.post('/orders', orderController.createOrder);
  router.patch('/orders/:id/status', orderController.updateOrderStatus);
  router.patch('/orders/:id/assign', orderController.assignDeliveryExecutive);
  router.post('/orders/:id/verify-otp', orderController.verifyDeliveryOtp);

  // Supermarket POS Billing Module
  router.get('/pos/scan/:barcode', posController.scanBarcode);
  router.post('/pos/sale', posController.createSale);
  router.get('/pos/invoices', posController.getAllInvoices);
  router.get('/pos/invoices/:invoiceNumber', posController.getInvoiceByNumber);
  router.post('/pos/invoices/:invoiceNumber/cancel', posController.cancelInvoice);
  router.get('/pos/daily-closing', posController.getDailyCashReconciliation);

  // Inventory & Stock
  router.get('/inventory/summary', inventoryController.getInventorySummary);
  router.post('/inventory/adjust', inventoryController.adjustStock);
  router.post('/inventory/transfer', inventoryController.transferStock);
  router.get('/inventory/movements', inventoryController.getStockMovements);

  // Suppliers & Purchases
  router.get('/suppliers', supplierController.getAllSuppliers);
  router.post('/suppliers', supplierController.createSupplier);
  router.post('/suppliers/:id/pay', supplierController.recordSupplierPayment);
  router.get('/purchases', supplierController.getAllPurchases);
  router.post('/purchases', supplierController.createPurchaseOrder);

  // Staff & Employees (13 designations)
  router.get('/staff', staffController.getAllEmployees);
  router.post('/staff', staffController.createEmployee);
  router.get('/staff/attendance', staffController.getAttendanceSummary);
  router.post('/staff/attendance', staffController.punchAttendance);

  // Customer Management
  router.get('/customers', customerController.getAllCustomers);
  router.get('/customers/phone/:phone', customerController.getCustomerByPhone);
  router.patch('/customers/:id/wallet', customerController.updateWallet);
  router.patch('/customers/:id/credit', customerController.updateCreditLedger);

  // Analytics & Reports
  router.get('/analytics/dashboard', analyticsController.getDashboardStats);
  router.get('/analytics/reports/:reportType', analyticsController.getReportData);

  // Expenses & Cash Management
  router.get('/expenses', expenseController.getAllExpenses);
  router.post('/expenses', expenseController.createExpense);

  // Offers & Coupons
  router.get('/coupons', couponController.getAllCoupons);
  router.post('/coupons/validate', couponController.validateCoupon);

  // Offer Banners
  router.get('/banners', bannerController.getAllBanners);
  router.post('/banners', bannerController.createBanner);
  router.delete('/banners/:id', bannerController.deleteBanner);

  // Real Image Upload Endpoints (Multer & Base64)
  router.post('/upload/product', uploadController.uploadProductMiddleware, uploadController.handleProductUpload);
  router.post('/upload/banner', uploadController.uploadBannerMiddleware, uploadController.handleBannerUpload);
  router.post('/upload/base64', uploadController.handleBase64Upload);

  // Branches
  router.get('/branches', async (req, res) => {
    try {
      const branches = await models.Branch.findAll();
      res.json({ success: true, branches });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  });

  return router;
};
