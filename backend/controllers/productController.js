const { Op } = require('sequelize');

module.exports = (models) => {
  const { Product, Category, Brand, ProductVariant, Inventory, Supplier } = models;

  return {
    async getAllProducts(req, res) {
      try {
        const { search, category, brand, isDeal, isFeatured, status, limit, offset, sort } = req.query;
        const whereClause = {};

        if (status) {
          whereClause.status = status;
        } else {
          whereClause.status = 'active';
        }

        if (isDeal === 'true') whereClause.isDeal = true;
        if (isFeatured === 'true') whereClause.isFeatured = true;

        if (search) {
          whereClause[Op.or] = [
            { name: { [Op.like]: `%${search}%` } },
            { sku: { [Op.like]: `%${search}%` } },
            { barcode: { [Op.like]: `%${search}%` } },
            { description: { [Op.like]: `%${search}%` } },
          ];
        }

        const categoryWhere = {};
        if (category) {
          categoryWhere[Op.or] = [
            { slug: category },
            { name: category }
          ];
        }

        const brandWhere = {};
        if (brand) {
          brandWhere.name = brand;
        }

        let order = [['name', 'ASC']];
        if (sort === 'price_asc') order = [['sellingPrice', 'ASC']];
        if (sort === 'price_desc') order = [['sellingPrice', 'DESC']];
        if (sort === 'discount_desc') order = [['discountPercent', 'DESC']];
        if (sort === 'newest') order = [['createdAt', 'DESC']];

        const products = await Product.findAll({
          where: whereClause,
          include: [
            { model: Category, as: 'category', where: category ? categoryWhere : undefined },
            { model: Brand, as: 'brand', where: brand ? brandWhere : undefined },
            { model: ProductVariant, as: 'variants' },
          ],
          order,
          limit: limit ? parseInt(limit, 10) : undefined,
          offset: offset ? parseInt(offset, 10) : undefined,
        });

        const total = await Product.count({ where: whereClause });

        return res.json({
          success: true,
          count: products.length,
          total,
          products,
        });
      } catch (err) {
        console.error('getAllProducts error:', err);
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async getProductById(req, res) {
      try {
        const product = await Product.findByPk(req.params.id, {
          include: [
            { model: Category, as: 'category' },
            { model: Brand, as: 'brand' },
            { model: ProductVariant, as: 'variants' },
          ],
        });
        if (!product) {
          return res.status(404).json({ success: false, message: 'Product not found.' });
        }
        return res.json({ success: true, product });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async getProductByBarcode(req, res) {
      try {
        const { barcode } = req.params;
        // Search in Product barcode or SKU
        let product = await Product.findOne({
          where: {
            [Op.or]: [{ barcode }, { sku: barcode }]
          },
          include: [
            { model: Category, as: 'category' },
            { model: Brand, as: 'brand' },
            { model: ProductVariant, as: 'variants' },
          ]
        });

        // If not found in main product, check variant barcode
        if (!product) {
          const variant = await ProductVariant.findOne({
            where: {
              [Op.or]: [{ barcode }, { sku: barcode }]
            },
            include: [{
              model: Product,
              as: 'product',
              include: [{ model: Category, as: 'category' }]
            }]
          });

          if (variant && variant.product) {
            return res.json({
              success: true,
              isVariant: true,
              variant,
              product: variant.product,
            });
          }
          return res.status(404).json({ success: false, message: `No product found matching barcode ${barcode}` });
        }

        return res.json({ success: true, isVariant: false, product });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async createProduct(req, res) {
      try {
        const {
          name, sku, barcode, brandId, categoryId, description, mrp, purchasePrice,
          sellingPrice, discountPercent, gstRate, stock, unit, expiryDate, mfgDate,
          batchNumber, supplierId, isFeatured, isDeal, variants
        } = req.body;

        const newProduct = await Product.create({
          name,
          sku: sku || `SKU-${Date.now()}`,
          barcode: barcode || `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
          brandId: brandId || null,
          categoryId: categoryId || 1,
          description,
          mrp: mrp || 100,
          purchasePrice: purchasePrice || 70,
          sellingPrice: sellingPrice || 90,
          discountPercent: discountPercent || 10,
          gstRate: gstRate || 5,
          stock: stock || 50,
          unit: unit || '1 kg',
          expiryDate: expiryDate || '2027-12-31',
          mfgDate: mfgDate || '2026-01-01',
          batchNumber: batchNumber || 'BATCH-2026-N',
          supplierId: supplierId || null,
          isFeatured: !!isFeatured,
          isDeal: !!isDeal,
          status: 'active',
        });

        // Add inventory
        await Inventory.create({
          productId: newProduct.id,
          warehouseId: 1,
          batchNumber: newProduct.batchNumber,
          quantity: newProduct.stock,
          expiryDate: newProduct.expiryDate,
          alertThreshold: 20,
          status: 'NORMAL',
        });

        // Add variants if provided
        if (variants && Array.isArray(variants)) {
          for (const v of variants) {
            await ProductVariant.create({
              productId: newProduct.id,
              variantName: v.variantName,
              sku: v.sku || `${newProduct.sku}-${v.variantName}`,
              barcode: v.barcode || `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
              mrp: v.mrp,
              sellingPrice: v.sellingPrice,
              stock: v.stock || 20,
            });
          }
        }

        const created = await Product.findByPk(newProduct.id, {
          include: [{ model: Category, as: 'category' }, { model: ProductVariant, as: 'variants' }]
        });

        return res.status(201).json({ success: true, message: 'Product created successfully', product: created });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async updateProduct(req, res) {
      try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
          return res.status(404).json({ success: false, message: 'Product not found' });
        }
        await product.update(req.body);
        return res.json({ success: true, message: 'Product updated successfully', product });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async deleteProduct(req, res) {
      try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
          return res.status(404).json({ success: false, message: 'Product not found' });
        }
        await product.update({ status: 'discontinued' });
        return res.json({ success: true, message: 'Product marked as discontinued' });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async getLowStockAndExpiry(req, res) {
      try {
        const threshold = 30;
        const lowStock = await Product.findAll({
          where: {
            stock: { [Op.lte]: threshold },
            status: 'active'
          },
          include: [{ model: Category, as: 'category' }],
          limit: 20
        });

        const today = new Date().toISOString().split('T')[0];
        const thirtyDaysLater = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        const expiringSoon = await Product.findAll({
          where: {
            expiryDate: {
              [Op.between]: [today, thirtyDaysLater]
            },
            status: 'active'
          },
          include: [{ model: Category, as: 'category' }],
          limit: 20
        });

        return res.json({
          success: true,
          lowStockCount: lowStock.length,
          expiringSoonCount: expiringSoon.length,
          lowStock,
          expiringSoon,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
