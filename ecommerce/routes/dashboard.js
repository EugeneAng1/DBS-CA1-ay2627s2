const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboardController");

router.post("/", verifyToken, dashboardController.createDashboard);
router.get("/", verifyToken, reviewController.getDashboard);
router.put("/:id", verifyToken, reviewController.updateDashboard);
router.delete("/:id", verifyToken, reviewController.deleteDashboard);
module.exports = router;