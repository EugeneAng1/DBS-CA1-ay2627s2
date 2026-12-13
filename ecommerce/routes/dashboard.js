const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboardController");
const { verifyToken } = require("../middleware/auth");

router.post("/", verifyToken, dashboardController.createDashboard);
router.get("/", verifyToken, reviewController.getDashboard);
router.put("/:id", verifyToken, reviewController.updateDashboard);
router.delete("/:id", verifyToken, reviewController.deleteDashboard);
module.exports = router;