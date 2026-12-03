import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Minus, ShoppingCart, Zap, Barcode, Camera, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import BarcodeRenderer from './BarcodeRenderer';
import ImageUploadModal from './ImageUploadModal';

const CATEGORY_FALLBACK_IMAGES = {
  'Rice & Grains': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
  'Dals & Pulses': 'https://images.unsplash.com/photo-1585994192701-f2f2cf58adfd?auto=format&fit=crop&w=600&q=80',
  'Cooking Oils & Ghee': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
  'Vegetables': 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
  'Fruits': 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
  'Dairy Products': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80',
  'Masala & Spices': 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
  'Snacks & Beverages': 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80',
  'Household Products': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80',
  'Personal Care': 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
  'Baby Products': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80',
  'Pooja Items & Others': 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=600&q=80',
};

export default function ProductCard({ product: initialProduct, onImageUpdated }) {
  const [product, setProduct] = useState(initialProduct);
  const { items, addToCart, updateQuantity, toggleWishlist, isInWishlist } = useCart();
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants && product.variants.length > 0 ? product.variants[0] : null
  );
  const [showBarcodeModal, setShowBarcodeModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Sync state if initialProduct prop updates
  React.useEffect(() => {
    setProduct(initialProduct);
    setImgError(false);
    if (initialProduct.variants && initialProduct.variants.length > 0) {
      setSelectedVariant(initialProduct.variants[0]);
    }
  }, [initialProduct]);

  const currentPrice = selectedVariant ? Number(selectedVariant.sellingPrice) : Number(product.sellingPrice);
  const currentMrp = selectedVariant ? Number(selectedVariant.mrp) : Number(product.mrp);
  const savings = Math.max(0, currentMrp - currentPrice);

  const cartItem = items.find(
    (it) => it.productId === product.id && it.variantId === (selectedVariant ? selectedVariant.id : null)
  );

  const inWish = isInWishlist(product.id);

  const getCategoryColor = (catName) => {
    if (!catName) return 'bg-blue-50 text-blue-700';
    if (catName.includes('Vegetables')) return 'bg-emerald-50 text-emerald-700';
    if (catName.includes('Fruits')) return 'bg-amber-50 text-amber-700';
    if (catName.includes('Dairy')) return 'bg-sky-50 text-sky-700';
    if (catName.includes('Rice')) return 'bg-amber-50 text-amber-800';
    return 'bg-purple-50 text-purple-700';
  };

  const handleUploadSuccess = (newImageUrl) => {
    const updated = { ...product, image: newImageUrl };
    setProduct(updated);
    setImgError(false);
    if (onImageUpdated) onImageUpdated(updated);
  };

  const categoryFallback =
    CATEGORY_FALLBACK_IMAGES[product.category?.name] ||
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
  const displayImage = (!imgError && product.image) ? product.image : categoryFallback;

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between overflow-hidden group relative h-full">
      {/* Top Badges, Wishlist & Quick Image Upload */}
      <div className="p-2 sm:p-3 pb-0 flex items-start justify-between z-10">
        {product.discountPercent > 0 ? (
          <span className="bg-emerald-600 text-white font-extrabold text-[10px] sm:text-[11px] px-1.5 sm:px-2 py-0.5 rounded shadow-sm">
            {product.discountPercent}% OFF
          </span>
        ) : (
          <span className="bg-blue-100 text-blue-800 font-bold text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded">
            FRESH
          </span>
        )}

        <div className="flex items-center gap-0.5 sm:gap-1">
          {/* Change / Upload Photo Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              setShowUploadModal(true);
            }}
            title="Upload / Change Real Photo"
            className="p-1 sm:p-1.5 rounded-full hover:bg-blue-50 text-gray-400 hover:text-[#2874f0] transition group-hover:opacity-100 opacity-80"
          >
            <Camera className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
          </button>

          <button
            onClick={() => setShowBarcodeModal(!showBarcodeModal)}
            title="View Product Barcode"
            className="p-1 sm:p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition"
          >
            <Barcode className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
          </button>
          <button
            onClick={() => toggleWishlist(product.id)}
            className={`p-1 sm:p-1.5 rounded-full transition ${
              inWish ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:text-red-500 hover:bg-gray-50'
            }`}
          >
            <Heart className={`w-3.5 sm:w-4 h-3.5 sm:h-4 ${inWish ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Real Product Image with Hover Zoom & Fallback */}
      <Link to={`/product/${product.id}`} className="px-2.5 sm:px-4 py-2 sm:py-3 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="w-full h-32 sm:h-36 rounded-xl bg-gradient-to-tr from-gray-50 to-blue-50/30 border border-gray-100 flex items-center justify-center overflow-hidden relative">
          <img
            src={displayImage}
            alt={product.name}
            onError={() => {
              if (displayImage !== categoryFallback) {
                setImgError(true);
              }
            }}
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-300"
            loading="lazy"
          />

          {/* Quick upload trigger pill on hover */}
          <button
            onClick={(e) => {
              e.preventDefault();
              setShowUploadModal(true);
            }}
            className="absolute bottom-1.5 right-1.5 bg-black/60 hover:bg-black/80 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
          >
            <Camera className="w-3 h-3" />
            <span>Change Photo</span>
          </button>
        </div>
      </Link>

      {/* Product Information */}
      <div className="px-2.5 sm:px-4 pb-3 sm:pb-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Brand & Category */}
          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              {product.brand?.name || 'SLN Mart'}
            </span>
            <span className="text-gray-300">•</span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getCategoryColor(product.category?.name)}`}>
              {product.category?.name || 'Grocery'}
            </span>
          </div>

          {/* Title with strictly clamped 2 lines (No overflow collision!) */}
          <Link
            to={`/product/${product.id}`}
            className="text-xs sm:text-sm font-semibold text-gray-900 group-hover:text-[#2874f0] transition line-clamp-2 leading-snug min-h-[2rem] sm:min-h-[2.5rem] mb-1.5 overflow-hidden"
            title={product.name}
          >
            {product.name}
          </Link>

          {/* Variants Selector or Net Wt with uniform height */}
          <div className="min-h-[22px] flex items-center mb-1.5">
            {product.variants && product.variants.length > 0 ? (
              <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-0.5 max-w-full">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={`text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded font-medium border transition shrink-0 ${
                      selectedVariant && selectedVariant.id === v.id
                        ? 'border-[#2874f0] bg-blue-50 text-[#2874f0] font-bold'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {v.variantName}
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-[11px] sm:text-xs text-gray-500 font-medium truncate">
                Net Wt: <strong className="text-gray-700">{product.unit}</strong>
              </span>
            )}
          </div>

          {/* Delivery Tag */}
          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-emerald-700 font-medium mb-2">
            <Zap className="w-3 h-3 text-yellow-500 fill-current" />
            <span>Delivery in <strong>2 Hours</strong></span>
          </div>
        </div>

        {/* Price & Action Section (Always 100% full with no cutoff into 'Ad') */}
        <div className="mt-auto pt-2 border-t border-gray-100 flex items-center justify-between gap-1">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="text-sm sm:text-base font-extrabold text-gray-900">₹{currentPrice}</span>
              {currentMrp > currentPrice && (
                <span className="text-[10px] sm:text-xs text-gray-400 line-through">₹{currentMrp}</span>
              )}
            </div>
            {savings > 0 && (
              <span className="text-[9px] sm:text-[10px] font-bold text-emerald-600 block truncate">
                Save ₹{savings}
              </span>
            )}
          </div>

          {/* Add to Cart / Quantity Stepper */}
          {cartItem ? (
            <div className="flex items-center border border-emerald-600 bg-emerald-50 rounded-lg overflow-hidden shadow-sm shrink-0">
              <button
                onClick={() => updateQuantity(product.id, selectedVariant ? selectedVariant.id : null, cartItem.quantity - 1)}
                className="px-1.5 py-1 text-emerald-700 hover:bg-emerald-600 hover:text-white transition font-bold text-xs"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="px-1.5 py-1 text-xs font-bold text-emerald-900 min-w-[16px] text-center">
                {cartItem.quantity}
              </span>
              <button
                onClick={() => updateQuantity(product.id, selectedVariant ? selectedVariant.id : null, cartItem.quantity + 1)}
                className="px-1.5 py-1 text-emerald-700 hover:bg-emerald-600 hover:text-white transition font-bold text-xs"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => addToCart(product, selectedVariant, 1)}
              className="flex items-center gap-1 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-[#2874f0] hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-sm transition active:scale-95 shrink-0 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>

      {/* Barcode Popup Preview */}
      {showBarcodeModal && (
        <div className="absolute inset-x-2 bottom-2 bg-white/95 backdrop-blur-sm border border-gray-300 rounded-lg p-2.5 shadow-xl z-20 flex flex-col items-center animate-in fade-in zoom-in-95">
          <div className="flex justify-between w-full text-[10px] text-gray-500 font-semibold mb-1">
            <span>POS Barcode</span>
            <button onClick={() => setShowBarcodeModal(false)} className="text-red-500 font-bold hover:underline">
              Close
            </button>
          </div>
          <BarcodeRenderer
            value={selectedVariant ? selectedVariant.barcode : product.barcode}
            width={160}
            height={36}
            showText={true}
          />
        </div>
      )}

      {/* Image Upload Modal */}
      {showUploadModal && (
        <ImageUploadModal
          productId={product.id}
          currentImage={product.image}
          onSuccess={handleUploadSuccess}
          onClose={() => setShowUploadModal(false)}
        />
      )}
    </div>
  );
}
