import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  Plus,
  Minus,
  Tag,
  ShieldCheck,
  Truck,
  CheckCircle2,
  MapPin,
  Clock,
  ArrowRight,
  Receipt,
  FileText,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../services/api';
import ThermalReceipt from '../components/ThermalReceipt';
import A4Invoice from '../components/A4Invoice';

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    taxTotal,
    itemSavings,
    deliveryFee,
    grandTotal,
    appliedCoupon,
    couponDiscount,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const { user, customer } = useAuth();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Checkout inputs
  const [deliveryAddress, setDeliveryAddress] = useState(
    customer?.address || 'Plot 42, Sri Lakshmi Nilayam, Road No. 12, Banjara Hills, Hyderabad - 500034'
  );
  const [deliverySlot, setDeliverySlot] = useState('Morning (07:00 AM - 10:00 AM)');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Completed Order Modal
  const [completedOrder, setCompletedOrder] = useState(null);
  const [showThermal, setShowThermal] = useState(false);
  const [showA4, setShowA4] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (!couponInput.trim()) return;

    const res = await applyCoupon(couponInput.trim());
    if (res.success) {
      setCouponSuccess(res.message);
      setCouponInput('');
    } else {
      setCouponError(res.message);
    }
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) return;
    setIsPlacingOrder(true);

    try {
      const payload = {
        customerId: customer?.id || null,
        customerName: customer?.name || user?.fullName || 'Valued Customer',
        customerPhone: customer?.phone || user?.phone || '9988776655',
        orderType: 'ONLINE',
        items: items.map((it) => ({
          productId: it.productId,
          variantId: it.variantId,
          variantName: it.variantName,
          quantity: it.quantity,
          sellingPrice: it.sellingPrice,
        })),
        deliveryAddress,
        deliverySlot,
        paymentMode,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
      };

      const res = await createOrder(payload);
      if (res.data.success) {
        setCompletedOrder({
          order: res.data.order,
          invoice: res.data.invoice,
        });
        clearCart();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to place order');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (items.length === 0 && !completedOrder) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 font-sans text-center">
        <div className="w-20 h-20 rounded-full bg-blue-50 text-[#2874f0] flex items-center justify-center mb-4">
          <Truck className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Your Grocery Basket is Empty</h2>
        <p className="text-xs text-gray-500 max-w-sm mb-6">
          Explore our fresh supermarket catalog for pure grains, farm vegetables, desi ghee, and daily essentials!
        </p>
        <Link
          to="/category/all"
          className="px-6 py-2.5 bg-[#2874f0] hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow transition"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-6 font-sans">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-2xl font-black text-gray-900 mb-6 tracking-tight">
          Shopping Cart & Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Cart Items & Delivery Preferences (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Items Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-100 mb-3">
                <span className="font-bold text-sm text-gray-900">
                  Cart Items ({items.length})
                </span>
                <button
                  onClick={clearCart}
                  className="text-xs text-red-500 hover:text-red-700 font-semibold"
                >
                  Clear Cart
                </button>
              </div>

              <div className="divide-y divide-gray-100">
                {items.map((it) => (
                  <div key={`${it.productId}-${it.variantId}`} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 text-sm">{it.name}</h4>
                      <p className="text-gray-500 text-[11px]">
                        Unit: {it.variantName} • SKU: {it.sku}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-extrabold text-gray-900 text-sm">₹{it.sellingPrice}</span>
                        {it.mrp > it.sellingPrice && (
                          <span className="text-[11px] text-gray-400 line-through">₹{it.mrp}</span>
                        )}
                        <span className="text-[10px] font-bold text-emerald-600">
                          GST {it.gstRate}%
                        </span>
                      </div>
                    </div>

                    {/* Stepper */}
                    <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-gray-50">
                      <button
                        onClick={() => updateQuantity(it.productId, it.variantId, it.quantity - 1)}
                        className="px-2 py-1 hover:bg-gray-200 text-gray-700 font-bold"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 py-1 font-bold text-gray-900 min-w-[20px] text-center">
                        {it.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(it.productId, it.variantId, it.quantity + 1)}
                        className="px-2 py-1 hover:bg-gray-200 text-gray-700 font-bold"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Subtotal & Delete */}
                    <div className="text-right shrink-0 min-w-[70px]">
                      <div className="font-extrabold text-sm text-gray-900">
                        ₹{(it.sellingPrice * it.quantity).toFixed(2)}
                      </div>
                      <button
                        onClick={() => removeFromCart(it.productId, it.variantId)}
                        className="text-[10px] text-red-500 hover:text-red-700 font-semibold mt-0.5"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Address & Slot */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 space-y-4">
              <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#2874f0]" />
                Delivery Address & Instructions
              </h3>
              <textarea
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                rows="2"
                placeholder="Enter complete house address, street, landmark, city and pincode..."
                className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-blue-500"
              />

              <div>
                <h4 className="font-bold text-xs text-gray-700 mb-2 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  Select Delivery Time Slot
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  {[
                    'Morning (07:00 AM - 10:00 AM)',
                    'Afternoon (12:00 PM - 03:00 PM)',
                    'Evening (05:00 PM - 09:00 PM)',
                  ].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setDeliverySlot(slot)}
                      className={`p-2.5 rounded-lg border text-left font-medium transition ${
                        deliverySlot === slot
                          ? 'border-[#2874f0] bg-blue-50 text-[#2874f0] font-bold'
                          : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary, Coupon & Payment (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Coupon Code Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <h3 className="font-bold text-xs uppercase tracking-wider text-gray-600 mb-2 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-yellow-500" />
                Apply Supermarket Coupon
              </h3>

              {appliedCoupon ? (
                <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-extrabold text-emerald-800 tracking-wider font-mono">
                      {appliedCoupon.code}
                    </span>
                    <span className="text-[11px] text-emerald-600 block">
                      Saved ₹{couponDiscount} with this coupon!
                    </span>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs font-bold text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter Coupon (e.g. WELCOME10, FRESH50)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="flex-1 bg-gray-50 border border-gray-300 rounded-lg px-3 py-1.5 text-xs font-mono uppercase focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-[#2874f0] hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-sm"
                  >
                    Apply
                  </button>
                </form>
              )}

              {couponSuccess && <p className="text-emerald-600 text-xs mt-1.5 font-medium">{couponSuccess}</p>}
              {couponError && <p className="text-red-500 text-xs mt-1.5 font-medium">{couponError}</p>}
            </div>

            {/* Payment Method Selector */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 space-y-2">
              <h3 className="font-bold text-xs uppercase tracking-wider text-gray-600 mb-2">
                Payment Option
              </h3>
              <div className="space-y-1.5 text-xs">
                {[
                  { mode: 'UPI', label: 'Instant UPI (GooglePay / PhonePe / Paytm / BHIM QR)' },
                  { mode: 'CARD', label: 'Debit / Credit Card (Visa, RuPay, Mastercard)' },
                  { mode: 'CASH', label: 'Cash on Delivery (Pay at Doorstep)' },
                ].map((p) => (
                  <label
                    key={p.mode}
                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition ${
                      paymentMode === p.mode
                        ? 'border-[#2874f0] bg-blue-50 text-blue-900 font-semibold'
                        : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMode"
                      checked={paymentMode === p.mode}
                      onChange={() => setPaymentMode(p.mode)}
                      className="text-blue-600"
                    />
                    <span>{p.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Summary Breakdown */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 space-y-2.5 text-xs">
              <h3 className="font-bold text-xs uppercase tracking-wider text-gray-600 pb-2 border-b">
                Price Details
              </h3>

              <div className="flex justify-between text-gray-600">
                <span>Subtotal (Items):</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>

              {itemSavings > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Product Savings:</span>
                  <span>- ₹{itemSavings.toFixed(2)}</span>
                </div>
              )}

              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Coupon Discount:</span>
                  <span>- ₹{couponDiscount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-gray-600">
                <span>GST Tax (Estimated):</span>
                <span>+ ₹{taxTotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Express 2-Hour Delivery:</span>
                <span>
                  {deliveryFee === 0 ? (
                    <strong className="text-emerald-600">FREE</strong>
                  ) : (
                    `₹${deliveryFee.toFixed(2)}`
                  )}
                </span>
              </div>

              <div className="flex justify-between items-baseline pt-3 border-t border-gray-200 text-sm font-black text-gray-900">
                <span>Total Amount:</span>
                <span className="text-lg font-extrabold text-[#2874f0]">
                  ₹{grandTotal.toFixed(2)}
                </span>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={isPlacingOrder}
                className="w-full mt-4 py-3 bg-[#fb641b] hover:bg-[#e85813] text-white font-extrabold text-sm uppercase tracking-wider rounded-xl shadow-lg transition active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <span>{isPlacingOrder ? 'Processing...' : 'Place Grocery Order'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Order Completed Modal */}
      {completedOrder && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full text-center space-y-4 text-gray-900 animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <h3 className="text-xl font-extrabold text-gray-900">
              Order Placed Successfully!
            </h3>
            <p className="text-xs text-gray-500">
              Thank you for ordering with <strong>Sri Lakshmi Narasimha Mart</strong>. Your grocery basket has been confirmed and forwarded for packing.
            </p>

            <div className="p-3 bg-gray-50 rounded-xl text-xs space-y-1 text-left border">
              <div className="flex justify-between">
                <span className="text-gray-500">Order ID:</span>
                <span className="font-bold">{completedOrder.order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Invoice Number:</span>
                <span className="font-bold">{completedOrder.invoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Paid:</span>
                <span className="font-extrabold text-emerald-700">₹{completedOrder.order.totalAmount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tracking Code:</span>
                <span className="font-mono text-blue-600">{completedOrder.order.trackingCode}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => setShowThermal(true)}
                className="py-2.5 bg-[#2874f0] text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-1.5"
              >
                <Receipt className="w-4 h-4" />
                <span>Thermal Slip</span>
              </button>
              <button
                onClick={() => setShowA4(true)}
                className="py-2.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition flex items-center justify-center gap-1.5"
              >
                <FileText className="w-4 h-4" />
                <span>A4 Tax Invoice</span>
              </button>
            </div>

            <button
              onClick={() => {
                setCompletedOrder(null);
                navigate('/');
              }}
              className="w-full py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-bold rounded-lg transition"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}

      {showThermal && completedOrder && (
        <ThermalReceipt
          data={{
            ...completedOrder.invoice,
            items: completedOrder.order?.items || [],
          }}
          onClose={() => setShowThermal(false)}
        />
      )}

      {showA4 && completedOrder && (
        <A4Invoice
          data={{
            ...completedOrder.invoice,
            items: completedOrder.order?.items || [],
          }}
          onClose={() => setShowA4(false)}
        />
      )}
    </div>
  );
}
