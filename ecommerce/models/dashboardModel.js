const dashboardModel = require("../models/dashboardModel");

async function getDashboard(req, res) {
  try {
    const memberId = getMemberId(req); 
    const reviewId = req.params.reviewId;

    const dashboard = await dashboardModel.getDashboard({ reviewId, memberId });

    return res.status(200).json({ dashboard });
  } catch (err) {
    return res.status(400).json({
      message: err.message || "Failed to retrieve comments.",
    });
  }
}

module.exports = {
  getDashboard,
};