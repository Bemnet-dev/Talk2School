const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");

// POST /api/notifications/store-token
router.post("/store-token", notificationController.storeDeviceToken);

module.exports = router;
