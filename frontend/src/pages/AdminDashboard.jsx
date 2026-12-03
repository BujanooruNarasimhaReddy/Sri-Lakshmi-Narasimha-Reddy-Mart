import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  ShieldCheck,
  Receipt,
  AlertTriangle,
  Clock,
  Truck,
  ArrowUpRight,
  Layers,
  Banknote,
  FileSpreadsheet,
  Image,
  UploadCloud,
  Trash2,
  PlusCircle,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  getDashboardStats,
  getOrders,
  getBanners,
  createBanner,
  deleteBanner,
  uploadBannerImage,
} from '../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  // Banner Creation Form State
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);
  const [newBanner, setNewBanner] = useState({
    title: '',
    subtitle: '',
    tag: 'MEGA SAVINGS OFFER',
    position: 'hero',
    link: '/category/all',
    imageUrl: '',
  });

  const loadData = () => {
    Promise.all([getDashboardStats(), getOrders({ limit: 6 }), getBanners()])
      .then(([statsRes, ordersRes, bannersRes]) => {
        if (statsRes.data.success) {
          setStats(statsRes.data);
        }
        if (ordersRes.data.success) {
          setRecentOrders(ordersRes.data.orders);
        }
        if (bannersRes.data.success) {
          setBanners(bannersRes.data.banners);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBannerFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setBannerUploading(true);
    try {
      const res = await uploadBannerImage(formData);
      if (res.data.success) {
        setNewBanner((prev) => ({ ...prev, imageUrl: res.data.imageUrl }));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload banner image');
    } finally {
      setBannerUploading(false);
    }
  };

  const handleCreateBanner = async (e) => {
    e.preventDefault();
    if (!newBanner.title || !newBanner.imageUrl) {
      alert('Please provide banner title and image');
      return;
    }

    try {
      const res = await createBanner(newBanner);
      if (res.data.success) {
        alert('Offer banner published successfully!');
        setShowBannerModal(false);
        setNewBanner({
          title: '',
          subtitle: '',
          tag: 'MEGA SAVINGS OFFER',
          position: 'hero',
          link: '/category/all',
          imageUrl: '',
        });
        getBanners().then((r) => r.data.success && setBanners(r.data.banners));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving banner');
    }
  };

  const handleDeleteBanner = async (id) => {
    if (!window.confirm('Are you sure you want to remove this banner?')) return;
    try {
      const res = await deleteBanner(id);
      if (res.data.success) {
        setBanners((prev) => prev.filter((b) => b.id !== id));
      }
    } catch (err) {
      alert('Failed to delete banner');
    }
  };

  if (loading || !stats) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center font-sans text-gray-500 text-sm">
        Loading supermarket management analytics...
      </div>
    );
  }

  const s = stats.stats;
  const paymentData = [
    { name: 'UPI', value: stats.paymentBreakdown?.UPI || 4200, color: '#2874f0' },
    { name: 'Cash', value: stats.paymentBreakdown?.CASH || 2800, color: '#16a34a' },
    { name: 'Card', value: stats.paymentBreakdown?.CARD || 1500, color: '#f59e0b' },
    { name: 'Split', value: stats.paymentBreakdown?.SPLIT || 600, color: '#9333ea' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 py-6 font-sans">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        {/* Top Header & Fast Management Links */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <Layers className="w-6 h-6 text-[#2874f0]" />
              Super Admin & Store Owner Command Center
            </h1>
            <p className="text-xs text-gray-500">
              Real-time operational telemetry, POS billing counters, inventory stock, staff & financial overview.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowBannerModal(true)}
              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow transition flex items-center gap-1.5"
            >
              <Image className="w-4 h-4" />
              <span>+ Add Offer Banner</span>
            </button>
            <Link
              to="/pos"
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow transition flex items-center gap-1.5"
            >
              <Receipt className="w-4 h-4" />
              <span>Launch POS Counter</span>
            </Link>
            <Link
              to="/admin/financials"
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow transition flex items-center gap-1.5"
            >
              <Banknote className="w-4 h-4" />
              <span>P&L / Cash Closing</span>
            </Link>
          </div>
        </div>

        {/* Operational Modules Navigation Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {[
            { name: 'Inventory & Stock', link: '/admin/inventory', icon: Package, badge: `${s.lowStockCount} alerts` },
            { name: 'Suppliers & PO', link: '/admin/suppliers', icon: ShieldCheck, badge: `${s.totalSuppliers} vendors` },
            { name: 'Staff Management', link: '/admin/staff', icon: Users, badge: `${s.totalStaff} staff` },
            { name: 'Customers & CRM', link: '/admin/customers', icon: Users, badge: `${s.totalCustomers} shoppers` },
            { name: 'Online Deliveries', link: '/admin/orders', icon: Truck, badge: `${s.pendingOrders} pending` },
            { name: 'Financials & GST', link: '/admin/financials', icon: FileSpreadsheet, badge: 'P&L Reports' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.link}
                className="p-3 bg-white rounded-xl border border-gray-200/80 hover:border-blue-500 shadow-sm transition hover:shadow-md flex flex-col justify-between"
              >
                <div className="flex justify-between items-start">
                  <Icon className="w-5 h-5 text-[#2874f0]" />
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">
                    {item.badge}
                  </span>
                </div>
                <div className="mt-2 text-xs font-extrabold text-gray-800 line-clamp-1">{item.name}</div>
              </Link>
            );
          })}
        </div>

        {/* Key Metrics Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-1">
            <div className="flex justify-between text-xs text-gray-500 font-semibold">
              <span>Today's Sales</span>
              <span className="text-emerald-600 font-bold flex items-center">
                <TrendingUp className="w-3.5 h-3.5" /> +14%
              </span>
            </div>
            <div className="text-2xl font-black text-gray-900 font-mono">
              ₹{s.todaySales.toLocaleString('en-IN')}
            </div>
            <p className="text-[10px] text-gray-400">Total in-store POS + online grocery turnover</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-1">
            <div className="flex justify-between text-xs text-gray-500 font-semibold">
              <span>Gross Profit (COGS ~72%)</span>
              <span className="text-emerald-600 font-bold">Healthy</span>
            </div>
            <div className="text-2xl font-black text-emerald-600 font-mono">
              ₹{s.grossProfit.toLocaleString('en-IN')}
            </div>
            <p className="text-[10px] text-gray-400">Revenue minus cost of goods sold</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-1">
            <div className="flex justify-between text-xs text-gray-500 font-semibold">
              <span>Stock Valuation</span>
              <span className="text-blue-600 font-bold">{s.totalStockUnits} units</span>
            </div>
            <div className="text-2xl font-black text-[#2874f0] font-mono">
              ₹{s.inventoryValuation.toLocaleString('en-IN')}
            </div>
            <p className="text-[10px] text-gray-400">Asset value across warehouses and shelves</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-1">
            <div className="flex justify-between text-xs text-gray-500 font-semibold">
              <span>Orders Fulfilled</span>
              <span className="text-emerald-600 font-bold">{s.deliveredOrders} done</span>
            </div>
            <div className="text-2xl font-black text-gray-900 font-mono">
              {s.totalOrders}
            </div>
            <p className="text-[10px] text-gray-400">{s.posOrders} In-store POS • {s.onlineOrders} E-Commerce</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 7-Day Revenue Trend (8 cols) */}
          <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100">
              <div>
                <h3 className="font-extrabold text-sm text-gray-900">7-Day Sales & Volume Trend</h3>
                <p className="text-xs text-gray-400">Daily store turnover in INR</p>
              </div>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                Peak: Saturday / Sunday
              </span>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.last7Days}>
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2874f0" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#2874f0" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Daily Sales']}
                  />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="#2874f0"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#salesGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Payment Method Distribution (4 cols) */}
          <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-extrabold text-sm text-gray-900">Payment Modes Split</h3>
              <p className="text-xs text-gray-400 mb-2">UPI, Cash, Debit/Credit & Split</p>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={4}
                    >
                      {paymentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => `₹${val}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs border-t pt-3">
              {paymentData.map((p) => (
                <div key={p.name} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="text-gray-600">{p.name}:</span>
                  <span className="font-bold text-gray-900">₹{p.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Orders & POS Billing Feed */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div>
              <h3 className="font-extrabold text-sm text-gray-900">Recent Transactions & Invoices</h3>
              <p className="text-xs text-gray-400">Live sales recorded across checkout counters and website</p>
            </div>
            <Link to="/admin/orders" className="text-xs font-bold text-[#2874f0] hover:underline flex items-center gap-1">
              <span>View All Orders</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Order Number</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Payment</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-blue-50/50 transition">
                    <td className="py-2.5 px-3 font-mono font-bold text-gray-900">
                      {ord.orderNumber}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          ord.orderType === 'POS' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {ord.orderType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-gray-800">
                      {ord.customer?.name || 'Walk-in Shopper'}
                    </td>
                    <td className="py-2.5 px-3 text-gray-600 font-medium">
                      {ord.paymentMode} ({ord.paymentStatus})
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                          ord.orderStatus === 'DELIVERED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : ord.orderStatus === 'CANCELLED'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-yellow-50 text-yellow-700'
                        }`}
                      >
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-black text-gray-900 font-mono">
                      ₹{ord.totalAmount}
                    </td>
                    <td className="py-2.5 px-3 text-right text-gray-400">
                      {new Date(ord.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Offer Banners & Marketing Control Section */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-100 gap-2">
            <div>
              <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Active Store Offer Banners & Promotional Campaigns</span>
              </h3>
              <p className="text-xs text-gray-400">
                Manage hero carousels, category promotions, and seasonal discount banners displayed on the homepage
              </p>
            </div>
            <button
              onClick={() => setShowBannerModal(true)}
              className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto shadow-sm"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Create New Offer Banner</span>
            </button>
          </div>

          {banners.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-500">
              No custom banners added. Default supermarket promotional slides are actively showing on the store.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {banners.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between bg-white group hover:shadow-md transition"
                >
                  <div className="relative h-32 bg-gray-900 overflow-hidden">
                    <img
                      src={b.imageUrl}
                      alt={b.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                    <span className="absolute top-2 left-2 bg-yellow-400 text-gray-950 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                      {b.tag || 'OFFER'}
                    </span>
                    <span className="absolute top-2 right-2 bg-black/60 text-white text-[10px] font-mono px-2 py-0.5 rounded uppercase backdrop-blur-sm">
                      {b.position.toUpperCase()}
                    </span>
                    <div className="absolute bottom-2 left-3 right-3 text-white">
                      <div className="font-extrabold text-xs line-clamp-1">{b.title}</div>
                      <div className="text-[10px] text-gray-200 line-clamp-1">{b.subtitle}</div>
                    </div>
                  </div>

                  <div className="p-3 flex items-center justify-between text-xs border-t bg-gray-50/50">
                    <span className="text-[11px] text-gray-500 font-mono truncate max-w-[180px]">
                      {b.link || '/category/all'}
                    </span>
                    <button
                      onClick={() => handleDeleteBanner(b.id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition"
                      title="Delete Banner"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create / Upload Offer Banner Modal */}
      {showBannerModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-lg w-full space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b">
              <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <span>Upload & Publish Store Offer Banner</span>
              </h3>
              <button
                onClick={() => setShowBannerModal(false)}
                className="text-gray-400 hover:text-gray-600 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateBanner} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Banner Headline / Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SUPER BUMPER GROCERY SALE"
                  value={newBanner.title}
                  onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Subtitle / Offer Description</label>
                <input
                  type="text"
                  placeholder="e.g. Flat 40% Off on Basmati Rice, Sona Masoori & Pulses"
                  value={newBanner.subtitle}
                  onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Promo Badge / Tag</label>
                  <input
                    type="text"
                    placeholder="e.g. MEGA SAVINGS FESTIVAL"
                    value={newBanner.tag}
                    onChange={(e) => setNewBanner({ ...newBanner, tag: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Banner Position</label>
                  <select
                    value={newBanner.position}
                    onChange={(e) => setNewBanner({ ...newBanner, position: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-600 bg-white"
                  >
                    <option value="hero">Top Hero Carousel</option>
                    <option value="promo">Mid-Page Promo Card</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Target Link (Click Destination)</label>
                <input
                  type="text"
                  placeholder="/category/rice-grains or /category/vegetables"
                  value={newBanner.link}
                  onChange={(e) => setNewBanner({ ...newBanner, link: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-600"
                />
              </div>

              {/* Image Upload or Direct URL */}
              <div>
                <label className="font-bold text-gray-700 block mb-1">Upload Real Banner Photo *</label>
                <div className="flex gap-2 items-center">
                  <label className="cursor-pointer px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-bold flex items-center gap-1.5 border">
                    <UploadCloud className="w-4 h-4 text-purple-600" />
                    <span>{bannerUploading ? 'Uploading...' : 'Choose File'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerFileUpload}
                      className="hidden"
                      disabled={bannerUploading}
                    />
                  </label>
                  <span className="text-gray-400 text-[11px]">or paste URL:</span>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={newBanner.imageUrl}
                    onChange={(e) => setNewBanner({ ...newBanner, imageUrl: e.target.value })}
                    className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-600 text-xs"
                  />
                </div>

                {newBanner.imageUrl && (
                  <div className="mt-2.5 rounded-xl overflow-hidden border border-gray-200 h-28 relative bg-gray-900">
                    <img
                      src={newBanner.imageUrl}
                      alt="Banner Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3 flex flex-col justify-end">
                      <span className="text-[10px] text-yellow-300 font-bold uppercase">{newBanner.tag}</span>
                      <span className="text-xs text-white font-black">{newBanner.title || 'Banner Title Preview'}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowBannerModal(false)}
                  className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bannerUploading || !newBanner.imageUrl}
                  className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold rounded-xl shadow"
                >
                  Publish Offer Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
