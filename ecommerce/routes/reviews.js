const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewsController");
const { verifyToken } = require("../middleware/auth");

//To get reviews
router.get("/", verifyToken, reviewController.getReviews);
//To create review
router.post("/", verifyToken, reviewController.createReview);
//To getProductReviews
router.get("/product/:productId", verifyToken, reviewController.getProductReviews);
//To updateReview
router.put("/:reviewId", verifyToken, reviewController.updateReview);
//To deleteReview
router.delete("/:reviewId", verifyToken, reviewController.deleteReview);
module.exports = router;