import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingCart,
  Plus,
  Minus,
  Truck,
  ShieldCheck,
  RefreshCw,
  Barcode,
  CheckCircle2,
  Calendar,
  Layers,
  Star,
  ChevronRight,
  Camera,
} from 'lucide-react';
import { getProductById, getProducts } from '../services/api';
import { useCart } from '../context/CartContext';
import BarcodeRenderer from '../components/BarcodeRenderer';
import ProductCard from '../components/ProductCard';
import ImageUploadModal from '../components/ImageUploadModal';

const CATEGORY_FALLBACK_IMAGES = {
  'Rice & Grains': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
  'Dals & Pulses': 'https://images.unsplash.com/photo-1585994192701-f2f2cf58adfd?auto=format&fit=crop&w=800&q=80',
  'Cooking Oils & Ghee': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
  'Vegetables': 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
  'Fruits': 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80',
  'Dairy Products': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
  'Masala & Spices': 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
  'Snacks & Beverages': 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=800&q=80',
  'Household Products': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=800&q=80',
  'Personal Care': 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
  'Baby Products': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80',
  'Pooja Items & Others': 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80',
};

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [imgError, setImgError] = useState(false);

  const { items, addToCart, updateQuantity, toggleWishlist, isInWishlist } = useCart();

  useEffect(() => {
    setLoading(true);
    getProductById(id)
      .then((res) => {
        if (res.data.success) {
          const p = res.data.product;
          setProduct(p);
          setSelectedVariant(p.variants && p.variants.length > 0 ? p.variants[0] : null);

          // Fetch related products
          getProducts({ category: p.category?.slug, limit: 4 })
            .then((r) => r.data.success && setRelated(r.data.products.filter((x) => x.id !== p.id)))
            .catch((e) => console.error(e));
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center font-sans text-gray-500 text-sm">
        Loading grocery details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center font-sans p-4">
        <h2 className="text-lg font-bold text-gray-800">Product Not Found</h2>
        <Link to="/category/all" className="mt-3 text-xs text-blue-600 font-bold hover:underline">
          Return to All Groceries
        </Link>
      </div>
    );
  }

  const currentPrice = selectedVariant ? Number(selectedVariant.sellingPrice) : Number(product.sellingPrice);
  const currentMrp = selectedVariant ? Number(selectedVariant.mrp) : Number(product.mrp);
  const savings = Math.max(0, currentMrp - currentPrice);
  const inWish = isInWishlist(product.id);

  const cartItem = items.find(
    (it) => it.productId === product.id && it.variantId === (selectedVariant ? selectedVariant.id : null)
  );

  const categoryFallback =
    CATEGORY_FALLBACK_IMAGES[product.category?.name] ||
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80';
  const displayImage = (!imgError && product.image) ? product.image : categoryFallback;

  return (
    <div className="min-h-screen bg-gray-100 py-6 font-sans">
      <div className="max-w-7xl mx-auto px-4">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to={`/category/${product.category?.slug || 'all'}`} className="hover:text-blue-600">
            {product.category?.name || 'Groceries'}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-gray-800 line-clamp-1">{product.name}</span>
        </div>

        {/* Main Product Details Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 grid grid-cols-1 md:grid-cols-12 gap-8 mb-8">
          {/* Image & Barcode Box (5 cols) */}
          <div className="md:col-span-5 flex flex-col items-center justify-center">
            <div className="w-full max-w-sm h-80 rounded-2xl bg-gradient-to-tr from-gray-50 to-blue-50/40 border border-gray-200 flex items-center justify-center shadow-inner relative overflow-hidden group">
              <img
                src={displayImage}
                alt={product.name}
                onError={() => {
                  if (displayImage !== categoryFallback) {
                    setImgError(true);
                  }
                }}
                className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300"
              />

              <button
                onClick={() => toggleWishlist(product.id)}
                className={`absolute top-4 right-4 p-2.5 rounded-full border shadow-md transition z-10 ${
                  inWish ? 'bg-red-50 text-red-500 border-red-200' : 'bg-white/90 text-gray-400 hover:text-red-500'
                }`}
              >
                <Heart className={`w-5 h-5 ${inWish ? 'fill-current' : ''}`} />
              </button>

              {/* Upload / Change Photo Floating Button */}
              <button
                onClick={() => setShowUploadModal(true)}
                className="absolute bottom-3 right-3 bg-black/75 hover:bg-black text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg backdrop-blur flex items-center gap-1.5 transition z-10"
              >
                <Camera className="w-3.5 h-3.5 text-yellow-300" />
                <span>Upload / Change Photo</span>
              </button>
            </div>

            {/* Live Scannable Code128 Barcode */}
            <div className="mt-4 flex flex-col items-center">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                Official POS Product Barcode
              </span>
              <BarcodeRenderer
                value={selectedVariant ? selectedVariant.barcode : product.barcode}
                width={220}
                height={45}
                showText={true}
              />
            </div>
          </div>

          {/* Product Specifications & Purchase Actions (7 cols) */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-4">
            <div>
              {/* Category & Brand Pill */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-50 text-[#2874f0]">
                  {product.category?.name}
                </span>
                <span className="text-xs font-semibold text-gray-500">
                  Brand: <strong className="text-gray-800">{product.brand?.name || 'SLN Mart'}</strong>
                </span>
              </div>

              {/* Title */}
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 leading-snug">
                {product.name}
              </h1>

              {/* Rating Mock */}
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-1 bg-emerald-600 text-white px-2 py-0.5 rounded text-xs font-extrabold">
                  <span>4.8</span>
                  <Star className="w-3 h-3 fill-current" />
                </div>
                <span className="text-xs text-gray-500">1,240 Ratings & 312 Reviews</span>
              </div>

              {/* Price Section */}
              <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-gray-900">
                  ₹{currentPrice}
                </span>
                {currentMrp > currentPrice && (
                  <span className="text-sm text-gray-400 line-through">
                    ₹{currentMrp}
                  </span>
                )}
                {product.discountPercent > 0 && (
                  <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                    {product.discountPercent}% OFF • Save ₹{savings}
                  </span>
                )}
              </div>

              {/* Variants Selector */}
              {product.variants && product.variants.length > 0 && (
                <div className="mt-4">
                  <span className="text-xs font-bold text-gray-700 block mb-2">
                    Available Pack Sizes:
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariant(v)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                          selectedVariant && selectedVariant.id === v.id
                            ? 'border-[#2874f0] bg-blue-50 text-[#2874f0] shadow-sm'
                            : 'border-gray-200 text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        {v.variantName} - ₹{v.sellingPrice}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Meta details */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4 text-xs text-gray-600">
                <div className="p-2 rounded border bg-white">
                  <span className="text-[10px] text-gray-400 block font-semibold">SKU ID</span>
                  <span className="font-mono font-bold text-gray-800">{product.sku}</span>
                </div>
                <div className="p-2 rounded border bg-white">
                  <span className="text-[10px] text-gray-400 block font-semibold">GST RATE</span>
                  <span className="font-bold text-gray-800">{product.gstRate}% Included</span>
                </div>
                <div className="p-2 rounded border bg-white">
                  <span className="text-[10px] text-gray-400 block font-semibold">STOCK STATUS</span>
                  <span className="font-bold text-emerald-600">{product.stock} units available</span>
                </div>
                <div className="p-2 rounded border bg-white">
                  <span className="text-[10px] text-gray-400 block font-semibold">BATCH NO</span>
                  <span className="font-mono text-gray-800">{product.batchNumber}</span>
                </div>
                <div className="p-2 rounded border bg-white">
                  <span className="text-[10px] text-gray-400 block font-semibold">EXPIRY DATE</span>
                  <span className="font-semibold text-gray-800">{product.expiryDate || '2027-12-31'}</span>
                </div>
                <div className="p-2 rounded border bg-white">
                  <span className="text-[10px] text-gray-400 block font-semibold">MFG DATE</span>
                  <span className="font-semibold text-gray-800">{product.mfgDate || '2026-01-01'}</span>
                </div>
              </div>

              {/* Description */}
              <div className="text-xs text-gray-600 leading-relaxed border-t pt-3">
                <h4 className="font-bold text-gray-800 mb-1">Product Description</h4>
                <p>{product.description}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-gray-100 flex items-center gap-3">
              {cartItem ? (
                <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-500 px-4 py-2 rounded-xl">
                  <span className="text-xs font-bold text-emerald-800">In Cart:</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(product.id, selectedVariant ? selectedVariant.id : null, cartItem.quantity - 1)}
                      className="p-1 rounded bg-white text-emerald-800 border font-bold"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-bold text-sm min-w-[20px] text-center">{cartItem.quantity}</span>
                    <button
                      onClick={() => updateQuantity(product.id, selectedVariant ? selectedVariant.id : null, cartItem.quantity + 1)}
                      className="p-1 rounded bg-white text-emerald-800 border font-bold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => addToCart(product, selectedVariant, 1)}
                  className="px-6 py-3 bg-[#2874f0] hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md transition active:scale-95 flex items-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add To Basket</span>
                </button>
              )}

              <Link
                to="/cart"
                className="px-6 py-3 bg-[#fb641b] hover:bg-[#e85813] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md transition"
              >
                Buy Now
              </Link>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h3 className="font-extrabold text-lg text-gray-900 mb-4">
              Similar Groceries in {product.category?.name}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Image Upload Modal */}
      {showUploadModal && (
        <ImageUploadModal
          productId={product.id}
          currentImage={product.image}
          onSuccess={(newImg) => {
            setProduct((prev) => ({ ...prev, image: newImg }));
            setImgError(false);
          }}
          onClose={() => setShowUploadModal(false)}
        />
      )}
    </div>
  );
}
