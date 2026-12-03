const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadsDir = path.resolve(__dirname, '../uploads');
const productsDir = path.join(uploadsDir, 'products');
const bannersDir = path.join(uploadsDir, 'banners');

[uploadsDir, productsDir, bannersDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Multer storage for product images
const productStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, productsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
    cb(null, `prod_${Date.now()}_${cleanName}${ext}`);
  }
});

// Multer storage for banner images
const bannerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, bannersDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
    cb(null, `banner_${Date.now()}_${cleanName}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPEG, PNG, WEBP, GIF, SVG) are allowed!'), false);
  }
};

const uploadProduct = multer({
  storage: productStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter,
});

const uploadBanner = multer({
  storage: bannerStorage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
  fileFilter,
});

module.exports = (models) => {
  const { Product, Banner } = models;

  return {
    uploadProductMiddleware: uploadProduct.single('image'),
    uploadBannerMiddleware: uploadBanner.single('image'),

    async handleProductUpload(req, res) {
      try {
        if (!req.file) {
          return res.status(400).json({ success: false, message: 'No image file uploaded.' });
        }

        const relativeUrl = `/uploads/products/${req.file.filename}`;
        const productId = req.body.productId;

        let updatedProduct = null;
        if (productId) {
          const product = await Product.findByPk(productId);
          if (product) {
            await product.update({ image: relativeUrl });
            updatedProduct = product;
          }
        }

        return res.json({
          success: true,
          message: 'Product image uploaded successfully!',
          imageUrl: relativeUrl,
          filename: req.file.filename,
          size: req.file.size,
          mimetype: req.file.mimetype,
          product: updatedProduct,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async handleBannerUpload(req, res) {
      try {
        if (!req.file) {
          return res.status(400).json({ success: false, message: 'No banner image file uploaded.' });
        }

        const relativeUrl = `/uploads/banners/${req.file.filename}`;
        return res.json({
          success: true,
          message: 'Banner image uploaded successfully!',
          bannerUrl: relativeUrl,
          filename: req.file.filename,
          size: req.file.size,
          mimetype: req.file.mimetype,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    // Base64 upload support for webcam/camera captures
    async handleBase64Upload(req, res) {
      try {
        const { base64Data, type = 'product', productId } = req.body;
        if (!base64Data) {
          return res.status(400).json({ success: false, message: 'base64Data is required' });
        }

        const matches = base64Data.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
        if (!matches || matches.length !== 3) {
          return res.status(400).json({ success: false, message: 'Invalid base64 image data' });
        }

        const ext = matches[1];
        const dataBuffer = Buffer.from(matches[2], 'base64');
        const targetFolder = type === 'banner' ? bannersDir : productsDir;
        const fileName = `${type}_cam_${Date.now()}.${ext}`;
        const filePath = path.join(targetFolder, fileName);

        fs.writeFileSync(filePath, dataBuffer);

        const relativeUrl = `/uploads/${type === 'banner' ? 'banners' : 'products'}/${fileName}`;

        if (productId && type === 'product') {
          const product = await Product.findByPk(productId);
          if (product) {
            await product.update({ image: relativeUrl });
          }
        }

        return res.json({
          success: true,
          message: 'Image uploaded successfully from camera/data!',
          imageUrl: relativeUrl,
          filename: fileName,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
