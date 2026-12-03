import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { getProducts } from '../services/api';
import ProductCard from '../components/ProductCard';

export default function WishlistPage() {
  const { wishlist } = useCart();
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts({ limit: 100 })
      .then((res) => {
        if (res.data.success) {
          const filtered = res.data.products.filter((p) => wishlist.includes(p.id));
          setWishlistProducts(filtered);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, [wishlist]);

  return (
    <div className="min-h-screen bg-gray-100 py-6 font-sans">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="p-2 rounded-lg bg-white border hover:bg-gray-50 text-gray-700">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-500 fill-current" />
              My Saved Groceries ({wishlist.length})
            </h1>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-gray-500 text-sm">
            Loading wishlist items...
          </div>
        ) : wishlistProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 max-w-md mx-auto">
            <Heart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="font-bold text-gray-800 text-base mb-1">Your Wishlist is Empty</h3>
            <p className="text-xs text-gray-500 mb-6">
              Save your favorite groceries to re-order anytime with one tap.
            </p>
            <Link
              to="/category/all"
              className="px-6 py-2.5 bg-[#2874f0] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow"
            >
              Explore Supermarket Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {wishlistProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
