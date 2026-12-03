module.exports = (models) => {
  const { Coupon } = models;

  return {
    async getAllCoupons(req, res) {
      try {
        const coupons = await Coupon.findAll({ where: { isActive: true }, order: [['minOrderValue', 'ASC']] });
        return res.json({ success: true, count: coupons.length, coupons });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async validateCoupon(req, res) {
      try {
        const { code, cartTotal = 0 } = req.body;
        const coupon = await Coupon.findOne({ where: { code: code.toUpperCase(), isActive: true } });

        if (!coupon) {
          return res.status(404).json({ success: false, message: 'Invalid coupon code.' });
        }

        const total = Number(cartTotal);
        if (total < Number(coupon.minOrderValue)) {
          return res.status(400).json({
            success: false,
            message: `Coupon '${code}' requires a minimum cart value of ₹${coupon.minOrderValue}. Current cart: ₹${total}`
          });
        }

        let discount = 0;
        if (coupon.discountType === 'PERCENT') {
          discount = (total * Number(coupon.discountValue)) / 100;
          if (Number(coupon.maxDiscount) > 0 && discount > Number(coupon.maxDiscount)) {
            discount = Number(coupon.maxDiscount);
          }
        } else {
          discount = Number(coupon.discountValue);
        }

        return res.json({
          success: true,
          message: `Coupon '${coupon.code}' applied! You save ₹${discount}`,
          coupon,
          discountAmount: Math.round(discount * 100) / 100,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
