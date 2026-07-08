const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
const admin = require("../config/firebase");
const { createDefaultClassesForUserId } = require("./classController");

exports.createCheckoutSession = async (req, res) => {
  const { schoolName, email, phoneNumber, password, description } = req.body;

  // Basic validation
  if (!schoolName || !email || !phoneNumber || !password || !description) {
    return res.status(400).json({ error: "All fields are required." });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: "Invalid email format." });
  }
  if (password.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must be at least 6 characters long." });
  }
  if (!/^\d{10,15}$/.test(phoneNumber)) {
    return res.status(400).json({ error: "Invalid phone number format." });
  }

  try {
    // Only create Stripe Checkout session, pass registration data in metadata
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Talk School Membership",
            },
            unit_amount: 100000, // $10
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.CLIENT_URL}/register-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/register-cancel`,
      metadata: {
        schoolName,
        email,
        phoneNumber,
        password,
        description,
      },
    });

    return res.json({ url: session.url });
  } catch (err) {
    console.error("Register/Payment error:", err);
    return res.status(400).json({ error: err.message });
  }
};
