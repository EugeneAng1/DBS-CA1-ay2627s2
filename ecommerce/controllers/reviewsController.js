const reviewModel = require("../models/reviewsModel"); // must match your actual filename

function getMemberId(req) {
  return req.user?.id; // must match what verifyToken sets
}

async function createReview(req, res) {
  try {
    const memberId = getMemberId(req);
    if (!memberId) {
      return res.status(401).json({ message: "Not authenticated." });
    }

    const { productId, rating, reviewText } = req.body;

    const result = await reviewModel.createReview({
      memberId,
      productId,
      rating,
      reviewText,
    });

    return res.status(201).json({
      message: "Review created successfully.",
      data: result,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message || "Failed to create review.",
    });
  }
}

async function getReviews(req, res) {
  try {
    const memberId = getMemberId(req);
    if (!memberId) {
      return res.status(401).json({ message: "Not authenticated." });
    }

    const reviews = await reviewModel.getReviews(memberId);

    return res.status(200).json({ reviews });
  } catch (err) {
    return res.status(400).json({
      message: err.message || "Failed to retrieve reviews.",
    });
  }
}

async function updateReview(req, res) {
  try {
    const memberId = getMemberId(req);
    if (!memberId) {
      return res.status(401).json({ message: "Not authenticated." });
    }

    const reviewId = req.params.id; // no Number(): let the database validate it
    const { rating, reviewText } = req.body;

    const result = await reviewModel.updateReview({
      memberId,
      reviewId,
      rating,
      reviewText,
    });

    return res.status(200).json({
      message: "Review updated successfully.",
      data: result,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message || "Failed to update review.",
    });
  }
}

async function deleteReview(req, res) {
  try {
    const memberId = getMemberId(req);
    if (!memberId) {
      return res.status(401).json({ message: "Not authenticated." });
    }

    const reviewId = req.params.id; // no Number(): let the database validate it

    const result = await reviewModel.deleteReview({
      memberId,
      reviewId,
    });

    return res.status(200).json({
      message: "Review deleted successfully.",
      data: result,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message || "Failed to delete review.",
    });
  }
}

module.exports = {
  createReview,
  getReviews,
  updateReview,
  deleteReview,
};