const express = require("express");
const router = express.Router();
const commentsController = require("../controllers/commentsController");
const { verifyToken } = require("../middleware/auth");

router.post("/", verifyToken, commentsController.createComment);
router.get("/", verifyToken, commentsController.getComments);        
router.delete("/:id", verifyToken, commentsController.deleteComment);
module.exports = router;