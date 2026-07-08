// import { supabase } from "../supabaseClient.js";
const supabase = require("../supabaseClient");
const { db, admin } = require("../utils/firebaseAdmin"); // Add this import

// Send a message
const sendMessage = async (req, res) => {
  try {
    const {
      content,
      sender_id,
      receiver_id,
      sender_type,
      school_id,
      class_id,
      section_id,
    } = req.body;

    if (!content || !sender_id || !receiver_id || !sender_type) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const { data, error } = await supabase
      .from("chat_messages")
      .insert([
        {
          content,
          sender_id,
          receiver_id,
          sender_type,
          school_id,
          class_id,
          section_id,
        },
      ])
      .select();

    if (error) return res.status(500).json({ error: error.message });

    // --- FCM Notification Logic ---
    if (sender_type === "student") {
      try {
        // receiver_id is teacherId or teacher email
        const teacherId = receiver_id;
        // Fetch all device tokens for this teacher
        const tokensSnap = await db
          .collection("users")
          .doc(teacherId)
          .collection("deviceTokens")
          .get();
        const tokens = tokensSnap.docs.map((doc) => doc.id);

        if (tokens.length > 0) {
          const message = {
            notification: {
              title: "New message from parent",
              body: "You have a new message waiting in the chat.",
            },
            tokens,
          };
          const response = await admin.messaging().sendMulticast(message);
          console.log(
            `FCM sent to teacher ${teacherId}:`,
            response.successCount,
            "success,",
            response.failureCount,
            "failure"
          );
        } else {
          console.log(`No FCM tokens found for teacher ${teacherId}`);
        }
      } catch (notifyErr) {
        console.error("Error sending FCM notification:", notifyErr);
      }
    }
    // --- End FCM Notification Logic ---

    res.status(200).json({ message: "Message sent", data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get conversation between two users
const getConversation = async (req, res) => {
  try {
    const { user1, user2 } = req.params;
    const { school_id, class_id, section_id } = req.query;

    const { data, error } = await supabase
      .from("chat_messages")
      .select("*")
      .or(
        `and(sender_id.eq.${user1},receiver_id.eq.${user2}),and(sender_id.eq.${user2},receiver_id.eq.${user1})`
      )
      .eq("school_id", school_id)
      .eq("class_id", class_id)
      .eq("section_id", section_id)
      .order("created_at", { ascending: true });

    if (error) return res.status(500).json({ error: error.message });

    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update a message
const updateMessage = async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;

  const { data, error } = await supabase
    .from("chat_messages")
    .update({ content })
    .eq("id", id)
    .select();

  if (error) return res.status(500).json({ error: error.message });

  res.status(200).json({ message: "Message updated", data });
};

// Delete a message
const deleteMessage = async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase.from("chat_messages").delete().eq("id", id);

  if (error) return res.status(500).json({ error: error.message });

  res.status(200).json({ message: "Message deleted" });
};

module.exports = {
  sendMessage,
  getConversation,
  updateMessage,
  deleteMessage,
};
