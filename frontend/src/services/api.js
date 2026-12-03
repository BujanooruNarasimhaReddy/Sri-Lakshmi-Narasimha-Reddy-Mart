import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sln_mart_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

// Auth
export const login = (data) => api.post('/auth/login', data);
export const demoLogin = (role) => api.post('/auth/demo-login', { role });
export const register = (data) => api.post('/auth/register', data);
export const forgotPassword = (data) => api.post('/auth/forgot-password', data);
export const verifyOtp = (data) => api.post('/auth/verify-otp', data);
export const resetPassword = (data) => api.post('/auth/reset-password', data);
export const getProfile = () => api.get('/auth/me');

// Products & Categories
export const getProducts = (params) => api.get('/products', { params });
export const getProductById = (id) => api.get(`/products/${id}`);
export const getProductByBarcode = (barcode) => api.get(`/products/barcode/${barcode}`);
export const getAlerts = () => api.get('/products/alerts/low-stock-expiry');
export const createProduct = (data) => api.post('/products', data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
export const getCategories = () => api.get('/categories');

// POS System
export const scanBarcodePos = (barcode) => api.get(`/pos/scan/${barcode}`);
export const createPosSale = (data) => api.post('/pos/sale', data);
export const getInvoices = (params) => api.get('/pos/invoices', { params });
export const getInvoiceByNumber = (invoiceNumber) => api.get(`/pos/invoices/${invoiceNumber}`);
export const cancelInvoice = (invoiceNumber, data) => api.post(`/pos/invoices/${invoiceNumber}/cancel`, data);
export const getDailyCashClosing = () => api.get('/pos/daily-closing');

// Orders
export const createOrder = (data) => api.post('/orders', data);
export const getOrders = (params) => api.get('/orders', { params });
export const getOrderById = (id) => api.get(`/orders/${id}`);
export const updateOrderStatus = (id, status) => api.patch(`/orders/${id}/status`, { status });
export const assignDelivery = (id, executiveId) => api.patch(`/orders/${id}/assign`, { executiveId });
export const verifyDeliveryOtp = (id, otp) => api.post(`/orders/${id}/verify-otp`, { otp });

// Inventory
export const getInventorySummary = () => api.get('/inventory/summary');
export const adjustStock = (data) => api.post('/inventory/adjust', data);
export const transferStock = (data) => api.post('/inventory/transfer', data);
export const getStockMovements = () => api.get('/inventory/movements');

// Suppliers
export const getSuppliers = () => api.get('/suppliers');
export const createSupplier = (data) => api.post('/suppliers', data);
export const paySupplier = (id, data) => api.post(`/suppliers/${id}/pay`, data);
export const getPurchases = () => api.get('/purchases');
export const createPurchase = (data) => api.post('/purchases', data);

// Staff
export const getStaff = () => api.get('/staff');
export const createStaff = (data) => api.post('/staff', data);
export const getAttendance = () => api.get('/staff/attendance');
export const punchAttendance = (data) => api.post('/staff/attendance', data);

// Customers
export const getCustomers = (params) => api.get('/customers', { params });
export const getCustomerByPhone = (phone) => api.get(`/customers/phone/${phone}`);
export const updateCustomerWallet = (id, data) => api.patch(`/customers/${id}/wallet`, data);
export const updateCustomerCredit = (id, data) => api.patch(`/customers/${id}/credit`, data);

// Analytics & Reports
export const getDashboardStats = () => api.get('/analytics/dashboard');
export const getReportData = (reportType) => api.get(`/analytics/reports/${reportType}`);

// Expenses & Coupons
export const getExpenses = () => api.get('/expenses');
export const createExpense = (data) => api.post('/expenses', data);
export const getCoupons = () => api.get('/coupons');
export const validateCoupon = (data) => api.post('/coupons/validate', data);
export const getBranches = () => api.get('/branches');

// Banners & Offers
export const getBanners = (params) => api.get('/banners', { params });
export const createBanner = (data) => api.post('/banners', data);
export const deleteBanner = (id) => api.delete(`/banners/${id}`);

// Image Uploads
export const uploadProductImage = (formData) =>
  api.post('/upload/product', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const uploadBannerImage = (formData) =>
  api.post('/upload/banner', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const uploadBase64Image = (data) =>
  api.post('/upload/base64', data);

