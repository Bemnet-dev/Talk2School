const express = require("express");
const router = express.Router();
const { handleStripeWebhook } = require("../controllers/webhookController");

// Stripe requires the raw body for webhook verification
router.post("/stripe", handleStripeWebhook);

module.exports = router;
