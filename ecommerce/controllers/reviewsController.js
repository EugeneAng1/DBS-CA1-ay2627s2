const reviewModel = require("../models/reviewsModel"); // adjust to your model filename

function getMemberId(req) {
  return (
    req.user?.id ||
    req.user?.member_id ||
    req.memberId ||
    req.body?.memberId ||
    req.body?.member_id ||
    req.query?.memberId ||
    req.query?.member_id
  );
}

async function createReview(req, res) {
  try {
    const memberId = getMemberId(req);
    const { productId, product_id, rating, reviewText, review_text } = req.body;

    const finalProductId = productId ?? product_id;
    const finalReviewText = reviewText ?? review_text;

    const result = await reviewModel.createReview({
      memberId,
      productId: finalProductId,
      rating,
      reviewText: finalReviewText,
    });

    return res.status(201).json({
      message: "Review created successfully.",
      data: result,
    });
  } catch (err) {
    return res.status(400).json({
      error: err.message || "Failed to create review.",
      message: err.message || "Failed to create review.",
    });
  }
}

async function getReviews(req, res) {
  try {
    const memberId = getMemberId(req);
    const reviews = await reviewModel.getReviews(memberId);

    return res.status(200).json({
      reviews,
    });
  } catch (err) {
    return res.status(400).json({
      error: err.message || "Failed to retrieve reviews.",
      message: err.message || "Failed to retrieve reviews.",
    });
  }
}

async function updateReview(req, res) {
  try {
    const memberId = getMemberId(req);
    const reviewId = Number(req.params.id);
    const { rating, reviewText, review_text } = req.body;
    const finalReviewText = reviewText ?? review_text;

    const result = await reviewModel.updateReview({
      memberId,
      reviewId,
      rating,
      reviewText: finalReviewText,
    });

    return res.status(200).json({
      message: "Review updated successfully.",
      data: result,
    });
  } catch (err) {
    return res.status(400).json({
      error: err.message || "Failed to update review.",
      message: err.message || "Failed to update review.",
    });
  }
}

async function deleteReview(req, res) {
  try {
    const memberId = getMemberId(req);
    const reviewId = Number(req.params.id);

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
      error: err.message || "Failed to delete review.",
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