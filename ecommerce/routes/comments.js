const express = require("express");
const router = express.Router();
const commentsController = require("../controllers/commentsController");
const { verifyToken } = require("../middleware/auth");

// Create Comment
router.post("/create", verifyToken, commentsController.createComments);
// Retrieve Comments for a particular review
router.get("/:reviewId", verifyToken, commentsController.getComments);
// Delete Comment
router.delete("/delete", verifyToken, commentsController.deleteComments);
module.exports = router;