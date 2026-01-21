const express = require("express");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const { protect } = require("./middleware/authMiddleware");

const app = express();

// connect to database
connectDB();

// middleware
app.use(express.json());

// auth routes
app.use("/api/auth", authRoutes);

// ticket routes
app.use("/api/tickets", ticketRoutes);

// protected test route
app.get("/api/protected", protect, (req, res) => {
  res.json({
    message: "Access granted to protected route",
    user: req.user
  });
});

// root test route
app.get("/", (req, res) => {
  res.send("Backend server is running");
});

// start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
