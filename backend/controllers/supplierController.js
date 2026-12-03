module.exports = (models) => {
  const { Supplier, Purchase, PurchaseItem, Product } = models;

  return {
    async getAllSuppliers(req, res) {
      try {
        const suppliers = await Supplier.findAll({
          include: [{ model: Purchase, as: 'purchases', attributes: ['id', 'poNumber', 'totalAmount', 'purchaseDate', 'paymentStatus'] }],
          order: [['name', 'ASC']]
        });
        return res.json({ success: true, count: suppliers.length, suppliers });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async createSupplier(req, res) {
      try {
        const { name, contactPerson, phone, email, gstin, address, city, state, paymentTerms } = req.body;
        const sup = await Supplier.create({
          name,
          contactPerson: contactPerson || name,
          phone,
          email,
          gstin: gstin || '36AAACT0000A1Z0',
          address: address || 'Hyderabad',
          city: city || 'Hyderabad',
          state: state || 'Telangana',
          paymentTerms: paymentTerms || 'Net 30',
          balanceDue: 0,
        });
        return res.status(201).json({ success: true, supplier: sup });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async getAllPurchases(req, res) {
      try {
        const purchases = await Purchase.findAll({
          include: [
            { model: Supplier, as: 'supplier' },
            { model: PurchaseItem, as: 'items', include: [{ model: Product, as: 'product' }] }
          ],
          order: [['purchaseDate', 'DESC']]
        });
        return res.json({ success: true, count: purchases.length, purchases });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async createPurchaseOrder(req, res) {
      try {
        const { supplierId, items, notes } = req.body;
        const sup = await Supplier.findByPk(supplierId);
        if (!sup) return res.status(404).json({ success: false, message: 'Supplier not found' });

        let totalAmount = 0;
        let gstAmount = 0;

        for (const item of items) {
          const qty = Number(item.quantity);
          const price = Number(item.unitPrice);
          const lineTotal = qty * price;
          const gst = (lineTotal * (Number(item.gstRate) || 5)) / 100;
          totalAmount += lineTotal;
          gstAmount += gst;
        }

        const po = await Purchase.create({
          poNumber: `PO-${Date.now().toString().slice(-8)}`,
          supplierId,
          purchaseDate: new Date().toISOString().split('T')[0],
          totalAmount: totalAmount + gstAmount,
          gstAmount,
          status: 'RECEIVED',
          paymentStatus: 'PAID',
          notes,
        });

        for (const it of items) {
          await PurchaseItem.create({
            purchaseId: po.id,
            productId: it.productId,
            quantity: it.quantity,
            unitPrice: it.unitPrice,
            gstRate: it.gstRate || 5,
            totalAmount: Number(it.quantity) * Number(it.unitPrice),
          });

          // Inward stock increment
          const prod = await Product.findByPk(it.productId);
          if (prod) {
            await prod.increment('stock', { by: it.quantity });
          }
        }

        return res.status(201).json({ success: true, message: 'Purchase Order created and stock inwarded successfully.', purchase: po });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async recordSupplierPayment(req, res) {
      try {
        const { amount, paymentMode = 'BANK_TRANSFER', notes } = req.body;
        const supplier = await Supplier.findByPk(req.params.id);
        if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found' });

        const newBal = Math.max(0, Number(supplier.balanceDue) - Number(amount));
        await supplier.update({ balanceDue: newBal });

        return res.json({
          success: true,
          message: `Payment of ₹${amount} recorded for ${supplier.name}. Remaining balance: ₹${newBal}`,
          supplier,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
