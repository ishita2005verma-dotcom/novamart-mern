
import express from 'express';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET reviews for a product
router.get('/:productId', async (req, res, next) => {
  try {
    const reviews = await Review.find({
      product: req.params.productId
    })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;

    const averageRating = totalReviews
      ? reviews.reduce((sum, review) => sum + review.rating, 0) /
        totalReviews
      : 0;

    res.json({
      reviews,
      totalReviews,
      averageRating: Number(averageRating.toFixed(1))
    });
  } catch (error) {
    next(error);
  }
});

// POST a review (login required)
router.post('/', protect, async (req, res, next) => {
  try {
    const { productId, rating, comment } = req.body;

    if (!productId || !rating || !comment) {
      return res.status(400).json({
        message: 'Product, rating and comment are required'
      });
    }

    if (Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({
        message: 'Rating must be between 1 and 5'
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    const review = await Review.create({
      user: req.user._id,
      product: productId,
      rating: Number(rating),
      comment
    });

    const populatedReview = await Review.findById(review._id)
      .populate('user', 'name');

    res.status(201).json(populatedReview);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: 'You have already reviewed this product'
      });
    }

    next(error);
  }
});

export default router;
