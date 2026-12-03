import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import CategoryBar from './components/CategoryBar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import WishlistPage from './pages/WishlistPage';
import PosBillingPage from './pages/PosBillingPage';
import AdminDashboard from './pages/AdminDashboard';
import InventoryPage from './pages/InventoryPage';
import SuppliersPage from './pages/SuppliersPage';
import StaffPage from './pages/StaffPage';
import CustomersPage from './pages/CustomersPage';
import OrdersPage from './pages/OrdersPage';
import FinancialsPage from './pages/FinancialsPage';
import LoginPage from './pages/LoginPage';

function LayoutWrapper({ children }) {
  const location = useLocation();
  const isPos = location.pathname === '/pos';
  const isLogin = location.pathname === '/login';

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Automatically reset body scroll to top on navigation
  useEffect(() => {
    const mainEl = document.getElementById('app-main-body');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'instant' });
    }
    setIsMobileSidebarOpen(false);
  }, [location.pathname]);

  if (isPos) {
    return (
      <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-900">
        <main id="app-main-body" className="flex-1 overflow-y-auto min-h-0">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-gray-100">
      {/* 1. FIXED HEADER: Pinned at top, never scrolls */}
      <header className="shrink-0 z-40 flex flex-col shadow-md">
        <Navbar
          onToggleSidebar={() => {
            // On desktop toggles collapsed, on mobile toggles drawer
            if (window.innerWidth >= 768) {
              setIsSidebarCollapsed((prev) => !prev);
            } else {
              setIsMobileSidebarOpen((prev) => !prev);
            }
          }}
        />
        {!isLogin && <CategoryBar />}
      </header>

      {/* 2. MIDDLE AREA: FIXED FULL-HEIGHT SIDEBAR + (SCROLLABLE BODY & FOOTER AFTER SIDEBAR) */}
      <div className="flex-1 flex overflow-hidden min-h-0 relative">
        {/* FIXED SIDEBAR: Extends all the way down to the bottom of the screen */}
        {!isLogin && (
          <Sidebar
            isCollapsed={isSidebarCollapsed}
            setIsCollapsed={setIsSidebarCollapsed}
            isMobileOpen={isMobileSidebarOpen}
            setIsMobileOpen={setIsMobileSidebarOpen}
          />
        )}

        {/* RIGHT COLUMN: PLACED AFTER THE SIDEBAR */}
        <div className="flex-1 flex flex-col overflow-hidden min-h-0 min-w-0">
          {/* BODY / MAIN: ONLY THIS ELEMENT SCROLLS */}
          <main
            id="app-main-body"
            className="flex-1 overflow-y-auto min-h-0 bg-gray-100 scroll-smooth focus:outline-none pb-12"
          >
            {children}
          </main>

          {/* FIXED FOOTER: Pinned at bottom of right column (AFTER THE SIDEBAR) */}
          {!isLogin && <Footer />}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <LayoutWrapper>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/pos" element={<PosBillingPage />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/inventory" element={<InventoryPage />} />
              <Route path="/admin/suppliers" element={<SuppliersPage />} />
              <Route path="/admin/staff" element={<StaffPage />} />
              <Route path="/admin/customers" element={<CustomersPage />} />
              <Route path="/admin/orders" element={<OrdersPage />} />
              <Route path="/admin/financials" element={<FinancialsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </LayoutWrapper>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
