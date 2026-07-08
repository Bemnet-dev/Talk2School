const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
const { db, auth, admin } = require("../utils/firebaseAdmin");
const { createDefaultClassesForUserId } = require("./classController");

// Generate a 6-character school key (excluding confusing characters)
function generateSchoolKey() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

exports.handleStripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET.trim()
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const { email, password, schoolName, phoneNumber, description } =
      session.metadata;

    try {
      // 1. Create Firebase Auth user
      const userRecord = await auth.createUser({
        email,
        password,
        displayName: schoolName,
        phoneNumber: phoneNumber.startsWith("+")
          ? phoneNumber
          : `+${phoneNumber}`,
      });

      const schoolId = userRecord.uid; // Use Firebase UID as schoolId
      const schoolKey = generateSchoolKey(); // Used by students to join the school

      // 2. Save to Firestore under schools/{schoolId}
      await db.collection("schools").doc(schoolId).set({
        uid: schoolId,
        email,
        schoolName,
        phoneNumber,
        description,
        schoolKey,
        paymentStatus: "paid",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // 3. Create default classes using schoolId
      if (typeof createDefaultClassesForUserId === "function") {
        await createDefaultClassesForUserId(schoolId, schoolName);
      }

      console.log(
        `✅ School created: ${schoolId}, Key: ${schoolKey}, Email: ${email}`
      );
    } catch (err) {
      console.error("❌ Firebase error:", err.message);
    }
  }

  res.status(200).json({ received: true });
};
