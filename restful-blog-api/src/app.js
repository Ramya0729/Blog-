require("dotenv").config();
const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/auth.routes");
const postsRoutes = require("./routes/posts.routes");
const commentsRoutes = require("./routes/comments.routes");
const errorMiddleware = require("./middlewares/error.middleware"); // optional

const app = express();

// 🔹 Middlewares
app.use(morgan("dev"));
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*", // ✅ better: restrict to frontend URL if deployed
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// 👇 Root route → login.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/login.html"));
});

// 🔹 API routes (prefix with /api)
app.use("/api/auth", authRoutes);
app.use("/api/posts", postsRoutes);
app.use("/api/comments", commentsRoutes);

// 🔹 Serve static frontend (public folder)
app.use(express.static(path.join(__dirname, "../public")));

// 🔹 Health check (for monitoring / testing)
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "API running successfully 🚀" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// 🔹 Global error handler (optional)
if (errorMiddleware) {
  app.use(errorMiddleware);
}

module.exports = app;
