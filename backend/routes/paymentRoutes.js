const express = require("express");
const router = express.Router();
const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

router.post("/create-checkout-session", async (req, res) => {
  const { email, schoolName, phoneNumber, description, password } = req.body;

  if (!email || !schoolName || !phoneNumber || !description || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "etb",
            product_data: { name: "School Registration" },
            unit_amount: 1000000, // 10,000 ETB in cents
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.CLIENT_URL}/register-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/cancel`,
      metadata: {
        email,
        schoolName,
        phoneNumber,
        description,
        password, // Note: In production, never store plain passwords!
      },
    });

    return res.status(200).json({ url: session.url });
  } catch (error) {
    console.error("Stripe error:", error);
    return res.status(500).json({
      error: error.message || "Failed to create payment session",
    });
  }
});

module.exports = router;
