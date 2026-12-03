module.exports = (models) => {
  const { Banner } = models;

  return {
    async getAllBanners(req, res) {
      try {
        const { position } = req.query;
        const whereClause = { isActive: true };
        if (position) whereClause.position = position;

        const banners = await Banner.findAll({
          where: whereClause,
          order: [['sortOrder', 'ASC'], ['createdAt', 'DESC']]
        });
        return res.json({ success: true, count: banners.length, banners });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async createBanner(req, res) {
      try {
        const { title, subtitle, tag, discount, link, imageUrl, position, sortOrder } = req.body;
        if (!title || !imageUrl) {
          return res.status(400).json({ success: false, message: 'Title and imageUrl are required.' });
        }

        const banner = await Banner.create({
          title,
          subtitle,
          tag: tag || 'SPECIAL OFFER',
          discount: discount || 'UP TO 40% OFF',
          link: link || '/category/all',
          imageUrl,
          position: position || 'hero',
          sortOrder: Number(sortOrder) || 0,
          isActive: true,
        });

        return res.status(201).json({ success: true, message: 'Offer banner created successfully!', banner });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async deleteBanner(req, res) {
      try {
        const banner = await Banner.findByPk(req.params.id);
        if (!banner) return res.status(404).json({ success: false, message: 'Banner not found' });
        await banner.destroy();
        return res.json({ success: true, message: 'Banner deleted successfully' });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
