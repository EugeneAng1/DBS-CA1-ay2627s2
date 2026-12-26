const dashboardModel = require("../models/dashboardModel");
// Get dashboard summary data for sales orders
async function getDashboard(req, res) {
  try {
    const rows = await dashboardModel.getSummary(req.query, req.query.groupBy || "detail");
    const [totals] = await dashboardModel.getSummary(req.query, "all");
    return res.status(200).json({ rows, totals: totals || null });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
}

module.exports = { getDashboard };
