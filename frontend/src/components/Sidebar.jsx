import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  ShoppingBag,
  Flame,
  ShoppingCart,
  Heart,
  Receipt,
  Layers,
  Package,
  Truck,
  Users,
  ShieldCheck,
  CreditCard,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Wheat,
  CircleDot,
  Droplets,
  Carrot,
  Apple,
  Milk,
  Coffee,
  Sparkles,
  HeartHandshake,
  Baby,
  FlameKindling,
  Store,
  Clock,
  MapPin,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({
  isCollapsed,
  setIsCollapsed,
  isMobileOpen,
  setIsMobileOpen,
}) {
  const location = useLocation();
  const { totalCount, wishlist } = useCart();
  const { role, demoSwitchRole } = useAuth();

  const storeNavItems = [
    { name: 'Store Home', path: '/', icon: Home },
    { name: 'All Groceries', path: '/category/all', icon: ShoppingBag },
    { name: "Today's Deals", path: '/category/all?filter=deals', icon: Flame, badge: 'HOT', badgeColor: 'bg-red-500' },
    { name: 'Shopping Cart', path: '/cart', icon: ShoppingCart, badge: totalCount > 0 ? totalCount : null, badgeColor: 'bg-[#2874f0]' },
    { name: 'My Wishlist', path: '/wishlist', icon: Heart, badge: wishlist?.length > 0 ? wishlist.length : null, badgeColor: 'bg-rose-500' },
  ];

  const categoryItems = [
    { name: 'Rice & Grains', path: '/category/rice-grains', icon: Wheat },
    { name: 'Dals & Pulses', path: '/category/dals-pulses', icon: CircleDot },
    { name: 'Cooking Oils & Ghee', path: '/category/cooking-oils-ghee', icon: Droplets },
    { name: 'Fresh Vegetables', path: '/category/vegetables', icon: Carrot },
    { name: 'Fresh Fruits', path: '/category/fruits', icon: Apple },
    { name: 'Dairy Products', path: '/category/dairy-products', icon: Milk },
    { name: 'Masala & Spices', path: '/category/masala-spices', icon: Flame },
    { name: 'Snacks & Beverages', path: '/category/snacks-beverages', icon: Coffee },
    { name: 'Household Products', path: '/category/household-products', icon: Sparkles },
    { name: 'Personal Care', path: '/category/personal-care', icon: HeartHandshake },
    { name: 'Baby Care', path: '/category/baby-products', icon: Baby },
    { name: 'Pooja & Dry Fruits', path: '/category/other-categories', icon: FlameKindling },
  ];

  const managementItems = [
    { name: 'POS Billing Counter', path: '/pos', icon: Receipt, highlight: true },
    { name: 'Admin Dashboard', path: '/admin', icon: Layers },
    { name: 'Inventory & Stock', path: '/admin/inventory', icon: Package },
    { name: 'Online Orders', path: '/admin/orders', icon: Truck },
    { name: 'Staff & Attendance', path: '/admin/staff', icon: Users },
    { name: 'Suppliers & PO', path: '/admin/suppliers', icon: ShieldCheck },
    { name: 'Customer Khata', path: '/admin/customers', icon: CreditCard },
    { name: 'Store Financials', path: '/admin/financials', icon: BarChart3 },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between select-none">
      {/* Top Header / Store Persona */}
      <div className="p-3 border-b border-gray-200 bg-gray-50 flex items-center justify-between shrink-0">
        {!isCollapsed ? (
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-[#2874f0] text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
              SLN
            </div>
            <div className="truncate">
              <div className="font-extrabold text-xs text-gray-900 truncate">
                Sri Lakshmi Narasimha
              </div>
              <div className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                <span>Store Counters Active</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full flex justify-center">
            <div className="w-8 h-8 rounded-lg bg-[#2874f0] text-white flex items-center justify-center font-black text-xs shadow-sm">
              SLN
            </div>
          </div>
        )}

        {/* Mobile close button */}
        <button
          onClick={() => setIsMobileOpen(false)}
          className="md:hidden p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role Persona Switcher (Convenient for 1-click mobile role testing!) */}
      {!isCollapsed && (
        <div className="px-3 py-1.5 bg-blue-50/80 border-b border-blue-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-blue-900 font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2874f0]" />
            <span>Active Role:</span>
          </div>
          <select
            value={role}
            onChange={(e) => demoSwitchRole(e.target.value)}
            className="bg-white border border-blue-200 text-blue-800 text-[11px] font-bold rounded-lg px-2 py-0.5 focus:outline-none cursor-pointer shadow-sm"
          >
            {[
              'Customer',
              'Billing Staff',
              'Cashier',
              'Store Manager',
              'Inventory Manager',
              'Purchase Manager',
              'Store Owner',
              'Super Admin',
              'Delivery Staff',
            ].map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Scrollable Navigation Items */}
      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {/* 1. Quick Storefront */}
        <div>
          {!isCollapsed && (
            <div className="px-2 pb-1.5 text-[10px] font-black uppercase tracking-wider text-gray-400">
              Online Shopping
            </div>
          )}
          <div className="space-y-0.5">
            {storeNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.path.split('?')[0]);

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsMobileOpen(false)}
                  title={isCollapsed ? item.name : undefined}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition group ${
                    isActive
                      ? 'bg-blue-50 text-[#2874f0] font-bold shadow-sm'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  } ${isCollapsed ? 'justify-center' : ''}`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-[#2874f0]' : 'text-gray-500 group-hover:text-gray-700'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.name}</span>}
                  {!isCollapsed && item.badge && (
                    <span
                      className={`ml-auto text-[10px] font-extrabold text-white px-1.5 py-0.2 rounded-full ${item.badgeColor}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* 2. 12 Supermarket Categories */}
        <div>
          {!isCollapsed && (
            <div className="px-2 pb-1.5 text-[10px] font-black uppercase tracking-wider text-gray-400 flex items-center justify-between">
              <span>Grocery Aisles</span>
              <span className="text-[9px] bg-gray-200 text-gray-700 font-bold px-1.5 py-0.2 rounded-full">
                12
              </span>
            </div>
          )}
          <div className="space-y-0.5">
            {categoryItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsMobileOpen(false)}
                  title={isCollapsed ? item.name : undefined}
                  className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition group ${
                    isActive
                      ? 'bg-blue-600 text-white font-bold shadow-sm'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  } ${isCollapsed ? 'justify-center' : ''}`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-white' : 'text-emerald-600'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.name}</span>}
                </Link>
              );
            })}
          </div>
        </div>

        {/* 3. Supermarket Operations & POS Modules */}
        <div>
          {!isCollapsed && (
            <div className="px-2 pb-1.5 text-[10px] font-black uppercase tracking-wider text-gray-400 flex items-center justify-between">
              <span>Mart Operations</span>
              <span className="text-[9px] bg-purple-100 text-purple-700 font-extrabold px-1.5 py-0.2 rounded-full">
                POS & ERP
              </span>
            </div>
          )}
          <div className="space-y-0.5">
            {managementItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsMobileOpen(false)}
                  title={isCollapsed ? item.name : undefined}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition group ${
                    item.highlight
                      ? 'bg-emerald-600 text-white font-bold hover:bg-emerald-700 shadow-sm'
                      : isActive
                      ? 'bg-purple-50 text-purple-700 font-bold shadow-sm'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  } ${isCollapsed ? 'justify-center' : ''}`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                      item.highlight
                        ? 'text-white'
                        : isActive
                        ? 'text-purple-600'
                        : 'text-gray-500 group-hover:text-gray-700'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.name}</span>}
                  {!isCollapsed && item.highlight && (
                    <span className="ml-auto text-[9px] font-black uppercase tracking-wider bg-white/20 text-white px-1.5 py-0.5 rounded">
                      POS
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Store Info & Collapse Button */}
      <div className="p-2 border-t border-gray-200 bg-gray-50 flex items-center justify-between shrink-0">
        {!isCollapsed && (
          <div className="text-[11px] text-gray-500 pl-1 leading-tight truncate">
            <span className="font-bold text-gray-800 block">Kukatpally Phase 1</span>
            <span className="text-[10px] text-gray-400">Hyderabad, TS</span>
          </div>
        )}

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-500 hover:text-gray-800 transition mx-auto"
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside
        className={`hidden md:block shrink-0 bg-white border-r border-gray-200 h-full transition-all duration-300 z-30 ${
          isCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[80vw] bg-white h-full shadow-2xl z-10 animate-in slide-in-from-left duration-300">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
