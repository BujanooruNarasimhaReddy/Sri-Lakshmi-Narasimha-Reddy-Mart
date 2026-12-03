import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  Heart,
  Search,
  MapPin,
  User,
  Shield,
  Layers,
  Receipt,
  Truck,
  Users,
  LogOut,
  ChevronDown,
  Sparkles,
  Zap,
  BarChart3,
  Package,
  Menu,
  PhoneCall,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getProducts } from '../services/api';

export default function Navbar({ onToggleSidebar }) {
  const { user, role, demoSwitchRole, logoutUser, isAuthenticated } = useAuth();
  const { totalCount, grandTotal } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState('Hyderabad - KPHB Colony (500072)');
  const [showLocationModal, setShowLocationModal] = useState(false);

  const searchRefDesktop = useRef(null);
  const searchRefMobile = useRef(null);
  const roleRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      const clickedInsideDesktop = searchRefDesktop.current && searchRefDesktop.current.contains(e.target);
      const clickedInsideMobile = searchRefMobile.current && searchRefMobile.current.contains(e.target);
      if (!clickedInsideDesktop && !clickedInsideMobile) {
        setShowSearchDropdown(false);
      }
      if (roleRef.current && !roleRef.current.contains(e.target)) {
        setShowRoleMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      const timer = setTimeout(async () => {
        try {
          const res = await getProducts({ search: searchQuery, limit: 6 });
          if (res.data.success) {
            setSearchResults(res.data.products);
            setShowSearchDropdown(true);
          }
        } catch (e) {
          console.error(e);
        }
      }, 250);
      return () => clearTimeout(timer);
    } else {
      setSearchResults([]);
      setShowSearchDropdown(false);
    }
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSearchDropdown(false);
      navigate(`/category/all?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleSelectProduct = (prodId) => {
    setShowSearchDropdown(false);
    setSearchQuery('');
    navigate(`/product/${prodId}`);
  };

  const rolesList = [
    { name: 'Customer', icon: User, desc: 'Online Grocery Shopper' },
    { name: 'Billing Staff', icon: Receipt, desc: 'Supermarket POS Cashier' },
    { name: 'Cashier', icon: Receipt, desc: 'Cash Register Operator' },
    { name: 'Store Manager', icon: Layers, desc: 'Branch Supervisor' },
    { name: 'Inventory Manager', icon: Package, desc: 'Warehouse & Batches' },
    { name: 'Purchase Manager', icon: Layers, desc: 'Supplier Procurement' },
    { name: 'Store Owner', icon: Shield, desc: 'Owner P&L & Analytics' },
    { name: 'Super Admin', icon: BarChart3, desc: 'System Master Controls' },
    { name: 'Delivery Staff', icon: Truck, desc: 'Express Rider Dispatch' },
  ];

  // Render search results dropdown
  const renderSearchDropdown = () => (
    showSearchDropdown && searchResults.length > 0 && (
      <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50 text-gray-900">
        <div className="bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-500 border-b flex items-center justify-between">
          <span>Matching products</span>
          <span className="text-[10px] text-blue-600 font-bold">{searchResults.length} matches</span>
        </div>
        <div className="max-h-72 overflow-y-auto">
          {searchResults.map((prod) => (
            <div
              key={prod.id}
              onClick={() => handleSelectProduct(prod.id)}
              className="flex items-center justify-between p-2.5 hover:bg-blue-50 cursor-pointer border-b last:border-b-0 transition"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0">
                  {prod.category?.name?.slice(0, 2).toUpperCase() || 'GR'}
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-1">{prod.name}</div>
                  <div className="text-[10px] text-gray-500 font-mono">
                    Barcode: {prod.barcode} • SKU: {prod.sku}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs sm:text-sm font-bold text-emerald-700">₹{prod.sellingPrice}</div>
                <div className="text-[10px] text-gray-400 line-through">₹{prod.mrp}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  );

  return (
    <header className="sticky top-0 z-50 bg-[#2874f0] text-white shadow-md w-full">
      {/* 1. Top Utility Strip (Single-line, no messy multi-line wrapping on mobile) */}
      <div className="bg-[#174ea6] text-[11px] sm:text-xs py-1 px-2.5 sm:px-4 font-medium flex items-center justify-between w-full border-b border-blue-500/20">
        {/* Left: Express Delivery Tag */}
        <div className="flex items-center gap-1.5 text-yellow-300 font-bold shrink-0">
          <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current animate-pulse" />
          <span>⚡ 2-Hour Delivery</span>
        </div>

        {/* Center / Right: Location Picker */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={() => setShowLocationModal(true)}
            className="flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-blue-900/80 hover:bg-blue-800 text-white transition text-[10px] sm:text-xs font-semibold border border-blue-400/40 shrink-0"
            title="Click to change delivery pincode or area"
          >
            <MapPin className="w-3 h-3 text-yellow-300 shrink-0" />
            <span className="truncate max-w-[130px] sm:max-w-[210px]">
              Deliver to: <strong className="text-yellow-200 underline underline-offset-2">{selectedLocation.split('(')[0].trim()}</strong>
            </span>
            <ChevronDown className="w-2.5 h-2.5 text-yellow-300 shrink-0" />
          </button>

          {/* Desktop-Only Role Switcher in Top Bar (On mobile it lives inside the Sidebar drawer for 100% clean UI) */}
          <div className="hidden sm:block relative shrink-0" ref={roleRef}>
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-800/90 hover:bg-blue-800 text-[11px] font-semibold text-yellow-200 transition border border-yellow-400/30"
              title="Switch Active Persona"
            >
              <Shield className="w-3 h-3 text-yellow-400 shrink-0" />
              <span>Role: <strong className="text-white">{role}</strong></span>
              <ChevronDown className="w-3 h-3 text-yellow-400 shrink-0" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-1.5 w-64 bg-white text-gray-800 rounded-xl shadow-2xl border border-gray-200 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-3 py-1.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider border-b">
                  Switch Active Role (1-Click Demo)
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {rolesList.map((r) => {
                    const Icon = r.icon;
                    const isActive = role === r.name;
                    return (
                      <button
                        key={r.name}
                        onClick={() => {
                          demoSwitchRole(r.name);
                          setShowRoleMenu(false);
                        }}
                        className={`w-full px-3 py-2 text-left flex items-center gap-2.5 hover:bg-blue-50 transition text-xs ${
                          isActive ? 'bg-blue-100 font-bold text-blue-800' : 'text-gray-700'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? 'text-blue-700' : 'text-gray-400'}`} />
                        <div>
                          <div className="font-semibold">{r.name}</div>
                          <div className="text-[10px] text-gray-500">{r.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Desktop Helpline */}
          <div className="hidden md:flex items-center gap-1 text-yellow-200 text-xs shrink-0">
            <PhoneCall className="w-3 h-3 text-yellow-300" />
            <span>Order:</span>
            <strong>+91 98480 12345</strong>
          </div>
        </div>
      </div>

      {/* 2. Main E-Commerce Navbar */}
      <div className="w-full px-2.5 sm:px-4 py-1.5 sm:py-2">
        {/* Row 1: Brand & Actions on Mobile, Combined with Center Search on Desktop */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Left: Hamburger & Brand Logo (Stacked 2-line title on mobile to NEVER push buttons off screen!) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onToggleSidebar && (
              <button
                onClick={onToggleSidebar}
                title="Toggle Supermarket Menu"
                className="p-1 sm:p-2 rounded-xl bg-blue-700/60 hover:bg-blue-700 text-white transition flex items-center justify-center shrink-0 border border-blue-400/30 active:scale-95"
              >
                <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            <Link to="/" className="flex items-center gap-1.5 sm:gap-2 shrink-0 group">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center text-slate-900 shadow-md group-hover:scale-105 transition-transform shrink-0">
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              </div>

              {/* Mobile View: Compact Stacked Name | Desktop View: Full Single-Line Name */}
              <div className="flex flex-col shrink-0">
                {/* Mobile: 2 lines */}
                <div className="sm:hidden flex flex-col leading-tight">
                  <span className="font-black text-[11px] tracking-tight text-white leading-none">
                    SRI LAKSHMI
                  </span>
                  <span className="font-black text-[11px] tracking-tight text-yellow-300 leading-none mt-0.5">
                    NARASIMHA MART
                  </span>
                </div>
                {/* Desktop: 1 line */}
                <div className="hidden sm:flex flex-col">
                  <span className="font-black text-sm sm:text-base tracking-tight text-white leading-none flex items-center gap-1">
                    SRI LAKSHMI NARASIMHA <span className="text-yellow-300">MART</span>
                  </span>
                  <span className="text-[10px] text-blue-100 italic tracking-wider font-medium">
                    Supermarket & Fresh Groceries
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* Center: Desktop-Only Search Bar (>= md) */}
          <div className="hidden md:flex flex-1 min-w-[220px] max-w-2xl mx-3 relative" ref={searchRefDesktop}>
            <form onSubmit={handleSearchSubmit} className="relative flex items-center w-full">
              <input
                type="text"
                placeholder="Search groceries, rice, edible oils, veggies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchResults.length > 0 && setShowSearchDropdown(true)}
                className="w-full pl-9 pr-20 py-2 sm:py-2.5 rounded-xl bg-white text-gray-900 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 shadow-inner placeholder-gray-500 font-medium"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3" />
              <button
                type="submit"
                className="absolute right-1 px-3 py-1 sm:py-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 text-gray-950 font-black text-xs rounded-lg hover:brightness-105 transition shadow-sm"
              >
                Search
              </button>
            </form>
            {renderSearchDropdown()}
          </div>

          {/* Right: Quick Action Controls (100% Fully Visible on Mobile & Desktop!) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* POS Billing Screen Shortcut (hidden on mobile, in sidebar drawer) */}
            <Link
              to="/pos"
              className="hidden sm:flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 font-extrabold text-xs shadow-sm transition text-white border border-emerald-400/40 shrink-0"
              title="Open Supermarket POS Billing Terminal"
            >
              <Receipt className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
              <span className="hidden min-[900px]:inline">POS</span>
            </Link>

            {/* Admin Management Link */}
            <Link
              to="/admin"
              className="hidden min-[1100px]:flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-800 hover:bg-blue-900 font-bold text-xs shadow-sm transition text-white border border-blue-400/30 shrink-0"
              title="Store Admin, Stock & Financials"
            >
              <Layers className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
              <span>Admin</span>
            </Link>

            {/* Wishlist Button */}
            <Link
              to="/wishlist"
              className="p-1.5 sm:p-2 rounded-lg hover:bg-blue-700/70 transition text-white shrink-0 relative"
              title="My Wishlist"
            >
              <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>

            {/* Shopping Cart Button (Fully visible on all phone screens with zero overflow!) */}
            <Link
              to="/cart"
              className="flex items-center gap-1 p-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-gray-950 font-black text-xs shadow transition transform active:scale-95 shrink-0"
            >
              <div className="relative shrink-0">
                <ShoppingCart className="w-4 h-4 text-gray-950" />
                {totalCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full text-[9px] w-3.5 h-3.5 flex items-center justify-center font-bold shadow">
                    {totalCount}
                  </span>
                )}
              </div>
              <span className="font-black hidden sm:inline-block text-[11px] sm:text-xs">
                {totalCount > 0 ? `₹${grandTotal}` : 'Cart'}
              </span>
            </Link>

            {/* Sign In / User Profile Button (Never cut off!) */}
            {isAuthenticated ? (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={logoutUser}
                  className="p-1 sm:p-1.5 rounded-lg bg-red-500/80 hover:bg-red-600 text-white transition text-xs flex items-center gap-1 shrink-0"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg bg-white text-[#2874f0] font-bold text-[11px] sm:text-xs shadow hover:bg-blue-50 transition shrink-0 whitespace-nowrap"
              >
                Login
              </Link>
            )}
          </div>
        </div>

        {/* Row 2: Dedicated Full-Width Search Bar on Mobile (< md) */}
        <div className="md:hidden mt-1.5 relative" ref={searchRefMobile}>
          <form onSubmit={handleSearchSubmit} className="relative flex items-center w-full">
            <input
              type="text"
              placeholder="Search groceries, rice, oil, veggies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchResults.length > 0 && setShowSearchDropdown(true)}
              className="w-full pl-7 pr-16 py-1.5 rounded-lg bg-white text-gray-900 text-xs focus:outline-none focus:ring-2 focus:ring-yellow-400 shadow-inner placeholder-gray-500 font-medium"
            />
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2" />
            <button
              type="submit"
              className="absolute right-1 px-2.5 py-0.5 bg-gradient-to-r from-amber-500 to-yellow-500 text-gray-950 font-black text-[10px] rounded-md hover:brightness-105 transition shadow-sm"
            >
              Search
            </button>
          </form>
          {renderSearchDropdown()}
        </div>
      </div>

      {/* Delivery Location Selection Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl p-4 sm:p-6 max-w-md w-full text-gray-900 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-extrabold text-sm sm:text-lg flex items-center gap-2 text-gray-900">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                <span>Select Delivery Location</span>
              </h3>
              <button
                onClick={() => setShowLocationModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] sm:text-xs text-gray-500 mb-3">
              Select store zone to check real-time stock and 2-hour express delivery.
            </p>
            <div className="space-y-1.5 sm:space-y-2 mb-3 max-h-56 overflow-y-auto">
              {[
                'Hyderabad - KPHB Colony (500072)',
                'Hyderabad - Dilsukhnagar Metro (500060)',
                'Hyderabad - Banjara Hills (500034)',
                'Hyderabad - Madhapur IT Corridor (500081)',
                'Vijayawada - MG Road Central (520010)',
                'Guntur - Lakshmipuram (522007)',
              ].map((loc) => (
                <button
                  key={loc}
                  onClick={() => {
                    setSelectedLocation(loc);
                    setShowLocationModal(false);
                  }}
                  className={`w-full text-left p-2 sm:p-2.5 rounded-xl border text-xs font-semibold transition ${
                    selectedLocation === loc ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 hover:bg-gray-50 text-gray-800'
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowLocationModal(false)}
              className="w-full py-1.5 bg-gray-100 hover:bg-gray-200 font-bold text-xs rounded-xl text-gray-700 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
