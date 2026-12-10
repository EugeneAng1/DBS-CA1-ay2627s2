const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewsController");
const { verifyToken } = require("../middleware/auth");

router.post("/", verifyToken, reviewController.createReview);
router.get("/", verifyToken, reviewController.getReviews);
router.put("/:id", verifyToken, reviewController.updateReview);
router.delete("/:id", verifyToken, reviewController.deleteReview);
module.exports = router;