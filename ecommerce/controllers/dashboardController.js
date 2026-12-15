const commentsModel = require("../models/dashboardModel");

async function getDashboard(req, res) {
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



module.exports = {
  getDashboard,
  
};
