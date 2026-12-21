const commentsModel = require("../models/commentsModel");

// Create Comment
async function createComments(req, res) {
  try {
    const { reviewId, commentText, parentCommentId } = req.body;

    // Validate input
    if (!reviewId || !commentText || !commentText.trim()) {
      return res.status(400).json({
        success: false,
        message: "Review ID and comment text are required."
      });
    }

    const commentId = await commentsModel.createComments({
      memberId: req.user.id,
      reviewId,
      commentText: commentText.trim(),
      parentCommentId: parentCommentId || null
    });

    res.status(201).json({
      success: true,
      message: "Comment posted.",
      commentId
    });

  } catch (err) {
    console.error("Create comment error:", err);
    res.status(500).json({
      success: false,
      message: "Unable to create comment."
    });
  }
}

// Retrieve Comments
async function getComments(req, res) {
  try {
    const reviewId = Number(req.params.reviewId);

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID."
      });
    }

    const comments = await commentsModel.getComments({
      reviewId,
      memberId: req.user.id
    });

    res.status(200).json({
      success: true,
      comments
    });

  } catch (err) {
    console.error("Get comments error:", err);
    res.status(500).json({
      success: false,
      message: "Unable to retrieve comments."
    });
  }
}

// Delete Comment
async function deleteComments(req, res) {
  try {
    const commentId = Number(req.params.commentId);

    if (!Number.isInteger(commentId) || commentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID."
      });
    }

    await commentsModel.deleteComments({
      memberId: req.user.id,
      commentId
    });

    res.status(200).json({
      success: true,
      message: "Comment deleted."
    });

  } catch (err) {
    console.error("Delete comment error:", err);
    res.status(500).json({
      success: false,
      message: "Unable to delete comment."
    });
  }
}

module.exports = {
  createComments,
  getComments,
  deleteComments
};