const express = require("express");
const router = express.Router();
const commentsController = require("../controllers/commentsController");

router.post("/", commentsController.createComment);
router.get("/", commentsController.getComments);        
router.delete("/:id", commentsController.deleteComment);
module.exports = router;