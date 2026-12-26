const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboardController");
const { verifyToken } = require("../middleware/auth"); // verify the Token

function requireAdmin(req, res, next) {
  const role = req.user?.role ?? res.locals.role;
  if (Number(role) !== 1) {
    return res.status(403).json({ message: "Admins only." });
  }
  next();
}
//To get dashboard for salesOrderSummary
router.get("/salesOrderSummary", verifyToken, requireAdmin, dashboardController.getDashboard);
module.exports = router;