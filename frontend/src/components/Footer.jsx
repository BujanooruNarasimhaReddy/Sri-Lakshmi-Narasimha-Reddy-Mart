import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  ShieldCheck,
  Truck,
  RefreshCw,
  PhoneCall,
  Mail,
  MapPin,
  ChevronUp,
  ChevronDown,
  X,
  CreditCard,
  Award,
  Zap,
} from 'lucide-react';

export default function Footer() {
  const [showFullDirectory, setShowFullDirectory] = useState(false);

  return (
    <>
      {/* Expandable Full Directory Drawer (Slides up when requested) */}
      {showFullDirectory && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setShowFullDirectory(false)}
          />
          <div className="relative bg-slate-900 text-gray-300 border-t-4 border-[#2874f0] max-h-[80vh] overflow-y-auto shadow-2xl z-50 animate-in slide-in-from-bottom duration-300">
            {/* Drawer Header */}
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between max-w-7xl mx-auto">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-yellow-400 flex items-center justify-center text-slate-950 font-bold">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <span className="font-extrabold text-base text-white">
                  SRI LAKSHMI NARASIMHA <span className="text-yellow-400">MART DIRECTORY</span>
                </span>
              </div>
              <button
                onClick={() => setShowFullDirectory(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-slate-800 transition"
                title="Close Directory"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Trust Badges */}
            <div className="border-b border-slate-800 bg-slate-950/40 py-5">
              <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="flex flex-col items-center">
                  <Truck className="w-5 h-5 text-emerald-400 mb-1" />
                  <h4 className="font-bold text-white text-xs">2-Hour Express Delivery</h4>
                  <p className="text-[11px] text-gray-400">Doorstep delivery across Hyderabad</p>
                </div>
                <div className="flex flex-col items-center">
                  <ShieldCheck className="w-5 h-5 text-yellow-400 mb-1" />
                  <h4 className="font-bold text-white text-xs">100% Pure & Fresh</h4>
                  <p className="text-[11px] text-gray-400">Unadulterated grains & fresh produce</p>
                </div>
                <div className="flex flex-col items-center">
                  <RefreshCw className="w-5 h-5 text-blue-400 mb-1" />
                  <h4 className="font-bold text-white text-xs">Instant Store Returns</h4>
                  <p className="text-[11px] text-gray-400">Immediate counter refund & replacement</p>
                </div>
                <div className="flex flex-col items-center">
                  <PhoneCall className="w-5 h-5 text-purple-400 mb-1" />
                  <h4 className="font-bold text-white text-xs">Dedicated Mart Helpline</h4>
                  <p className="text-[11px] text-gray-400">+91 98480 12345 (6 AM - 11 PM)</p>
                </div>
              </div>
            </div>

            {/* Full Links Grid */}
            <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-4 gap-6 text-xs">
              <div className="space-y-3">
                <h4 className="font-bold text-white text-sm">Store Branches</h4>
                <p className="text-gray-400 leading-relaxed">
                  Your neighborhood modern supermarket offering authentic staple grains, cold-pressed edible oils, fresh greens, and physical POS billing.
                </p>
                <div className="space-y-1.5 text-gray-400">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>KPHB Phase 1, Kukatpally, Hyderabad - 500072</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>MG Road, Benz Circle, Vijayawada - 520010</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                    <span>care@srilakshminarasimhamart.com</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-white text-sm mb-3">Popular Grocery Aisles</h4>
                <ul className="space-y-1.5 text-gray-400">
                  <li><Link to="/category/rice-grains" onClick={() => setShowFullDirectory(false)} className="hover:text-yellow-400 transition">Basmati & Sona Masoori Rice</Link></li>
                  <li><Link to="/category/dals-pulses" onClick={() => setShowFullDirectory(false)} className="hover:text-yellow-400 transition">Unpolished Dals & Pulses</Link></li>
                  <li><Link to="/category/cooking-oils-ghee" onClick={() => setShowFullDirectory(false)} className="hover:text-yellow-400 transition">Cold-Pressed Oils & Pure Desi Ghee</Link></li>
                  <li><Link to="/category/vegetables" onClick={() => setShowFullDirectory(false)} className="hover:text-yellow-400 transition">Farm Fresh Vegetables</Link></li>
                  <li><Link to="/category/dairy-products" onClick={() => setShowFullDirectory(false)} className="hover:text-yellow-400 transition">Amul & Heritage Dairy</Link></li>
                  <li><Link to="/category/masala-spices" onClick={() => setShowFullDirectory(false)} className="hover:text-yellow-400 transition">Indian Whole Spices & Masala</Link></li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-white text-sm mb-3">Supermarket Modules</h4>
                <ul className="space-y-1.5 text-gray-400">
                  <li><Link to="/pos" onClick={() => setShowFullDirectory(false)} className="hover:text-emerald-400 text-emerald-400 font-bold transition">POS Billing Terminal</Link></li>
                  <li><Link to="/admin" onClick={() => setShowFullDirectory(false)} className="hover:text-yellow-400 transition">Admin Command Center</Link></li>
                  <li><Link to="/admin/inventory" onClick={() => setShowFullDirectory(false)} className="hover:text-yellow-400 transition">Inventory & Batch Tracking</Link></li>
                  <li><Link to="/admin/orders" onClick={() => setShowFullDirectory(false)} className="hover:text-yellow-400 transition">Delivery Logistics Pipeline</Link></li>
                  <li><Link to="/admin/financials" onClick={() => setShowFullDirectory(false)} className="hover:text-yellow-400 transition">Store Financials & P&L</Link></li>
                  <li><Link to="/admin/staff" onClick={() => setShowFullDirectory(false)} className="hover:text-yellow-400 transition">13 Staff Roles Directory</Link></li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-white text-sm mb-3">Customer Trust & Standards</h4>
                <p className="text-gray-400 leading-relaxed mb-3">
                  Certified with Food Safety and Standards Authority of India (FSSAI) license for hygienic grain packaging.
                </p>
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] space-y-1">
                  <div className="text-yellow-300 font-bold">FSSAI Lic: 13624011000842</div>
                  <div className="text-gray-400">GSTIN: 36AABCS1429B1Z8</div>
                  <div className="text-emerald-400 font-medium">All Prices Inclusive of GST</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Permanently Fixed Footer Bar (Pinned at Bottom of Viewport) */}
      <footer className="shrink-0 bg-slate-900 border-t border-slate-800 text-gray-300 h-9 sm:h-11 px-2.5 sm:px-4 flex items-center justify-between text-[11px] sm:text-xs z-30 select-none">
        {/* Left: Express Delivery & Quality Assurance */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1 text-emerald-400 font-bold">
            <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
            <span className="hidden sm:inline">2-Hour Delivery Active</span>
            <span className="sm:hidden text-[10px]">2-Hr Delivery</span>
          </div>
          <span className="text-slate-700 hidden md:inline">|</span>
          <span className="text-gray-400 hidden lg:inline">
            100% Farm Pure & Quality Tested
          </span>
          <span className="text-slate-700 hidden lg:inline">|</span>
          <span className="text-yellow-300 font-mono hidden xl:inline text-[11px]">
            FSSAI: 13624011000842
          </span>
        </div>

        {/* Center: Live Counter Phone Support */}
        <div className="flex items-center gap-1 text-yellow-300">
          <PhoneCall className="w-3 h-3 text-yellow-400 shrink-0" />
          <span className="font-extrabold tracking-wide hidden sm:inline">
            Helpline: +91 98480 12345
          </span>
          <span className="font-bold sm:hidden text-[10px]">+91 98480 12345</span>
          <span className="text-gray-400 text-[10px] hidden md:inline">(6 AM - 11 PM)</span>
        </div>

        {/* Right: Copyright & Directory Drawer Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="text-[11px] text-gray-400 hidden md:inline">
            © 2026 Sri Lakshmi Narasimha Mart
          </span>
          <button
            onClick={() => setShowFullDirectory(!showFullDirectory)}
            className="flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 bg-slate-800 hover:bg-slate-700 text-white rounded-md text-[10px] sm:text-[11px] font-bold border border-slate-700 transition"
          >
            <span>{showFullDirectory ? 'Hide' : 'Store Info'}</span>
            {showFullDirectory ? (
              <ChevronDown className="w-3 h-3 text-yellow-400" />
            ) : (
              <ChevronUp className="w-3 h-3 text-yellow-400" />
            )}
          </button>
        </div>
      </footer>
    </>
  );
}
