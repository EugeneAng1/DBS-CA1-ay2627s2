const commentsModel = require("../models/commentsModel");

async function createComments(req, res) {
  try {
    const { reviewId, commentText, parentCommentId } = req.body;
    const commentId = await commentsModel.createComments({
      memberId: req.user.id, reviewId, commentText, parentCommentId,
    });
    res.status(201).json({ success: true, message: "Comment posted.", commentId });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

async function getComments(req, res) {
  try {
    const comments = await commentsModel.getComments({
      reviewId: req.params.reviewId, memberId: req.user.id,
    });
    res.json({ success: true, comments });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

async function deleteComments(req, res) {
  try {
    await commentsModel.deleteComments({ memberId: req.user.id, commentId: req.params.commentId });
    res.json({ success: true, message: "Comment deleted." });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

module.exports = { createComments, getComments, deleteComments };