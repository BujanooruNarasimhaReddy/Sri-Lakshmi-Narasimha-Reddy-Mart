const { Op } = require('sequelize');

module.exports = (models) => {
  const { Product, ProductVariant, Category, Invoice, Order, OrderItem, Customer, StockMovement, Payment } = models;

  return {
    // Quick barcode / SKU scanner lookup
    async scanBarcode(req, res) {
      try {
        const { barcode } = req.params;
        const code = barcode.trim();

        // 1. Direct product match
        let product = await Product.findOne({
          where: {
            [Op.or]: [{ barcode: code }, { sku: code }],
            status: 'active'
          },
          include: [{ model: Category, as: 'category' }, { model: ProductVariant, as: 'variants' }]
        });

        if (product) {
          return res.json({
            success: true,
            type: 'PRODUCT',
            item: {
              productId: product.id,
              variantId: null,
              name: product.name,
              sku: product.sku,
              barcode: product.barcode,
              mrp: Number(product.mrp),
              sellingPrice: Number(product.sellingPrice),
              discountPercent: Number(product.discountPercent),
              gstRate: Number(product.gstRate),
              unit: product.unit,
              availableStock: Number(product.stock),
              isWeightBased: product.unit.toLowerCase().includes('kg') || product.unit.toLowerCase().includes('g'),
            }
          });
        }

        // 2. Check variant
        const variant = await ProductVariant.findOne({
          where: {
            [Op.or]: [{ barcode: code }, { sku: code }]
          },
          include: [{ model: Product, as: 'product', include: [{ model: Category, as: 'category' }] }]
        });

        if (variant && variant.product) {
          return res.json({
            success: true,
            type: 'VARIANT',
            item: {
              productId: variant.product.id,
              variantId: variant.id,
              name: `${variant.product.name} (${variant.variantName})`,
              sku: variant.sku,
              barcode: variant.barcode,
              mrp: Number(variant.mrp),
              sellingPrice: Number(variant.sellingPrice),
              discountPercent: Number(variant.product.discountPercent),
              gstRate: Number(variant.product.gstRate),
              unit: variant.variantName,
              availableStock: Number(variant.stock),
              isWeightBased: false,
            }
          });
        }

        return res.status(404).json({ success: false, message: `No item found for barcode: ${code}` });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    // Process POS Bill / Sale
    async createSale(req, res) {
      try {
        const {
          customerName = 'Walk-in Customer',
          customerPhone = '9988776655',
          cashierName = 'K. Rajesh Kumar (POS 01)',
          items, // [{ productId, variantId, name, quantity, unitPrice, gstRate, isWeightBased, weightKg }]
          paymentMode = 'UPI', // CASH, UPI, CARD, SPLIT
          splitDetails, // { cashAmount, upiAmount, cardAmount }
          cashTendered = 0,
          discountAmount = 0,
          customerLoyaltyRedeem = 0,
        } = req.body;

        if (!items || !items.length) {
          return res.status(400).json({ success: false, message: 'Cart items cannot be empty.' });
        }

        let subtotal = 0;
        let totalGst = 0;
        const verifiedItems = [];

        for (const item of items) {
          const product = await Product.findByPk(item.productId);
          if (!product) {
            return res.status(404).json({ success: false, message: `Product ${item.name} not found.` });
          }

          const qty = Number(item.quantity) || 1;
          const unitPrice = Number(item.unitPrice || product.sellingPrice);
          const lineTotal = Math.round(unitPrice * qty * 100) / 100;
          const gstRate = Number(item.gstRate !== undefined ? item.gstRate : product.gstRate || 0);
          const lineGst = Math.round(((lineTotal * gstRate) / 100) * 100) / 100;

          subtotal += lineTotal;
          totalGst += lineGst;

          verifiedItems.push({
            productId: product.id,
            variantId: item.variantId || null,
            productName: item.name || product.name,
            quantity: qty,
            unitPrice,
            totalPrice: lineTotal,
            gstRate,
            productRef: product,
          });
        }

        const totalDiscount = Number(discountAmount) + Number(customerLoyaltyRedeem);
        const grandTotal = Math.max(0, Math.round((subtotal - totalDiscount + totalGst) * 100) / 100);
        const changeDue = Math.max(0, Number(cashTendered) - grandTotal);

        const orderNumber = `POS-ORD-${Date.now().toString().slice(-8)}`;
        const invoiceNumber = `SLNM-INV-${Date.now().toString().slice(-6)}`;

        // Create Order
        const order = await Order.create({
          orderNumber,
          orderType: 'POS',
          subtotal,
          discount: totalDiscount,
          gst: totalGst,
          deliveryFee: 0,
          totalAmount: grandTotal,
          paymentMode,
          paymentStatus: 'PAID',
          orderStatus: 'DELIVERED',
          deliveryAddress: 'In-store Counter Checkout',
          deliverySlot: 'Immediate',
        });

        // Create Order Items and update stock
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

          // Stock deduction
          const newStock = Math.max(0, Number(it.productRef.stock) - it.quantity);
          await it.productRef.update({ stock: newStock });

          await StockMovement.create({
            productId: it.productId,
            movementType: 'OUT',
            quantity: it.quantity,
            reason: `POS Sale ${invoiceNumber}`,
            referenceId: invoiceNumber,
            createdBy: cashierName,
          });
        }

        // Create Invoice
        const invoice = await Invoice.create({
          invoiceNumber,
          orderId: order.id,
          customerName,
          customerPhone,
          cashierName,
          paymentMode,
          subtotal,
          discount: totalDiscount,
          taxAmount: totalGst,
          totalAmount: grandTotal,
          cashTendered: Number(cashTendered) || grandTotal,
          changeDue,
          status: 'ACTIVE',
          printedCount: 1,
        });

        // Record Payment
        await Payment.create({
          referenceType: 'ORDER',
          referenceId: invoiceNumber,
          amount: grandTotal,
          paymentMode,
          transactionId: `TXN-${Date.now()}`,
          status: 'SUCCESS',
        });

        // Generate UPI Dynamic Payment String for QR code
        // UPI URI format: upi://pay?pa=<VPA>&pn=<PayeeName>&am=<Amount>&cu=INR&tn=<TxnNote>
        const upiPaymentUri = `upi://pay?pa=slnmart@okhdfcbank&pn=SRI+LAKSHMI+NARASIMHA+MART&am=${grandTotal}&cu=INR&tn=Invoice+${invoiceNumber}`;

        return res.status(201).json({
          success: true,
          message: 'Sale completed successfully!',
          invoice,
          order,
          items: verifiedItems,
          upiPaymentUri,
          receiptSummary: {
            storeName: 'SRI LAKSHMI NARASIMHA MART',
            branch: 'Main Supermarket - KPHB Colony, Hyderabad',
            gstin: '36AAACT9823P1Z9',
            fssai: '13624011000842',
            invoiceNumber,
            date: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
            cashier: cashierName,
            customer: customerName,
            phone: customerPhone,
            items: verifiedItems,
            subtotal,
            discount: totalDiscount,
            gst: totalGst,
            grandTotal,
            paymentMode,
            cashTendered,
            changeDue,
            splitDetails,
          }
        });
      } catch (err) {
        console.error('POS Sale error:', err);
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    // List all invoices
    async getAllInvoices(req, res) {
      try {
        const { search, limit = 50, offset = 0 } = req.query;
        const whereClause = {};

        if (search) {
          whereClause[Op.or] = [
            { invoiceNumber: { [Op.like]: `%${search}%` } },
            { customerName: { [Op.like]: `%${search}%` } },
            { customerPhone: { [Op.like]: `%${search}%` } },
          ];
        }

        const invoices = await Invoice.findAll({
          where: whereClause,
          include: [
            {
              model: Order,
              as: 'order',
              include: [{ model: OrderItem, as: 'items' }]
            }
          ],
          order: [['createdAt', 'DESC']],
          limit: parseInt(limit, 10),
          offset: parseInt(offset, 10),
        });

        const total = await Invoice.count({ where: whereClause });

        return res.json({ success: true, count: invoices.length, total, invoices });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    // Get single invoice for thermal or A4 print
    async getInvoiceByNumber(req, res) {
      try {
        const invoice = await Invoice.findOne({
          where: { invoiceNumber: req.params.invoiceNumber },
          include: [
            {
              model: Order,
              as: 'order',
              include: [{ model: OrderItem, as: 'items' }]
            }
          ]
        });

        if (!invoice) {
          return res.status(404).json({ success: false, message: 'Invoice not found' });
        }

        await invoice.increment('printedCount');

        return res.json({
          success: true,
          invoice,
          storeInfo: {
            name: 'SRI LAKSHMI NARASIMHA MART',
            slogan: 'Fresh Groceries & Supermarket Daily Savings',
            branch: 'Plot 108, Main Road, KPHB Phase 1, Kukatpally, Hyderabad - 500072',
            phone: '+91 98480 12345 / 040-23058899',
            gstin: '36AAACT9823P1Z9',
            fssai: '13624011000842',
            email: 'care@slnmart.com',
          }
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    // Cancel invoice & refund
    async cancelInvoice(req, res) {
      try {
        const { reason = 'Customer returned goods at counter' } = req.body;
        const invoice = await Invoice.findOne({
          where: { invoiceNumber: req.params.invoiceNumber },
          include: [{ model: Order, as: 'order', include: [{ model: OrderItem, as: 'items' }] }]
        });

        if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
        if (invoice.status === 'CANCELLED') {
          return res.status(400).json({ success: false, message: 'Invoice is already cancelled' });
        }

        // Restore stock
        if (invoice.order && invoice.order.items) {
          for (const it of invoice.order.items) {
            const prod = await Product.findByPk(it.productId);
            if (prod) {
              await prod.increment('stock', { by: it.quantity });
              await StockMovement.create({
                productId: it.productId,
                movementType: 'RETURN',
                quantity: it.quantity,
                reason: `Cancelled Invoice ${invoice.invoiceNumber}: ${reason}`,
                referenceId: invoice.invoiceNumber,
                createdBy: 'Manager Override',
              });
            }
          }
        }

        await invoice.update({ status: 'CANCELLED' });
        if (invoice.order) {
          await invoice.order.update({ orderStatus: 'CANCELLED', paymentStatus: 'REFUNDED' });
        }

        return res.json({ success: true, message: 'Invoice cancelled and stock restored to inventory successfully.' });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    // Daily Cash Drawer Reconciliation
    async getDailyCashReconciliation(req, res) {
      try {
        const today = new Date().toISOString().split('T')[0];
        const invoices = await Invoice.findAll({
          where: {
            createdAt: {
              [Op.gte]: new Date(today + 'T00:00:00.000Z')
            },
            status: 'ACTIVE'
          }
        });

        let totalSales = 0;
        let cashSales = 0;
        let upiSales = 0;
        let cardSales = 0;
        let splitSales = 0;

        for (const inv of invoices) {
          const amt = Number(inv.totalAmount);
          totalSales += amt;
          const mode = (inv.paymentMode || '').toUpperCase();
          if (mode === 'CASH') cashSales += amt;
          else if (mode === 'UPI') upiSales += amt;
          else if (mode === 'CARD') cardSales += amt;
          else splitSales += amt;
        }

        return res.json({
          success: true,
          date: today,
          billCount: invoices.length,
          totalSales: Math.round(totalSales * 100) / 100,
          cashSales: Math.round(cashSales * 100) / 100,
          upiSales: Math.round(upiSales * 100) / 100,
          cardSales: Math.round(cardSales * 100) / 100,
          splitSales: Math.round(splitSales * 100) / 100,
          openingCashFloat: 10000.00, // Standard starting drawer float
          expectedCashInDrawer: Math.round((10000.00 + cashSales) * 100) / 100,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
