const reviewModel = require("../models/reviewsModel"); // must match your actual filename

async function getReviews(req, res) {
    try {
    const memberId = req.user.id;
    const reviews = await reviewModel.getReviews(memberId);
    res.json(reviews);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

module.exports = {
  getReviews,
};