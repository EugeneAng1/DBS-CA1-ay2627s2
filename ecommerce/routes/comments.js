const express = require("express");
const router = express.Router();
const commentsController = require("../controllers/commentsController");
const { verifyToken } = require("../middleware/auth");

// Create Comment
router.post("/", verifyToken, commentsController.createComments);
// Retrieve Comments for a particular review
router.get("/:reviewId", verifyToken, commentsController.getComments);
// Delete Comment
router.delete("/:commentId", verifyToken, commentsController.deleteComments);
module.exports = router;