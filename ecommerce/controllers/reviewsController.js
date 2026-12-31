const reviewModel = require("../models/reviewsModel"); // must match your actual filename

//To get all the reviews 
async function getReviews(req, res) {
  try {
    res.json(await reviewModel.getReviews(req.user.id));
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}
//To get reviews for single product but not necessary
async function getProductReviews(req, res) {
  try {
    const reviews = await reviewModel.getProductReviews(req.params.productId, req.user.id);
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}
//To createReview 
async function createReview(req, res) {
  try {
    const { productId, rating, reviewText } = req.body;
    const reviewId = await reviewModel.createReview({
      memberId: req.user.id, productId, rating, reviewText,
    });
    res.status(201).json({ success: true, message: "Review created successfully!", reviewId });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}
//To updateReview
async function updateReview(req, res) {
  try {
    const { rating, reviewText } = req.body;
    await reviewModel.updateReview({
      memberId: req.user.id, reviewId: req.params.reviewId, rating, reviewText,
    });
    res.json({ success: true, message: "Review updated successfully!" });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}
//To deleteReview
async function deleteReview(req, res) {
  try {
    await reviewModel.deleteReview({ memberId: req.user.id, reviewId: req.params.reviewId });
    res.json({ success: true, message: "Review and its comments deleted successfully." });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

module.exports = { getReviews, getProductReviews, createReview, updateReview, deleteReview };