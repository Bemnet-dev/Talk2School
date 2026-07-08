const express = require("express");
const {
  sendMessage,
  getConversation,
  updateMessage,
  deleteMessage,
} = require("../controllers/chatController");

const router = express.Router();

router.post("/send", sendMessage);
router.get("/conversation/:user1/:user2", getConversation);
router.put("/update/:id", updateMessage);
router.delete("/delete/:id", deleteMessage);

module.exports = router;
