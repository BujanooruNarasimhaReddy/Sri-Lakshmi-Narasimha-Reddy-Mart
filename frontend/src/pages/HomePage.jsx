import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Flame,
  Clock,
  ArrowRight,
  TrendingUp,
  Tag,
  ShoppingBag,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Award,
  Zap,
  CreditCard,
  Percent,
  CheckCircle,
  Truck,
  Layers,
} from 'lucide-react';
import { getProducts, getCategories, getCoupons, getBanners } from '../services/api';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [deals, setDeals] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [categories, setCategories] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [banners, setBanners] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Fallback high-impact hero banners with real Unsplash grocery photography
  const defaultHeroBanners = [
    {
      id: 'hero-1',
      title: 'SUPER BUMPER GROCERY SALE',
      subtitle: 'Flat 40% Off on Premium Basmati Rice, Sona Masoori & Organic Pulses',
      tag: 'MEGA SAVINGS FESTIVAL',
      link: '/category/rice-grains',
      imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1600&q=80',
      bgColor: 'from-slate-950 via-blue-950/80 to-transparent',
    },
    {
      id: 'hero-2',
      title: '100% FARM FRESH VEGETABLES',
      subtitle: 'Hand-picked local Telangana produce delivered fresh within 2 hours',
      tag: 'DIRECT FROM FARMERS',
      link: '/category/vegetables',
      imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1600&q=80',
      bgColor: 'from-slate-950 via-emerald-950/80 to-transparent',
    },
    {
      id: 'hero-3',
      title: 'PURE DESI COW GHEE & COLD-PRESSED OILS',
      subtitle: 'Aromatic bilona ghee and pure unadulterated edible oils at wholesale rates',
      tag: 'PURITY GUARANTEED',
      link: '/category/cooking-oils-ghee',
      imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1600&q=80',
      bgColor: 'from-slate-950 via-amber-950/80 to-transparent',
    },
    {
      id: 'hero-4',
      title: 'EXOTIC DRY FRUITS & NUTS CARNIVAL',
      subtitle: 'Premium California Almonds, Kashmiri Walnuts, and Roasted Cashews',
      tag: 'ROYAL DRY FRUITS 30% OFF',
      link: '/category/other-categories',
      imageUrl: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1600&q=80',
      bgColor: 'from-slate-950 via-purple-950/80 to-transparent',
    },
  ];

  // Dynamic hero slides: use API banners if available, else defaults
  const activeHeroBanners =
    banners.filter((b) => b.position === 'hero' && b.isActive).length > 0
      ? banners.filter((b) => b.position === 'hero' && b.isActive)
      : defaultHeroBanners;

  // Promo banners (3-column mid page)
  const promoBanners = [
    {
      id: 'promo-1',
      title: 'Fresh Farm Dairy & Milk',
      subtitle: 'Amul, Heritage & Jersey butter, paneer, and curd up to 25% OFF',
      tag: 'DAILY FRESH',
      link: '/category/dairy-products',
      imageUrl: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=800&q=80',
      badge: 'FLAT 25% OFF',
    },
    {
      id: 'promo-2',
      title: 'Crispy Indian Snacks & Sweets',
      subtitle: 'Haldirams namkeen, Parle biscuits & instant chai tea mixes',
      tag: 'TEA TIME COMBO',
      link: '/category/snacks-beverages',
      imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281691?auto=format&fit=crop&w=800&q=80',
      badge: 'BUY 2 GET 1 FREE',
    },
    {
      id: 'promo-3',
      title: 'Aromatic Spices & Masala',
      subtitle: 'Everest, MDH, Tata Sampann turmeric, chili & garam masala powders',
      tag: 'FLAVOUR OF INDIA',
      link: '/category/masala-spices',
      imageUrl: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
      badge: 'UP TO 35% OFF',
    },
  ];

  // Auto slide hero carousel
  useEffect(() => {
    if (activeHeroBanners.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % activeHeroBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeHeroBanners.length]);

  useEffect(() => {
    // 1. Load Banners
    getBanners()
      .then((res) => {
        if (res.data.success && res.data.banners.length > 0) {
          setBanners(res.data.banners);
        }
      })
      .catch((e) => console.error('Failed to load banners', e));

    // 2. Load deals
    getProducts({ isDeal: 'true', limit: 8 })
      .then((res) => res.data.success && setDeals(res.data.products))
      .catch((e) => console.error(e));

    // 3. Load featured
    getProducts({ isFeatured: 'true', limit: 8 })
      .then((res) => res.data.success && setFeatured(res.data.products))
      .catch((e) => console.error(e));

    // 4. Load trending/all
    getProducts({ limit: 12, sort: 'newest' })
      .then((res) => res.data.success && setTrending(res.data.products))
      .catch((e) => console.error(e));

    // 5. Load categories
    getCategories()
      .then((res) => res.data.success && setCategories(res.data.categories))
      .catch((e) => console.error(e));

    // 6. Load coupons
    getCoupons()
      .then((res) => res.data.success && setCoupons(res.data.coupons))
      .catch((e) => console.error(e));
  }, []);

  const currentBanner = activeHeroBanners[currentSlide % activeHeroBanners.length] || defaultHeroBanners[0];

  return (
    <div className="min-h-screen bg-gray-100 pb-16 font-sans space-y-3 sm:space-y-6">
      {/* 1. Flipkart-style Real Hero Banner Carousel with High-Resolution Photography */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 pt-2 sm:pt-4">
        <div className="relative rounded-xl sm:rounded-2xl overflow-hidden shadow-xl border border-gray-200 min-h-[170px] sm:min-h-[260px] md:min-h-[360px] bg-slate-900 group">
          {/* Background Real Photo */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-700 transform scale-100 group-hover:scale-102"
            style={{
              backgroundImage: `url(${currentBanner.imageUrl})`,
            }}
          />

          {/* Dark Contrast Gradient Overlay for crystal clear readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-black/30" />

          {/* Slide Details */}
          <div className="relative z-10 p-3.5 sm:p-8 md:p-14 max-w-2xl h-full flex flex-col justify-center space-y-1.5 sm:space-y-3">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="inline-flex items-center gap-1 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-yellow-400 text-gray-950 font-black text-[10px] sm:text-xs uppercase tracking-wider shadow">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                {currentBanner.tag || 'LIMITED TIME OFFER'}
              </span>
              <span className="hidden sm:inline-block text-xs font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-600">
                ⚡ Instant Delivery
              </span>
            </div>

            <h1 className="text-base sm:text-2xl md:text-4xl font-black text-white tracking-tight leading-tight drop-shadow-md line-clamp-2 sm:line-clamp-none">
              {currentBanner.title}
            </h1>

            <p className="text-[11px] sm:text-xs md:text-sm text-gray-200 font-medium leading-snug sm:leading-relaxed max-w-xl drop-shadow line-clamp-2">
              {currentBanner.subtitle}
            </p>

            <div className="pt-1 sm:pt-2 flex items-center gap-2 sm:gap-3">
              <Link
                to={currentBanner.link || '/category/all'}
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-6 py-1.5 sm:py-2.5 bg-[#fb641b] hover:bg-[#e85813] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider rounded-lg sm:rounded-xl shadow-lg transition transform hover:scale-105 active:scale-95"
              >
                <span>Shop Offer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                to="/pos"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-xl backdrop-blur-md border border-white/20 transition"
              >
                <span>Store POS</span>
              </Link>
            </div>
          </div>

          {/* Carousel Navigation Buttons */}
          <button
            onClick={() => setCurrentSlide((prev) => (prev - 1 + activeHeroBanners.length) % activeHeroBanners.length)}
            aria-label="Previous Slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur transition z-20"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setCurrentSlide((prev) => (prev + 1) % activeHeroBanners.length)}
            aria-label="Next Slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur transition z-20"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Slide Indicator Dots */}
          <div className="absolute bottom-4 right-6 flex items-center gap-2 z-20">
            {activeHeroBanners.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentSlide % activeHeroBanners.length === i
                    ? 'w-8 bg-yellow-400'
                    : 'w-2.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 2. Partner Bank & UPI Cashback Offers Strip */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
          <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-2">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#2874f0]" />
              <span className="text-xs font-black uppercase tracking-wider text-gray-800">
                Payment Offers & Cashback Partners
              </span>
            </div>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
              Verified & Active Today
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-2.5 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-xl flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                Pe
              </div>
              <div>
                <div className="text-xs font-black text-gray-900 leading-tight">PhonePe UPI</div>
                <div className="text-[10px] text-gray-600 font-semibold">Flat ₹50 Instant Cashback</div>
              </div>
            </div>

            <div className="p-2.5 bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 rounded-xl flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                GPay
              </div>
              <div>
                <div className="text-xs font-black text-gray-900 leading-tight">Google Pay</div>
                <div className="text-[10px] text-gray-600 font-semibold">Scratch Card up to ₹100</div>
              </div>
            </div>

            <div className="p-2.5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                SBI
              </div>
              <div>
                <div className="text-xs font-black text-gray-900 leading-tight">SBI Card / YONO</div>
                <div className="text-[10px] text-gray-600 font-semibold">10% Instant Off on ₹999+</div>
              </div>
            </div>

            <div className="p-2.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#fb641b] text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                ₹
              </div>
              <div>
                <div className="text-xs font-black text-gray-900 leading-tight">Cash On Delivery</div>
                <div className="text-[10px] text-gray-600 font-semibold">Pay at Your Doorstep</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Promo Coupons Strip */}
      {coupons.length > 0 && (
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {coupons.map((cp) => (
              <div
                key={cp.id}
                className="bg-white border-2 border-dashed border-blue-300 p-3 rounded-xl flex items-center justify-between shadow-sm hover:border-blue-500 transition group"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-blue-600 block">COUPON CODE</span>
                  <span className="font-extrabold text-sm text-gray-900 tracking-wider font-mono group-hover:text-[#2874f0]">
                    {cp.code}
                  </span>
                  <span className="text-[10px] text-gray-500 block">
                    Save {cp.discountType === 'PERCENT' ? `${cp.discountValue}%` : `₹${cp.discountValue}`} (Min ₹{cp.minOrderValue})
                  </span>
                </div>
                <Tag className="w-6 h-6 text-yellow-500 shrink-0 group-hover:scale-110 transition" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Deals of the Day (Flipkart-Style Section) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-2xl border border-gray-200/90 shadow-sm p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-gray-100 gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-red-100 text-red-600 rounded-xl">
                <Flame className="w-6 h-6 fill-current animate-bounce" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg sm:text-xl text-gray-900 tracking-tight flex items-center gap-2">
                  Deals of the Day <span className="text-xs bg-red-600 text-white font-black px-2 py-0.5 rounded">LIVE</span>
                </h3>
                <p className="text-xs text-gray-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span>Ends in: <strong className="text-red-600 font-mono">04h : 22m : 18s</strong></span>
                </p>
              </div>
            </div>
            <Link
              to="/category/all?filter=deals"
              className="text-xs font-bold text-[#2874f0] hover:underline flex items-center gap-1"
            >
              <span>View All Deals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {deals.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Special Supermarket Offer Banners Grid (3 Columns Real Photos) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {promoBanners.map((promo) => (
            <Link
              key={promo.id}
              to={promo.link}
              className="relative rounded-2xl overflow-hidden shadow-md group border border-gray-200 min-h-[190px] flex flex-col justify-end p-5 bg-slate-900"
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-108"
                style={{ backgroundImage: `url(${promo.imageUrl})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent" />

              <div className="relative z-10 space-y-1">
                <span className="inline-block bg-yellow-400 text-gray-950 font-black text-[10px] px-2 py-0.5 rounded uppercase tracking-wider shadow">
                  {promo.badge}
                </span>
                <h4 className="text-base sm:text-lg font-black text-white leading-snug drop-shadow">
                  {promo.title}
                </h4>
                <p className="text-xs text-gray-200 line-clamp-1 drop-shadow">
                  {promo.subtitle}
                </p>
                <div className="pt-2 flex items-center gap-1 text-xs font-bold text-yellow-300 group-hover:underline">
                  <span>Explore Products</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Category Showcase Grid */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-6">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
            <div>
              <h3 className="font-extrabold text-lg text-gray-900 tracking-tight">
                Shop by Supermarket Category
              </h3>
              <p className="text-xs text-gray-500">Explore authentic staple grains, pure oils, spices & fresh produce</p>
            </div>
            <Link to="/category/all" className="text-xs font-bold text-[#2874f0] hover:underline flex items-center gap-1">
              <span>All 12 Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {categories.map((c) => (
              <Link
                key={c.id}
                to={`/category/${c.slug}`}
                className="p-3.5 rounded-xl border border-gray-200/80 hover:border-blue-500 hover:shadow-md transition text-center group bg-gradient-to-b from-white to-gray-50/50 flex flex-col items-center justify-between"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#2874f0] group-hover:bg-[#2874f0] group-hover:text-white transition flex items-center justify-center font-bold text-sm mb-2 shadow-inner">
                  {c.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-xs text-gray-900 group-hover:text-[#2874f0] transition line-clamp-1">
                    {c.name}
                  </h4>
                  <span className="text-[10px] text-gray-500 font-medium">
                    {c.productCount || '10+'} items
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Trending Groceries & Best Sellers */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-2xl border border-gray-200/90 shadow-sm p-4 sm:p-6">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-lg sm:text-xl text-gray-900 tracking-tight">
                Trending Groceries & Top Picks
              </h3>
            </div>
            <Link to="/category/all" className="text-xs font-bold text-[#2874f0] hover:underline flex items-center gap-1">
              <span>See More</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {trending.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 8. Promotional Quality Promise Banner */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
          <div className="space-y-2 max-w-xl">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-white/20 text-emerald-200 uppercase">
              100% Quality Assured
            </span>
            <h3 className="text-xl sm:text-3xl font-extrabold tracking-tight">
              Sri Lakshmi Narasimha Mart Quality Promise
            </h3>
            <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
              Every bag of rice, bottle of cold-pressed oil, and kilogram of dal is hand-inspected for grain moisture, purity, and certified hygiene before packing.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/pos"
              className="px-5 py-3 bg-white text-emerald-900 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow hover:bg-emerald-50 transition"
            >
              Open POS Register
            </Link>
            <Link
              to="/category/all"
              className="px-5 py-3 bg-yellow-400 hover:bg-yellow-300 text-gray-950 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow transition"
            >
              Shop Groceries
            </Link>
          </div>
        </div>
      </section>

      {/* 9. Featured Supermarket Brands */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 shadow-sm">
          <div className="text-center max-w-lg mx-auto mb-6">
            <h3 className="font-extrabold text-lg text-gray-900">Featured Grocery Brands</h3>
            <p className="text-xs text-gray-500">Trusted Indian households names available at everyday low wholesale prices</p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 text-center">
            {[
              'Daawat',
              'Tata Sampann',
              'Aashirvaad',
              'Fortune',
              'Amul',
              'Freedom',
              'Heritage',
              'Everest',
              'MDH',
              'Parle',
              'Britannia',
              'Dettol',
            ].map((bName) => (
              <div
                key={bName}
                className="p-3 rounded-xl border border-gray-200/80 bg-gray-50/50 hover:bg-blue-50 hover:border-blue-300 transition"
              >
                <div className="font-extrabold text-xs text-gray-800 tracking-wide">{bName}</div>
                <span className="text-[10px] text-gray-400">Official Brand</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
