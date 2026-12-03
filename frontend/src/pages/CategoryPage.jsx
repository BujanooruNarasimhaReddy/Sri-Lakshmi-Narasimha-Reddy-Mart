import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  Filter,
  SlidersHorizontal,
  ArrowUpDown,
  ChevronRight,
  Check,
  X,
  Sparkles,
  Tag,
  DollarSign,
} from 'lucide-react';
import { getProducts, getCategories } from '../services/api';
import ProductCard from '../components/ProductCard';

export default function CategoryPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const filterQuery = searchParams.get('filter') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Filters state
  const [selectedSort, setSelectedSort] = useState('relevance');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [minDiscount, setMinDiscount] = useState(0);
  const [priceMax, setPriceMax] = useState(1500);

  const brandList = [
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
    'Himalaya',
    'Pampers',
  ];

  useEffect(() => {
    getCategories()
      .then((res) => res.data.success && setCategories(res.data.categories))
      .catch((e) => console.error(e));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {
      sort: selectedSort,
    };

    if (slug && slug !== 'all') {
      params.category = slug;
    }
    if (searchQuery) {
      params.search = searchQuery;
    }
    if (filterQuery === 'deals') {
      params.isDeal = 'true';
    }

    getProducts(params)
      .then((res) => {
        if (res.data.success) {
          let list = res.data.products;
          if (selectedBrands.length > 0) {
            list = list.filter((p) => p.brand && selectedBrands.includes(p.brand.name));
          }
          if (minDiscount > 0) {
            list = list.filter((p) => p.discountPercent >= minDiscount);
          }
          if (priceMax < 1500) {
            list = list.filter((p) => Number(p.sellingPrice) <= priceMax);
          }
          setProducts(list);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [slug, searchQuery, filterQuery, selectedSort, selectedBrands, minDiscount, priceMax]);

  const activeCategory = categories.find((c) => c.slug === slug);
  const categoryTitle =
    slug === 'all'
      ? searchQuery
        ? `Search results for "${searchQuery}"`
        : filterQuery === 'deals'
        ? "Today's Supermarket Deals"
        : 'All Grocery Products'
      : activeCategory
      ? activeCategory.name
      : slug?.replace(/-/g, ' ').toUpperCase();

  const toggleBrand = (bName) => {
    setSelectedBrands((prev) =>
      prev.includes(bName) ? prev.filter((b) => b !== bName) : [...prev, bName]
    );
  };

  const hasActiveFilters = selectedBrands.length > 0 || minDiscount > 0 || priceMax < 1500;

  const resetFilters = () => {
    setSelectedBrands([]);
    setMinDiscount(0);
    setPriceMax(1500);
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 py-4 space-y-4 font-sans">
      {/* 1. Breadcrumb */}
      <div className="flex items-center gap-1.5 text-xs text-gray-500">
        <Link to="/" className="hover:text-blue-600 font-medium">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <Link to="/category/all" className="hover:text-blue-600 font-medium">Groceries</Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="font-bold text-gray-800 line-clamp-1">{categoryTitle}</span>
      </div>

      {/* 2. Category Title & Sort Header */}
      <div className="bg-white rounded-2xl border border-gray-200/90 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-black text-xl sm:text-2xl text-gray-900 tracking-tight flex items-center gap-2">
            <span>{categoryTitle}</span>
            <span className="text-xs bg-blue-100 text-blue-800 font-extrabold px-2.5 py-0.5 rounded-full">
              {products.length} Items
            </span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Directly sourced high-grade groceries with verified purity & 2-hour doorstep delivery
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
          {/* Advanced Filter Toggle Button */}
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
              showAdvancedFilters || hasActiveFilters
                ? 'bg-blue-50 border-blue-400 text-[#2874f0]'
                : 'bg-gray-50 hover:bg-gray-100 border-gray-300 text-gray-700'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" />
            )}
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-300 rounded-xl px-2.5 py-1 text-xs">
            <span className="text-gray-500 font-semibold shrink-0">Sort:</span>
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="bg-transparent font-bold text-gray-800 focus:outline-none cursor-pointer"
            >
              <option value="relevance">Relevance</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="discount_desc">Highest Discount</option>
              <option value="newest">Newly Added</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Horizontal Quick Filter Bar (Discount, Price & Brands) */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-3 shadow-sm flex items-center gap-2 overflow-x-auto scrollbar-none text-xs flex-wrap">
        <span className="font-bold text-gray-500 text-[11px] uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
          <Tag className="w-3.5 h-3.5 text-blue-600" />
          <span>Discount:</span>
        </span>

        {/* Discount Chips */}
        {[0, 10, 15, 20, 25].map((d) => (
          <button
            key={d}
            onClick={() => setMinDiscount(d)}
            className={`px-2.5 py-1 rounded-lg font-semibold text-xs transition shrink-0 ${
              minDiscount === d
                ? 'bg-[#2874f0] text-white shadow-sm font-bold'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            {d === 0 ? 'All' : `${d}%+ OFF`}
          </button>
        ))}

        <div className="h-4 w-px bg-gray-200 mx-1 shrink-0" />

        {/* Popular Brand Chips */}
        <span className="font-bold text-gray-500 text-[11px] uppercase tracking-wider shrink-0 mr-1">
          Brands:
        </span>
        {['Daawat', 'Tata Sampann', 'Aashirvaad', 'Fortune', 'Amul', 'Freedom'].map((b) => {
          const isSelected = selectedBrands.includes(b);
          return (
            <button
              key={b}
              onClick={() => toggleBrand(b)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition shrink-0 border ${
                isSelected
                  ? 'bg-blue-50 border-blue-500 text-[#2874f0] font-bold'
                  : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-700'
              }`}
            >
              {isSelected ? `✓ ${b}` : b}
            </button>
          );
        })}

        {/* Reset Filter Button */}
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="ml-auto text-xs font-bold text-red-600 hover:text-red-700 hover:underline flex items-center gap-1 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>
        )}
      </div>

      {/* 4. Collapsible Advanced Filters Drawer (Price Range & All Brands) */}
      {showAdvancedFilters && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-md space-y-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100">
            <span className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#2874f0]" />
              <span>Fine-Tune Price & Brand Filters</span>
            </span>
            <button
              onClick={() => setShowAdvancedFilters(false)}
              className="text-gray-400 hover:text-gray-600 text-xs font-bold"
            >
              Hide Panel ▲
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Price Slider */}
            <div>
              <div className="flex justify-between items-baseline mb-2">
                <span className="font-bold text-gray-800">Maximum Price</span>
                <span className="font-black text-sm text-[#2874f0]">₹{priceMax}</span>
              </div>
              <input
                type="range"
                min="30"
                max="1500"
                step="20"
                value={priceMax}
                onChange={(e) => setPriceMax(Number(e.target.value))}
                className="w-full accent-[#2874f0] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-gray-400 mt-1">
                <span>₹30 (Min)</span>
                <span>₹750</span>
                <span>₹1,500 (Max)</span>
              </div>
            </div>

            {/* All Brand Checkboxes */}
            <div>
              <span className="font-bold text-gray-800 block mb-2">
                Select Supermarket Brands ({brandList.length})
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto pr-1">
                {brandList.map((b) => (
                  <label
                    key={b}
                    className="flex items-center gap-1.5 cursor-pointer text-gray-700 hover:text-blue-600 transition"
                  >
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(b)}
                      onChange={() => toggleBrand(b)}
                      className="rounded text-blue-600 focus:ring-blue-400 cursor-pointer"
                    />
                    <span className="truncate">{b}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Product Grid (4 Full Balanced Columns on Desktop) */}
      {loading ? (
        <div className="py-24 text-center text-gray-500 text-sm bg-white rounded-2xl border border-gray-200">
          Loading fresh supermarket groceries...
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 shadow-sm">
          <p className="font-bold text-base mb-1 text-gray-800">No groceries matched your filters</p>
          <p className="text-xs text-gray-500 mb-4">Try clearing active brand or discount filters to view available items.</p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 bg-[#2874f0] text-white font-bold text-xs rounded-xl shadow"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
