import React, { createContext, useContext, useState, useEffect } from 'react';
import { validateCoupon } from '../services/api';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('sln_mart_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('sln_mart_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponDiscount, setCouponDiscount] = useState(0);

  useEffect(() => {
    localStorage.setItem('sln_mart_cart', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('sln_mart_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = (product, variant = null, quantity = 1) => {
    setItems((prev) => {
      const existingIdx = prev.findIndex(
        (it) => it.productId === product.id && it.variantId === (variant ? variant.id : null)
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        return updated;
      }

      const price = variant ? Number(variant.sellingPrice) : Number(product.sellingPrice);
      const mrp = variant ? Number(variant.mrp) : Number(product.mrp);

      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant ? variant.id : null,
          variantName: variant ? variant.variantName : product.unit,
          name: product.name,
          sku: variant ? variant.sku : product.sku,
          barcode: variant ? variant.barcode : product.barcode,
          sellingPrice: price,
          mrp: mrp,
          discountPercent: product.discountPercent,
          gstRate: product.gstRate || 5,
          unit: variant ? variant.variantName : product.unit,
          quantity: quantity,
          product,
        },
      ];
    });
  };

  const updateQuantity = (productId, variantId, qty) => {
    if (qty <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    setItems((prev) =>
      prev.map((it) =>
        it.productId === productId && it.variantId === variantId ? { ...it, quantity: qty } : it
      )
    );
  };

  const removeFromCart = (productId, variantId = null) => {
    setItems((prev) => prev.filter((it) => !(it.productId === productId && it.variantId === variantId)));
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
    setCouponDiscount(0);
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const isInWishlist = (productId) => wishlist.includes(productId);

  // Calculations
  const subtotal = items.reduce((acc, it) => acc + it.sellingPrice * it.quantity, 0);
  const totalMrp = items.reduce((acc, it) => acc + it.mrp * it.quantity, 0);
  const itemSavings = Math.max(0, totalMrp - subtotal);
  const taxTotal = items.reduce(
    (acc, it) => acc + ((it.sellingPrice * it.quantity * (it.gstRate || 5)) / 100),
    0
  );
  const deliveryFee = subtotal === 0 ? 0 : subtotal >= 500 ? 0 : 40;
  const grandTotal = Math.max(0, Math.round((subtotal - couponDiscount + taxTotal + deliveryFee) * 100) / 100);
  const totalCount = items.reduce((acc, it) => acc + it.quantity, 0);

  const applyCoupon = async (code) => {
    try {
      const res = await validateCoupon({ code, cartTotal: subtotal });
      if (res.data.success) {
        setAppliedCoupon(res.data.coupon);
        setCouponDiscount(res.data.discountAmount);
        return { success: true, message: res.data.message };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Invalid coupon' };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        wishlist,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
        appliedCoupon,
        couponDiscount,
        applyCoupon,
        removeCoupon,
        subtotal: Math.round(subtotal * 100) / 100,
        totalMrp: Math.round(totalMrp * 100) / 100,
        itemSavings: Math.round(itemSavings * 100) / 100,
        taxTotal: Math.round(taxTotal * 100) / 100,
        deliveryFee,
        grandTotal,
        totalCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
