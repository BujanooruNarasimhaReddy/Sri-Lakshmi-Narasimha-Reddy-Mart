import React, { useState, useEffect } from 'react';
import {
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  User,
  Shield,
  FileText,
  X,
  Search,
  Filter,
} from 'lucide-react';
import { getOrders, updateOrderStatus, assignDelivery, verifyDeliveryOtp, getStaff } from '../services/api';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [deliveryStaff, setDeliveryStaff] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // OTP Verification modal
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);
  const [otpInput, setOtpInput] = useState('');

  const orderStatuses = [
    'ALL',
    'NEW',
    'CONFIRMED',
    'PROCESSING',
    'PACKING',
    'READY_FOR_DISPATCH',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
    'RETURNED',
  ];

  const loadData = () => {
    setLoading(true);
    Promise.all([
      getOrders({ status: selectedStatus !== 'ALL' ? selectedStatus : undefined }),
      getStaff(),
    ])
      .then(([ordRes, staffRes]) => {
        if (ordRes.data.success) setOrders(ordRes.data.orders);
        if (staffRes.data.success) {
          const riders = staffRes.data.employees.filter(
            (e) => e.designation === 'Delivery Executive'
          );
          setDeliveryStaff(riders);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [selectedStatus]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await updateOrderStatus(orderId, newStatus);
      if (res.data.success) {
        alert(res.data.message);
        loadData();
      }
    } catch (e) {
      alert('Error updating order status');
    }
  };

  const handleAssignRider = async (orderId, riderId) => {
    try {
      const res = await assignDelivery(orderId, riderId);
      if (res.data.success) {
        alert(res.data.message);
        loadData();
      }
    } catch (e) {
      alert('Error assigning delivery rider');
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    if (!activeOrder || !otpInput) return;

    try {
      const res = await verifyDeliveryOtp(activeOrder.id, otpInput);
      if (res.data.success) {
        alert(res.data.message);
        setShowOtpModal(false);
        setOtpInput('');
        loadData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Incorrect OTP');
    }
  };

  const filteredOrders = orders.filter((o) => {
    const text = `${o.orderNumber} ${o.customer?.name} ${o.deliveryAddress}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-gray-100 py-6 font-sans">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <Truck className="w-6 h-6 text-[#2874f0]" />
              Online Orders & Express Delivery Pipeline
            </h1>
            <p className="text-xs text-gray-500">
              Order fulfillment stages, delivery partner allocation, live tracking codes & doorstep OTP confirmation.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Order #, customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-blue-500 shadow-sm"
            />
          </div>
        </div>

        {/* 9 Stages Filter Strip */}
        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex items-center gap-1.5 overflow-x-auto scrollbar-none text-xs font-semibold">
          {orderStatuses.map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-lg shrink-0 transition ${
                selectedStatus === st
                  ? 'bg-[#2874f0] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        {/* Orders Cards List */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
              <Truck className="w-12 h-12 text-gray-300 mx-auto mb-2" />
              <p className="font-bold text-sm">No orders found in this fulfillment stage.</p>
            </div>
          ) : (
            filteredOrders.map((ord) => {
              const items = ord.items || [];
              const delivery = ord.delivery;

              return (
                <div
                  key={ord.id}
                  className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 space-y-3 hover:border-blue-300 transition"
                >
                  {/* Top Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-sm text-gray-900">
                        {ord.orderNumber}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${
                          ord.orderType === 'POS'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {ord.orderType}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {new Date(ord.createdAt).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Status Selector */}
                      <select
                        value={ord.orderStatus}
                        onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                        className={`text-xs font-bold rounded-lg px-2.5 py-1 border focus:outline-none ${
                          ord.orderStatus === 'DELIVERED'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : ord.orderStatus === 'CANCELLED'
                            ? 'bg-red-50 text-red-800 border-red-300'
                            : 'bg-yellow-50 text-yellow-800 border-yellow-300'
                        }`}
                      >
                        {orderStatuses
                          .filter((x) => x !== 'ALL')
                          .map((st) => (
                            <option key={st} value={st}>
                              {st.replace(/_/g, ' ')}
                            </option>
                          ))}
                      </select>

                      {ord.orderStatus === 'OUT_FOR_DELIVERY' && (
                        <button
                          onClick={() => {
                            setActiveOrder(ord);
                            setShowOtpModal(true);
                          }}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm"
                        >
                          Verify OTP
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Order Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    {/* Customer & Address */}
                    <div className="space-y-1">
                      <span className="font-bold text-gray-500 uppercase text-[10px]">Customer & Destination</span>
                      <div className="font-semibold text-gray-900">{ord.customer?.name || 'Walk-in Shopper'}</div>
                      <div className="text-gray-500 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        <span>{ord.customer?.phone || '9988776655'}</span>
                      </div>
                      <div className="text-gray-500 flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{ord.deliveryAddress || 'Store Counter'}</span>
                      </div>
                    </div>

                    {/* Delivery Partner Allocation */}
                    <div className="space-y-1.5">
                      <span className="font-bold text-gray-500 uppercase text-[10px]">Rider Assignment</span>
                      <div className="text-gray-700">
                        Slot: <strong className="text-gray-900">{ord.deliverySlot}</strong>
                      </div>
                      <div className="text-gray-700">
                        Tracking: <strong className="font-mono text-blue-600">{ord.trackingCode || 'TRK-SLN-0000'}</strong>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <select
                          value={ord.deliveryExecutiveId || ''}
                          onChange={(e) => handleAssignRider(ord.id, e.target.value)}
                          className="bg-gray-50 border border-gray-300 rounded px-2 py-1 text-xs"
                        >
                          <option value="">-- Assign Rider --</option>
                          {deliveryStaff.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.fullName} ({r.phone})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Items & Payment */}
                    <div className="space-y-1 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                      <div className="flex justify-between font-bold">
                        <span>Items ({items.length}):</span>
                        <span>₹{ord.subtotal}</span>
                      </div>
                      <div className="flex justify-between text-gray-500">
                        <span>Delivery Fee:</span>
                        <span>₹{ord.deliveryFee}</span>
                      </div>
                      <div className="flex justify-between text-gray-500">
                        <span>Discount:</span>
                        <span>- ₹{ord.discount}</span>
                      </div>
                      <div className="flex justify-between text-gray-500">
                        <span>GST Tax:</span>
                        <span>+ ₹{ord.gst}</span>
                      </div>
                      <div className="flex justify-between font-extrabold text-sm text-gray-900 border-t pt-1">
                        <span>Grand Total:</span>
                        <span className="text-[#2874f0]">₹{ord.totalAmount}</span>
                      </div>
                      <div className="text-[10px] text-gray-500 text-right">
                        Paid via {ord.paymentMode} ({ord.paymentStatus})
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* OTP Delivery Verification Modal */}
      {showOtpModal && activeOrder && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleVerifyOtpSubmit}
            className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full text-gray-900 space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-extrabold text-base flex items-center gap-1.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Proof of Delivery OTP
              </h3>
              <button onClick={() => setShowOtpModal(false)} type="button" className="text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-500">
              Ask customer for the 4-digit secret delivery OTP code sent via SMS / App. (Demo OTP override: <strong>1234</strong> or <strong>{activeOrder.delivery?.otpCode || '4829'}</strong>)
            </p>

            <div>
              <input
                type="text"
                placeholder="Enter 4-Digit OTP"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                maxLength={4}
                required
                className="w-full border-2 border-emerald-500 rounded-lg p-3 text-center text-2xl font-mono font-bold tracking-widest focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowOtpModal(false)}
                className="flex-1 py-2 bg-gray-200 text-gray-800 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-extrabold"
              >
                Verify & Complete
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
