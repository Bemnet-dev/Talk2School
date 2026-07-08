// app.js

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const betterAuthRoutes = require("./routes/betterAuthRoutes").default;
const paymentRoutes = require("./routes/paymentRoutes");
const webhookRoutes = require("./routes/webhookRoutes");
const schoolDataRoutes = require("./routes/schoolDataRoutes");
const classRoutes = require("./routes/classRoutes");
const materialsRoutes = require("./routes/materialRoutes");
const taskRoutes = require("./routes/taskRoutes");
const chatRoutes = require("./routes/chatRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const gradeRoutes = require("./routes/gradeRoutes");
const calendarRoutes = require("./routes/calendarRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const schoolRoutes = require("./routes/schoolRoutes");

// Mobile backend routes
// const studentAuthRoutes = require("./routes/studentAuthRoutes");
const mobileAuthRoutes = require("./routes/mobile/auth");

const app = express();

// Enable CORS
app.use(cors());

// Stripe needs raw body for webhooks: mount this BEFORE express.json()
app.use(
  "/api/webhook",
  express.raw({ type: "application/json" }),
  webhookRoutes
);

// Parse JSON body for other routes (after webhook raw parser)
app.use(express.json());

// Mount API routes
app.use("/api/auth", authRoutes);
app.use(betterAuthRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api", schoolDataRoutes);
app.use("/api", classRoutes);
app.use("/api/materials", materialsRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api", gradeRoutes);
app.use("/api", calendarRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api", schoolRoutes);

// Mobile API routes
// app.use("/api/mobile/student-auth", studentAuthRoutes);
app.use("/api/mobile/auth", mobileAuthRoutes);

// Health check
app.get("/", (req, res) => {
  res.send("Unified Backend API for Website and Mobile");
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: "Internal server error" });
});

module.exports = app;
