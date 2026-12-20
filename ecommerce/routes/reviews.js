const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewsController");
const { verifyToken } = require("../middleware/auth");

router.get("/", verifyToken, reviewController.getReviews);
router.post("/", verifyToken, reviewController.createReview);
router.get("/product/:productId", verifyToken, reviewController.getProductReviews);
router.put("/:reviewId", verifyToken, reviewController.updateReview);
router.delete("/:reviewId", verifyToken, reviewController.deleteReview);
module.exports = router;