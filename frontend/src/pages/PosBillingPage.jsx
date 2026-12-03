import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Barcode,
  Search,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CreditCard,
  QrCode,
  Banknote,
  Split,
  Printer,
  RotateCcw,
  User,
  Scale,
  CheckCircle2,
  AlertCircle,
  FileText,
  X,
  History,
  Sparkles,
  Camera,
  ArrowLeft,
} from 'lucide-react';
import {
  scanBarcodePos,
  createPosSale,
  getInvoices,
  getProducts,
  getCustomerByPhone,
  cancelInvoice,
  getDailyCashClosing,
} from '../services/api';
import ThermalReceipt from '../components/ThermalReceipt';
import A4Invoice from '../components/A4Invoice';
import QrCodeRenderer from '../components/QrCodeRenderer';

export default function PosBillingPage() {
  // POS Cart State
  const [cart, setCart] = useState([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [fastProducts, setFastProducts] = useState([]);

  // Customer State
  const [customerPhone, setCustomerPhone] = useState('9988776655');
  const [customerName, setCustomerName] = useState('S. Suresh Kumar');
  const [customerLoyalty, setCustomerLoyalty] = useState(340);
  const [redeemedPoints, setRedeemedPoints] = useState(0);

  // Payment State
  const [paymentMode, setPaymentMode] = useState('UPI'); // CASH, UPI, CARD, SPLIT
  const [cashTendered, setCashTendered] = useState('');
  const [splitCash, setSplitCash] = useState('');
  const [splitUpi, setSplitUpi] = useState('');

  // Modals & Printers
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [showThermalModal, setShowThermalModal] = useState(false);
  const [showA4Modal, setShowA4Modal] = useState(false);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [selectedWeightProduct, setSelectedWeightProduct] = useState(null);
  const [weightKgInput, setWeightKgInput] = useState('1.5');
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [showDailyClosingModal, setShowDailyClosingModal] = useState(false);
  const [dailyClosingData, setDailyClosingData] = useState(null);
  const [notification, setNotification] = useState(null);

  const barcodeInputRef = useRef(null);

  // Load fast moving items for quick grid
  useEffect(() => {
    getProducts({ limit: 12, isFeatured: 'true' })
      .then((res) => {
        if (res.data.success) {
          setFastProducts(res.data.products);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  // Autofocus barcode input
  useEffect(() => {
    barcodeInputRef.current?.focus();
  }, []);

  // Notifications helper
  const showToast = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // Barcode Scan Handler
  const handleBarcodeSubmit = async (e) => {
    e?.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;

    try {
      const res = await scanBarcodePos(code);
      if (res.data.success) {
        const item = res.data.item;
        addItemToCart({
          productId: item.productId,
          variantId: item.variantId,
          name: item.name,
          sku: item.sku,
          barcode: item.barcode,
          unitPrice: item.sellingPrice,
          mrp: item.mrp,
          gstRate: item.gstRate,
          unit: item.unit,
          quantity: 1,
        });
        setBarcodeInput('');
        showToast(`Scanned: ${item.name}`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Barcode not found', 'error');
    }
  };

  // Search Products Handler
  const handleProductSearch = async (query) => {
    setSearchQuery(query);
    if (query.trim().length >= 2) {
      try {
        const res = await getProducts({ search: query, limit: 6 });
        if (res.data.success) {
          setSearchResults(res.data.products);
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      setSearchResults([]);
    }
  };

  // Add Item to Cart
  const addItemToCart = (item) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (it) => it.productId === item.productId && it.variantId === item.variantId
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx].quantity = Math.round((updated[idx].quantity + (item.quantity || 1)) * 100) / 100;
        return updated;
      }
      return [...prev, { ...item, quantity: item.quantity || 1 }];
    });
    setSearchResults([]);
    setSearchQuery('');
  };

  const updateItemQty = (index, delta) => {
    setCart((prev) => {
      const updated = [...prev];
      const newQty = Math.round((updated[index].quantity + delta) * 100) / 100;
      if (newQty <= 0) {
        return updated.filter((_, i) => i !== index);
      }
      updated[index].quantity = newQty;
      return updated;
    });
  };

  const removeItem = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => {
    setCart([]);
    setRedeemedPoints(0);
    setCashTendered('');
  };

  // Weight-based product modal handler
  const openWeightCalculator = (product) => {
    setSelectedWeightProduct(product);
    setWeightKgInput('1.0');
    setShowWeightModal(true);
  };

  const addWeightItem = () => {
    if (!selectedWeightProduct) return;
    const kg = parseFloat(weightKgInput) || 1;
    addItemToCart({
      productId: selectedWeightProduct.id,
      variantId: null,
      name: `${selectedWeightProduct.name} (${kg} kg)`,
      sku: selectedWeightProduct.sku,
      barcode: selectedWeightProduct.barcode,
      unitPrice: Number(selectedWeightProduct.sellingPrice),
      mrp: Number(selectedWeightProduct.mrp),
      gstRate: selectedWeightProduct.gstRate,
      unit: `${kg} kg`,
      quantity: kg,
    });
    setShowWeightModal(false);
    setSelectedWeightProduct(null);
    showToast(`Added ${kg} kg of ${selectedWeightProduct.name}`);
  };

  // Customer phone lookup
  const handleCustomerLookup = async () => {
    if (customerPhone.length >= 10) {
      try {
        const res = await getCustomerByPhone(customerPhone);
        if (res.data.success) {
          setCustomerName(res.data.customer.name);
          setCustomerLoyalty(res.data.customer.loyaltyPoints || 0);
          showToast(`Customer Found: ${res.data.customer.name} (Pts: ${res.data.customer.loyaltyPoints})`);
        }
      } catch (e) {
        showToast('New Customer or not registered.', 'info');
      }
    }
  };

  // Calculations
  const subtotal = cart.reduce((acc, it) => acc + it.unitPrice * it.quantity, 0);
  const gstTotal = cart.reduce((acc, it) => acc + ((it.unitPrice * it.quantity * (it.gstRate || 0)) / 100), 0);
  const loyaltyDiscount = redeemedPoints > 0 ? Math.min(subtotal, redeemedPoints * 0.5) : 0; // 1 point = ₹0.50
  const grandTotal = Math.max(0, Math.round((subtotal - loyaltyDiscount + gstTotal) * 100) / 100);

  const tenderedAmount = parseFloat(cashTendered) || 0;
  const changeDue = Math.max(0, Math.round((tenderedAmount - grandTotal) * 100) / 100);

  // Complete Sale / Checkout
  const handleCompleteSale = async (printFormat = 'thermal') => {
    if (cart.length === 0) {
      showToast('Cart is empty. Please scan or add products.', 'error');
      return;
    }

    if (paymentMode === 'CASH' && tenderedAmount < grandTotal) {
      showToast(`Tendered cash (₹${tenderedAmount}) is less than Total (₹${grandTotal})`, 'error');
      return;
    }

    try {
      const payload = {
        customerName: customerName || 'Walk-in Customer',
        customerPhone: customerPhone || '9988776655',
        cashierName: 'K. Rajesh Kumar (POS 01)',
        items: cart,
        paymentMode,
        cashTendered: paymentMode === 'CASH' ? tenderedAmount : grandTotal,
        discountAmount: loyaltyDiscount,
        customerLoyaltyRedeem: loyaltyDiscount,
      };

      const res = await createPosSale(payload);
      if (res.data.success) {
        showToast(`Sale Completed! Invoice #${res.data.invoice.invoiceNumber}`);
        setActiveReceipt(res.data.receiptSummary);

        if (printFormat === 'thermal') {
          setShowThermalModal(true);
        } else {
          setShowA4Modal(true);
        }

        // Reset cart for next customer
        clearCart();
        barcodeInputRef.current?.focus();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error completing sale', 'error');
    }
  };

  // Open recent invoices
  const loadRecentInvoices = async () => {
    try {
      const res = await getInvoices({ limit: 20 });
      if (res.data.success) {
        setRecentInvoices(res.data.invoices);
        setShowHistoryModal(true);
      }
    } catch (e) {
      showToast('Failed to load invoices', 'error');
    }
  };

  // Cancel Bill
  const handleCancelInvoice = async (invoiceNumber) => {
    if (window.confirm(`Are you sure you want to cancel Invoice #${invoiceNumber} and refund customer?`)) {
      try {
        const res = await cancelInvoice(invoiceNumber, { reason: 'Customer returned at counter' });
        if (res.data.success) {
          showToast(`Invoice #${invoiceNumber} cancelled & stock restored!`);
          loadRecentInvoices();
        }
      } catch (e) {
        showToast('Error cancelling invoice', 'error');
      }
    }
  };

  // Open daily cash drawer closing
  const openDailyClosing = async () => {
    try {
      const res = await getDailyCashClosing();
      if (res.data.success) {
        setDailyClosingData(res.data);
        setShowDailyClosingModal(true);
      }
    } catch (e) {
      showToast('Failed to load cash closing data', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-gray-100 flex flex-col font-sans">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-lg shadow-xl text-sm font-semibold flex items-center gap-2 border animate-in slide-in-from-top-4 ${
            notification.type === 'error'
              ? 'bg-red-600 border-red-400 text-white'
              : notification.type === 'info'
              ? 'bg-blue-600 border-blue-400 text-white'
              : 'bg-emerald-600 border-emerald-400 text-white'
          }`}
        >
          {notification.type === 'error' ? (
            <AlertCircle className="w-5 h-5 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* POS Top Header (Mobile & Desktop Responsive) */}
      <div className="bg-slate-950 border-b border-slate-800 px-3 sm:px-4 py-2 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/"
            title="Return to Online Store"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-gray-300 hover:text-white transition flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-black shrink-0">
            SLN
          </div>
          <div>
            <h1 className="font-extrabold text-xs sm:text-sm md:text-base tracking-wide text-white flex items-center gap-1.5 flex-wrap">
              <span>SRI LAKSHMI NARASIMHA MART</span>
              <span className="text-emerald-400 font-mono text-[10px] sm:text-xs bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-600/40">POS 01</span>
            </h1>
            <p className="text-[10px] sm:text-[11px] text-gray-400">
              Cashier: <strong className="text-gray-200">K. Rajesh Kumar</strong> • Counter: 01
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={openDailyClosing}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-yellow-300 font-bold text-xs rounded-lg border border-slate-700 transition"
          >
            <Banknote className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Cash Closing</span>
          </button>
          <button
            onClick={loadRecentInvoices}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-blue-300 font-bold text-xs rounded-lg border border-slate-700 transition"
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Bill History</span>
          </button>
        </div>
      </div>

      {/* Main Dual-Column POS View (Scrollable on mobile/tablet, side-by-side on desktop) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 overflow-y-auto lg:overflow-hidden min-h-0">
        {/* Left Column: Barcode Scanning, Search & Fast Catalog (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          {/* Barcode & Search Controls Box */}
          <div className="bg-slate-800/90 border border-slate-700 p-3 rounded-xl shadow space-y-2.5">
            {/* Barcode Scanner Input */}
            <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Barcode className="w-5 h-5 text-emerald-400 absolute left-3 top-2.5" />
                <input
                  ref={barcodeInputRef}
                  type="text"
                  placeholder="Scan Barcode / Enter SKU (e.g. 8901030823451) & Press Enter..."
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  className="w-full bg-slate-900 border-2 border-emerald-500/60 focus:border-emerald-400 text-white pl-10 pr-4 py-2 rounded-lg text-sm font-mono focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-lg shadow transition"
              >
                Scan (F2)
              </button>
            </form>

            {/* Manual Product Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search grocery item name (e.g. Basmati, Toor Dal, Sunflower Oil)..."
                value={searchQuery}
                onChange={(e) => handleProductSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-white pl-9 pr-4 py-1.5 rounded-lg text-xs focus:outline-none focus:border-blue-500"
              />

              {/* Search Suggestions */}
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-slate-800 border border-slate-600 rounded-lg shadow-2xl z-30 max-h-60 overflow-y-auto">
                  {searchResults.map((p) => (
                    <div
                      key={p.id}
                      onClick={() =>
                        addItemToCart({
                          productId: p.id,
                          variantId: null,
                          name: p.name,
                          sku: p.sku,
                          barcode: p.barcode,
                          unitPrice: Number(p.sellingPrice),
                          mrp: Number(p.mrp),
                          gstRate: p.gstRate,
                          unit: p.unit,
                          quantity: 1,
                        })
                      }
                      className="flex items-center justify-between p-2.5 hover:bg-slate-700 cursor-pointer border-b border-slate-700 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-white">{p.name}</div>
                        <div className="text-[10px] text-gray-400 font-mono">
                          Barcode: {p.barcode} • Stock: {p.stock}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-emerald-400">₹{p.sellingPrice}</div>
                        <div className="text-[10px] text-gray-500 line-through">₹{p.mrp}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Item Picker Grid (Touch & Click friendly) */}
          <div className="flex-1 bg-slate-800/90 border border-slate-700 rounded-xl p-3 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-700">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                Fast-Selling Touch Items
              </span>
              <span className="text-[11px] text-gray-400">Click to add instantly</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 overflow-y-auto pr-1">
              {fastProducts.map((p) => {
                const isWeight = p.unit.toLowerCase().includes('kg');
                return (
                  <div
                    key={p.id}
                    onClick={() =>
                      isWeight
                        ? openWeightCalculator(p)
                        : addItemToCart({
                            productId: p.id,
                            variantId: null,
                            name: p.name,
                            sku: p.sku,
                            barcode: p.barcode,
                            unitPrice: Number(p.sellingPrice),
                            mrp: Number(p.mrp),
                            gstRate: p.gstRate,
                            unit: p.unit,
                            quantity: 1,
                          })
                    }
                    className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-700/80 border border-slate-700/80 cursor-pointer transition flex flex-col justify-between group active:scale-95"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-slate-800 text-gray-400 font-mono">
                          {p.sku.slice(0, 7)}
                        </span>
                        {isWeight && (
                          <span className="text-[9px] font-bold px-1 rounded bg-amber-500/20 text-amber-300 flex items-center gap-0.5">
                            <Scale className="w-2.5 h-2.5" /> Wt
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {p.image && (
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-8 h-8 rounded object-cover border border-slate-700 shrink-0"
                          />
                        )}
                        <div className="text-xs font-semibold text-gray-200 line-clamp-2 leading-tight group-hover:text-emerald-400">
                          {p.name}
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 pt-1 border-t border-slate-800 flex justify-between items-baseline">
                      <span className="text-xs font-extrabold text-emerald-400">₹{p.sellingPrice}</span>
                      <span className="text-[10px] text-gray-400">{p.unit}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Active Cart, Customer Info & Payment (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {/* Active Bill Cart Table */}
          <div className="flex-1 bg-slate-800/90 border border-slate-700 rounded-xl p-3 flex flex-col justify-between overflow-hidden">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-700">
                <span className="font-bold text-xs uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                  <ShoppingCart className="w-4 h-4 text-emerald-400" />
                  Current Invoice ({cart.length} lines)
                </span>
                <button
                  onClick={clearCart}
                  disabled={cart.length === 0}
                  className="text-[11px] text-red-400 hover:text-red-300 font-semibold disabled:opacity-30"
                >
                  Clear All
                </button>
              </div>

              {/* Items List */}
              <div className="max-h-64 sm:max-h-72 overflow-y-auto space-y-1.5 pr-1">
                {cart.length === 0 ? (
                  <div className="py-12 text-center text-gray-500 text-xs">
                    <Barcode className="w-10 h-10 mx-auto mb-2 opacity-30 animate-pulse" />
                    Scan barcode or click items on left to start billing.
                  </div>
                ) : (
                  cart.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded bg-slate-900 border border-slate-700/60 flex items-center justify-between text-xs"
                    >
                      <div className="flex-1 pr-2">
                        <div className="font-semibold text-gray-200 line-clamp-1">{item.name}</div>
                        <div className="text-[10px] text-gray-400 flex items-center gap-2">
                          <span>₹{item.unitPrice} each</span>
                          <span>•</span>
                          <span>GST {item.gstRate}%</span>
                        </div>
                      </div>

                      {/* Quantity Stepper */}
                      <div className="flex items-center gap-1 bg-slate-800 px-1 py-0.5 rounded border border-slate-700">
                        <button
                          onClick={() => updateItemQty(idx, -1)}
                          className="p-1 hover:text-red-400"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center font-bold text-gray-100">{item.quantity}</span>
                        <button
                          onClick={() => updateItemQty(idx, 1)}
                          className="p-1 hover:text-emerald-400"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Total & Delete */}
                      <div className="text-right pl-3 min-w-[70px]">
                        <div className="font-extrabold text-emerald-400">
                          ₹{(item.unitPrice * item.quantity).toFixed(2)}
                        </div>
                        <button
                          onClick={() => removeItem(idx)}
                          className="text-[10px] text-gray-500 hover:text-red-400"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Customer & Loyalty Bar */}
            <div className="mt-3 pt-3 border-t border-slate-700 space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Customer Phone (e.g. 9988776655)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  onBlur={handleCustomerLookup}
                  className="w-1/2 bg-slate-900 border border-slate-700 text-white px-2.5 py-1 rounded text-xs focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Customer Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-1/2 bg-slate-900 border border-slate-700 text-white px-2.5 py-1 rounded text-xs focus:outline-none"
                />
              </div>

              {customerLoyalty > 0 && (
                <div className="flex items-center justify-between bg-blue-950/60 border border-blue-800/80 p-2 rounded text-xs">
                  <span className="text-blue-300">
                    Points: <strong>{customerLoyalty}</strong> (Worth ₹{customerLoyalty * 0.5})
                  </span>
                  {redeemedPoints > 0 ? (
                    <button
                      onClick={() => setRedeemedPoints(0)}
                      className="text-red-400 font-bold hover:underline text-[11px]"
                    >
                      Remove (₹{loyaltyDiscount})
                    </button>
                  ) : (
                    <button
                      onClick={() => setRedeemedPoints(customerLoyalty)}
                      className="text-yellow-400 font-bold hover:underline text-[11px]"
                    >
                      Redeem Points
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Calculations Box */}
            <div className="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-700 space-y-1 text-xs">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal:</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              {loyaltyDiscount > 0 && (
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>Loyalty Discount:</span>
                  <span>- ₹{loyaltyDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-400">
                <span>GST Tax (CGST+SGST):</span>
                <span>+ ₹{gstTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-slate-800 text-base font-black text-white">
                <span>TOTAL PAYABLE:</span>
                <span className="text-emerald-400 text-xl font-mono">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Modes Selector */}
            <div className="mt-3 space-y-2">
              <div className="grid grid-cols-4 gap-1.5 text-xs font-bold">
                {[
                  { mode: 'UPI', label: 'UPI QR', icon: QrCode },
                  { mode: 'CASH', label: 'Cash', icon: Banknote },
                  { mode: 'CARD', label: 'Card', icon: CreditCard },
                  { mode: 'SPLIT', label: 'Split', icon: Split },
                ].map((m) => {
                  const Icon = m.icon;
                  const isActive = paymentMode === m.mode;
                  return (
                    <button
                      key={m.mode}
                      onClick={() => setPaymentMode(m.mode)}
                      className={`py-2 rounded-lg border flex flex-col items-center justify-center gap-1 transition ${
                        isActive
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-slate-900 border-slate-700 text-gray-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Payment Mode Detail Fields */}
              {paymentMode === 'CASH' && (
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-700 space-y-2">
                  <div className="flex gap-2 items-center">
                    <span className="text-xs text-gray-400 shrink-0">Cash Tendered:</span>
                    <input
                      type="number"
                      placeholder="e.g. 2000"
                      value={cashTendered}
                      onChange={(e) => setCashTendered(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 text-emerald-400 font-bold px-2 py-1 rounded text-sm font-mono focus:outline-none"
                    />
                  </div>
                  {tenderedAmount > 0 && (
                    <div className="flex justify-between text-xs font-bold pt-1 border-t border-slate-800">
                      <span className="text-gray-300">Change Due to Customer:</span>
                      <span className="text-yellow-400 font-mono text-sm">₹{changeDue.toFixed(2)}</span>
                    </div>
                  )}
                  {/* Fast currency buttons */}
                  <div className="flex gap-1.5 pt-1">
                    {[100, 200, 500, 1000, 2000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setCashTendered(amt.toString())}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded text-[11px] font-bold"
                      >
                        ₹{amt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {paymentMode === 'UPI' && grandTotal > 0 && (
                <div className="bg-slate-900 p-2 rounded-lg border border-slate-700 flex items-center justify-between gap-3">
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-yellow-300">Dynamic Customer UPI QR</div>
                    <div className="text-[10px] text-gray-400">
                      Scan with PhonePe, GPay, Paytm or BHIM to pay <strong>₹{grandTotal}</strong>
                    </div>
                  </div>
                  <QrCodeRenderer
                    value={`upi://pay?pa=slnmart@okhdfcbank&pn=SRI+LAKSHMI+NARASIMHA+MART&am=${grandTotal}&cu=INR`}
                    size={80}
                    label=""
                  />
                </div>
              )}

              {paymentMode === 'SPLIT' && (
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-700 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[10px] text-gray-400 block mb-0.5">Cash Portion</label>
                    <input
                      type="number"
                      placeholder="₹ Cash"
                      value={splitCash}
                      onChange={(e) => setSplitCash(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 px-2 py-1 rounded text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 block mb-0.5">UPI / Card Portion</label>
                    <input
                      type="number"
                      placeholder="₹ UPI"
                      value={splitUpi}
                      onChange={(e) => setSplitUpi(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 px-2 py-1 rounded text-white font-mono"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={() => handleCompleteSale('thermal')}
                disabled={cart.length === 0}
                className="py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition active:scale-95 disabled:opacity-30 flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Thermal (F12)</span>
              </button>

              <button
                onClick={() => handleCompleteSale('a4')}
                disabled={cart.length === 0}
                className="py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition active:scale-95 disabled:opacity-30 flex items-center justify-center gap-1.5"
              >
                <FileText className="w-4 h-4" />
                <span>A4 Tax Invoice</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Weight-Based Billing Modal */}
      {showWeightModal && selectedWeightProduct && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-5 max-w-sm w-full text-white space-y-4">
            <h3 className="font-extrabold text-base flex items-center gap-2 text-yellow-400">
              <Scale className="w-5 h-5" />
              Weight Billing: {selectedWeightProduct.name}
            </h3>
            <p className="text-xs text-gray-400">
              Enter measured scale weight in Kilograms (kg). Unit Price: ₹{selectedWeightProduct.sellingPrice} / kg
            </p>

            <div>
              <label className="text-xs text-gray-300 block mb-1">Scale Weight (Kg):</label>
              <input
                type="number"
                step="0.05"
                value={weightKgInput}
                onChange={(e) => setWeightKgInput(e.target.value)}
                autoFocus
                className="w-full bg-slate-900 border-2 border-emerald-500 text-white font-mono text-xl p-2.5 rounded-lg focus:outline-none"
              />
            </div>

            <div className="p-3 bg-slate-900 rounded-lg text-xs space-y-1">
              <div className="flex justify-between">
                <span>Calculated Line Price:</span>
                <span className="font-bold text-emerald-400 text-base">
                  ₹{(Number(selectedWeightProduct.sellingPrice) * (parseFloat(weightKgInput) || 1)).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowWeightModal(false)}
                className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-xs font-bold rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={addWeightItem}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-extrabold rounded-lg"
              >
                Add Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bill History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-5 max-w-2xl w-full text-white space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-center border-b border-slate-700 pb-2">
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <History className="w-5 h-5 text-blue-400" />
                Recent Supermarket Invoices
              </h3>
              <button onClick={() => setShowHistoryModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {recentInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className="p-3 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-2">
                      <span>{inv.invoiceNumber}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded ${
                          inv.status === 'ACTIVE'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-red-500/20 text-red-300'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                    <div className="text-gray-400 mt-0.5">
                      Customer: {inv.customerName} ({inv.customerPhone}) • Cashier: {inv.cashierName}
                    </div>
                    <div className="text-[10px] text-gray-500">
                      Date: {new Date(inv.createdAt).toLocaleString('en-IN')} • Mode: {inv.paymentMode}
                    </div>
                  </div>

                  <div className="text-right space-y-1">
                    <div className="font-extrabold text-sm text-emerald-400">₹{inv.totalAmount}</div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setActiveReceipt({
                            ...inv,
                            items: inv.order?.items || [],
                          });
                          setShowThermalModal(true);
                        }}
                        className="text-[10px] bg-blue-600 hover:bg-blue-500 text-white px-2 py-0.5 rounded font-bold"
                      >
                        Duplicate Print
                      </button>
                      {inv.status === 'ACTIVE' && (
                        <button
                          onClick={() => handleCancelInvoice(inv.invoiceNumber)}
                          className="text-[10px] bg-red-600 hover:bg-red-500 text-white px-2 py-0.5 rounded font-bold"
                        >
                          Cancel / Refund
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Daily Cash Closing Reconciliation Modal */}
      {showDailyClosingModal && dailyClosingData && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-5 max-w-md w-full text-white space-y-4">
            <div className="flex justify-between items-center border-b border-slate-700 pb-2">
              <h3 className="font-extrabold text-base flex items-center gap-2 text-yellow-400">
                <Banknote className="w-5 h-5" />
                Daily Cash Drawer Closing & Reconciliation
              </h3>
              <button onClick={() => setShowDailyClosingModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 bg-slate-900 rounded">
                <span className="text-gray-400">Date:</span>
                <span className="font-bold">{dailyClosingData.date}</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-900 rounded">
                <span className="text-gray-400">Total Bills Processed:</span>
                <span className="font-bold">{dailyClosingData.billCount} sales</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-900 rounded">
                <span className="text-gray-400">Total Gross Turnover:</span>
                <span className="font-bold text-emerald-400">₹{dailyClosingData.totalSales}</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-900 rounded">
                <span className="text-gray-400">UPI Collection:</span>
                <span className="font-bold text-blue-400">₹{dailyClosingData.upiSales}</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-900 rounded">
                <span className="text-gray-400">Card Collection:</span>
                <span className="font-bold text-purple-400">₹{dailyClosingData.cardSales}</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-900 rounded">
                <span className="text-gray-400">Opening Register Float:</span>
                <span className="font-bold text-gray-300">₹{dailyClosingData.openingCashFloat}</span>
              </div>
              <div className="flex justify-between p-2.5 bg-yellow-950/60 border border-yellow-700/80 rounded text-sm font-extrabold text-yellow-300">
                <span>Expected Drawer Cash:</span>
                <span>₹{dailyClosingData.expectedCashInDrawer}</span>
              </div>
            </div>

            <button
              onClick={() => {
                showToast('Cash Drawer closing report reconciled and logged.');
                setShowDailyClosingModal(false);
              }}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 font-extrabold text-xs uppercase tracking-wider rounded-lg text-slate-950"
            >
              Sign & Close Shift Drawer
            </button>
          </div>
        </div>
      )}

      {/* Printable Thermal Receipt Modal */}
      {showThermalModal && activeReceipt && (
        <ThermalReceipt data={activeReceipt} onClose={() => setShowThermalModal(false)} />
      )}

      {/* Printable A4 Tax Invoice Modal */}
      {showA4Modal && activeReceipt && (
        <A4Invoice data={activeReceipt} onClose={() => setShowA4Modal(false)} />
      )}
    </div>
  );
}
