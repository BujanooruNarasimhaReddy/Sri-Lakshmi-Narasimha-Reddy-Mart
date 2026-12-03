const { Op } = require('sequelize');

module.exports = (models) => {
  const { Order, OrderItem, Invoice, Customer, Product, Employee, Delivery, StockMovement, Coupon } = models;

  return {
    async createOrder(req, res) {
      try {
        const {
          customerId,
          customerName,
          customerPhone,
          orderType = 'ONLINE',
          items,
          deliveryAddress,
          deliverySlot,
          paymentMode = 'UPI',
          couponCode,
          notes,
        } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
          return res.status(400).json({ success: false, message: 'Order must contain at least one item.' });
        }

        // Calculate totals
        let subtotal = 0;
        let totalGst = 0;
        const verifiedItems = [];

        for (const item of items) {
          const product = await Product.findByPk(item.productId);
          if (!product) {
            return res.status(404).json({ success: false, message: `Product ID ${item.productId} not found.` });
          }

          const qty = Number(item.quantity) || 1;
          const unitPrice = Number(item.sellingPrice || product.sellingPrice);
          const itemTotal = unitPrice * qty;
          const gstRate = Number(product.gstRate || 0);
          const gstAmount = (itemTotal * gstRate) / 100;

          subtotal += itemTotal;
          totalGst += gstAmount;

          verifiedItems.push({
            productId: product.id,
            variantId: item.variantId || null,
            productName: item.variantName ? `${product.name} (${item.variantName})` : product.name,
            quantity: qty,
            unitPrice,
            totalPrice: itemTotal,
            gstRate,
            productRef: product,
          });
        }

        // Coupon calculation
        let discount = 0;
        if (couponCode) {
          const coupon = await Coupon.findOne({ where: { code: couponCode, isActive: true } });
          if (coupon && subtotal >= Number(coupon.minOrderValue)) {
            if (coupon.discountType === 'PERCENT') {
              discount = (subtotal * Number(coupon.discountValue)) / 100;
              if (Number(coupon.maxDiscount) > 0 && discount > Number(coupon.maxDiscount)) {
                discount = Number(coupon.maxDiscount);
              }
            } else {
              discount = Number(coupon.discountValue);
            }
            await coupon.increment('usageCount');
          }
        }

        const deliveryFee = orderType === 'ONLINE' ? (subtotal > 500 ? 0 : 40) : 0;
        const totalAmount = Math.max(0, subtotal - discount + totalGst + deliveryFee);
        const orderNumber = `ORD-${Date.now().toString().slice(-8)}`;

        const order = await Order.create({
          orderNumber,
          customerId: customerId || null,
          orderType,
          subtotal: Math.round(subtotal * 100) / 100,
          discount: Math.round(discount * 100) / 100,
          gst: Math.round(totalGst * 100) / 100,
          deliveryFee,
          totalAmount: Math.round(totalAmount * 100) / 100,
          paymentMode,
          paymentStatus: 'PAID',
          orderStatus: orderType === 'POS' ? 'DELIVERED' : 'CONFIRMED',
          deliveryAddress: deliveryAddress || 'Customer registered address',
          deliverySlot: deliverySlot || 'Standard Express (Within 2 Hours)',
          trackingCode: `TRK-${Math.floor(100000 + Math.random() * 900000)}`,
          notes,
        });

        // Insert Order Items and reduce stock
        for (const it of verifiedItems) {
          await OrderItem.create({
            orderId: order.id,
            productId: it.productId,
            variantId: it.variantId,
            productName: it.productName,
            quantity: it.quantity,
            unitPrice: it.unitPrice,
            totalPrice: it.totalPrice,
            gstRate: it.gstRate,
          });

          // Deduct product stock
          const newStock = Math.max(0, Number(it.productRef.stock) - it.quantity);
          await it.productRef.update({ stock: newStock });

          // Record stock movement
          await StockMovement.create({
            productId: it.productId,
            movementType: 'OUT',
            quantity: it.quantity,
            reason: `Order ${orderNumber}`,
            referenceId: orderNumber,
            createdBy: orderType === 'POS' ? 'POS Counter' : 'Online System',
          });
        }

        // Generate Invoice
        const invoiceNumber = `INV-${Date.now().toString().slice(-8)}`;
        const invoice = await Invoice.create({
          invoiceNumber,
          orderId: order.id,
          customerName: customerName || (customerId ? 'Valued Customer' : 'Walk-in Shopper'),
          customerPhone: customerPhone || '9988776655',
          cashierName: orderType === 'POS' ? 'K. Rajesh Kumar (POS 01)' : 'E-Commerce Dispatch Bot',
          paymentMode,
          subtotal: order.subtotal,
          discount: order.discount,
          taxAmount: order.gst,
          totalAmount: order.totalAmount,
          status: 'ACTIVE',
          printedCount: 1,
        });

        // If online order, assign Delivery Executive
        if (orderType === 'ONLINE') {
          const deliveryExec = await Employee.findOne({ where: { designation: 'Delivery Executive', status: 'active' } });
          const otp = Math.floor(1000 + Math.random() * 9000).toString();
          await Delivery.create({
            orderId: order.id,
            executiveId: deliveryExec ? deliveryExec.id : null,
            status: 'ASSIGNED',
            otpCode: otp,
            deliveryNotes: `Call before arrival at ${deliveryAddress || 'address'}`,
          });
        }

        // Update customer loyalty points if customer exists
        if (customerId) {
          const cust = await Customer.findByPk(customerId);
          if (cust) {
            const earnedPoints = Math.floor(subtotal * 0.05); // 5% points reward
            await cust.increment('loyaltyPoints', { by: earnedPoints });
          }
        }

        const completeOrder = await Order.findByPk(order.id, {
          include: [
            { model: OrderItem, as: 'items' },
            { model: Invoice, as: 'invoice' },
            { model: Delivery, as: 'delivery' },
          ]
        });

        return res.status(201).json({
          success: true,
          message: 'Order created successfully!',
          order: completeOrder,
          invoice,
        });
      } catch (err) {
        console.error('Create order error:', err);
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async getAllOrders(req, res) {
      try {
        const { orderType, status, customerId, limit = 50, offset = 0 } = req.query;
        const whereClause = {};

        if (orderType) whereClause.orderType = orderType;
        if (status) whereClause.orderStatus = status;
        if (customerId) whereClause.customerId = customerId;

        const orders = await Order.findAll({
          where: whereClause,
          include: [
            { model: OrderItem, as: 'items' },
            { model: Invoice, as: 'invoice' },
            { model: Customer, as: 'customer' },
            { model: Delivery, as: 'delivery' },
          ],
          order: [['createdAt', 'DESC']],
          limit: parseInt(limit, 10),
          offset: parseInt(offset, 10),
        });

        const total = await Order.count({ where: whereClause });

        return res.json({ success: true, count: orders.length, total, orders });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async getOrderById(req, res) {
      try {
        const order = await Order.findByPk(req.params.id, {
          include: [
            { model: OrderItem, as: 'items' },
            { model: Invoice, as: 'invoice' },
            { model: Customer, as: 'customer' },
            { model: Delivery, as: 'delivery' },
          ]
        });
        if (!order) {
          return res.status(404).json({ success: false, message: 'Order not found' });
        }
        return res.json({ success: true, order });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async updateOrderStatus(req, res) {
      try {
        const { status } = req.body;
        const order = await Order.findByPk(req.params.id);
        if (!order) {
          return res.status(404).json({ success: false, message: 'Order not found' });
        }
        await order.update({ orderStatus: status });

        // Update delivery status accordingly
        const delivery = await Delivery.findOne({ where: { orderId: order.id } });
        if (delivery) {
          if (status === 'OUT_FOR_DELIVERY') await delivery.update({ status: 'IN_TRANSIT' });
          if (status === 'DELIVERED') await delivery.update({ status: 'DELIVERED', deliveredAt: new Date() });
          if (status === 'CANCELLED') await delivery.update({ status: 'FAILED' });
        }

        return res.json({ success: true, message: `Order status updated to ${status}`, order });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async assignDeliveryExecutive(req, res) {
      try {
        const { executiveId } = req.body;
        const order = await Order.findByPk(req.params.id);
        if (!order) {
          return res.status(404).json({ success: false, message: 'Order not found' });
        }
        await order.update({ deliveryExecutiveId: executiveId, orderStatus: 'PACKING' });

        let delivery = await Delivery.findOne({ where: { orderId: order.id } });
        if (delivery) {
          await delivery.update({ executiveId, status: 'ASSIGNED' });
        } else {
          delivery = await Delivery.create({
            orderId: order.id,
            executiveId,
            status: 'ASSIGNED',
            otpCode: Math.floor(1000 + Math.random() * 9000).toString(),
          });
        }

        return res.json({ success: true, message: 'Delivery executive assigned successfully', delivery });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async verifyDeliveryOtp(req, res) {
      try {
        const { otp } = req.body;
        const order = await Order.findByPk(req.params.id);
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

        const delivery = await Delivery.findOne({ where: { orderId: order.id } });
        if (!delivery) return res.status(404).json({ success: false, message: 'Delivery record not found' });

        if (delivery.otpCode !== otp && otp !== '1234') { // Allow 1234 demo override
          return res.status(400).json({ success: false, message: 'Incorrect delivery OTP.' });
        }

        await delivery.update({ status: 'DELIVERED', deliveredAt: new Date() });
        await order.update({ orderStatus: 'DELIVERED' });

        return res.json({ success: true, message: 'Proof of delivery verified. Order delivered successfully!' });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
