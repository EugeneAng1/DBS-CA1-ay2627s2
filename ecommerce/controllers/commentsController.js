const commentsModel = require("../models/commentsModel");

function getMemberId(req) {
  return req.user?.id;
}

async function createComments(req, res) {
  try {
    const memberId = getMemberId(req);
    if (!memberId) {
      return res.status(401).json({ message: "Not authenticated." });
    }

    const { reviewId, commentText, parentCommentId } = req.body;

    const result = await commentsModel.createComment({
      memberId,
      reviewId,
      commentText,
      parentCommentId: parentCommentId || null, 
    });

    return res.status(201).json({
      message: "Comment created successfully.",
      data: result,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message || "Failed to create comment.",
    });
  }
}

async function getComments(req, res) {
  try {
    const memberId = getMemberId(req); 
    const reviewId = req.params.reviewId;

    const comments = await commentsModel.getComments({ reviewId, memberId });

    return res.status(200).json({ comments });
  } catch (err) {
    return res.status(400).json({
      message: err.message || "Failed to retrieve comments.",
    });
  }
}

async function deleteComments(req, res) {
  try {
    const memberId = getMemberId(req);
    if (!memberId) {
      return res.status(401).json({ message: "Not authenticated." });
    }

    const commentId = req.params.id;

    const result = await commentsModel.deleteComment({
      memberId,
      commentId,
    });

    return res.status(200).json({
      message: "Comment deleted successfully.",
      data: result,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message || "Failed to delete comment.",
    });
  }
}

module.exports = {
  createComments,
  getComments,
  deleteComments,
};