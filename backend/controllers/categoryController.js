module.exports = (models) => {
  const { Category, Product } = models;

  return {
    async getAllCategories(req, res) {
      try {
        const categories = await Category.findAll({
          include: [{ model: Product, as: 'products', attributes: ['id'] }],
          order: [['id', 'ASC']]
        });

        const formatted = categories.map(c => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          icon: c.icon,
          image: c.image,
          productCount: c.products ? c.products.length : 0,
        }));

        return res.json({ success: true, count: formatted.length, categories: formatted });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async createCategory(req, res) {
      try {
        const { name, slug, description, icon, image } = req.body;
        const newCat = await Category.create({
          name,
          slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          description,
          icon: icon || 'ShoppingBag',
          image,
        });
        return res.status(201).json({ success: true, category: newCat });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
