const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewsController");
const { verifyToken } = require("../middleware/auth");

router.get("/", verifyToken, reviewController.getReviews);
module.exports = router;