import express from 'express';
import Product from '../models/Product.js';
import Activity from '../models/Activity.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products (with pagination, sorting, filtering)
router.get('/', protect, async (req, res) => {
  try {
    const pageSize = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;

    // Build query
    const keyword = req.query.keyword
      ? {
          name: {
            $regex: req.query.keyword,
            $options: 'i',
          },
        }
      : {};

    const qCategory = req.query.category ? { category: req.query.category } : {};
    const qStatus = req.query.status ? { status: req.query.status } : {};

    const sortField = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    const query = { ...keyword, ...qCategory, ...qStatus };

    const count = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort({ [sortField]: sortOrder })
      .limit(pageSize)
      .skip(pageSize * (page - 1))
      .populate('createdBy', 'name');

    res.json({ products, page, pages: Math.ceil(count / pageSize), total: count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/products/:id
// @desc    Get product by id
router.get('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('createdBy', 'name email');
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/products
// @desc    Create a product
router.post('/', protect, async (req, res) => {
  try {
    const { name, sku, price, stock, category, status, image } = req.body;

    const product = new Product({
      name,
      sku,
      price,
      stock,
      category,
      status,
      image,
      createdBy: req.user._id,
    });

    const createdProduct = await product.save();

    await Activity.create({
      user: req.user._id,
      product: createdProduct._id,
      action: 'CREATED_PRODUCT',
      details: `Created new product: ${product.name} (SKU: ${product.sku})`,
    });

    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/products/:id
// @desc    Update a product
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, sku, price, stock, category, status, image } = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
      product.name = name || product.name;
      product.sku = sku || product.sku;
      product.price = price !== undefined ? price : product.price;
      product.stock = stock !== undefined ? stock : product.stock;
      product.category = category || product.category;
      product.status = status || product.status;
      product.image = image || product.image;

      const updatedProduct = await product.save();

      await Activity.create({
        user: req.user._id,
        product: updatedProduct._id,
        action: 'UPDATED_PRODUCT',
        details: `Updated product details for ${updatedProduct.name}`,
      });

      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete a product
router.delete('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      const productName = product.name;
      await product.deleteOne();

      await Activity.create({
        user: req.user._id,
        action: 'DELETED_PRODUCT',
        details: `Deleted product: ${productName}`,
      });

      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
