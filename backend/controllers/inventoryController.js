const { Op } = require('sequelize');

module.exports = (models) => {
  const { Product, Category, Inventory, StockMovement, Branch } = models;

  return {
    async getInventorySummary(req, res) {
      try {
        const products = await Product.findAll({
          include: [{ model: Category, as: 'category' }],
          order: [['stock', 'ASC']]
        });

        let totalStockUnits = 0;
        let totalValuation = 0;
        let lowStockCount = 0;
        let outOfStockCount = 0;
        const lowStockItems = [];

        products.forEach(p => {
          const s = Number(p.stock);
          const cost = Number(p.purchasePrice);
          totalStockUnits += s;
          totalValuation += s * cost;

          if (s === 0) {
            outOfStockCount++;
            lowStockItems.push(p);
          } else if (s <= 25) {
            lowStockCount++;
            lowStockItems.push(p);
          }
        });

        return res.json({
          success: true,
          summary: {
            totalProducts: products.length,
            totalStockUnits,
            totalValuation: Math.round(totalValuation * 100) / 100,
            lowStockCount,
            outOfStockCount,
          },
          products,
          lowStockItems: lowStockItems.slice(0, 15),
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async adjustStock(req, res) {
      try {
        const { productId, adjustmentType, quantity, reason, notes } = req.body;
        const prod = await Product.findByPk(productId);
        if (!prod) return res.status(404).json({ success: false, message: 'Product not found' });

        const qty = Number(quantity);
        let newStock = Number(prod.stock);

        if (adjustmentType === 'ADD') {
          newStock += qty;
        } else if (adjustmentType === 'SUBTRACT') {
          newStock = Math.max(0, newStock - qty);
        } else if (adjustmentType === 'SET') {
          newStock = qty;
        }

        await prod.update({ stock: newStock });

        await StockMovement.create({
          productId: prod.id,
          movementType: adjustmentType === 'ADD' ? 'IN' : 'ADJUSTMENT',
          quantity: qty,
          reason: `${reason || 'Manual Adjustment'}: ${notes || ''}`,
          createdBy: req.user ? req.user.username : 'Store Manager',
        });

        return res.json({
          success: true,
          message: `Stock for ${prod.name} successfully updated to ${newStock} units.`,
          currentStock: newStock,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async transferStock(req, res) {
      try {
        const { productId, fromBranchId, toBranchId, quantity, notes } = req.body;
        const prod = await Product.findByPk(productId);
        if (!prod) return res.status(404).json({ success: false, message: 'Product not found' });

        const qty = Number(quantity);
        if (prod.stock < qty) {
          return res.status(400).json({ success: false, message: 'Insufficient stock in originating store.' });
        }

        await StockMovement.create({
          productId: prod.id,
          movementType: 'TRANSFER',
          quantity: qty,
          reason: `Branch transfer from #${fromBranchId || 1} to #${toBranchId || 2}. Notes: ${notes || ''}`,
          createdBy: req.user ? req.user.username : 'Logistics Manager',
        });

        return res.json({
          success: true,
          message: `Stock transfer of ${qty} units processed successfully.`,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async getStockMovements(req, res) {
      try {
        const movements = await StockMovement.findAll({
          include: [{ model: Product, as: 'product', attributes: ['name', 'sku', 'unit'] }],
          order: [['createdAt', 'DESC']],
          limit: 100,
        });
        return res.json({ success: true, count: movements.length, movements });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
