require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const { testConnection } = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const laboratoryRoutes = require("./routes/laboratoryRoutes");
const equipmentRoutes = require("./routes/equipmentRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const usersRoutes = require("./routes/userRoutes");

const { authenticateToken } = require("./middleware/authMiddleware");

const app = express();

app.use(helmet());

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://it-lab-360-hsk.vercel.app",
    "https://it-lab360-hsk.vercel.app/"
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// Public routes
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to IT LAB360 - SRGEC",
    status: "Backend Running"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "IT LAB360 API is healthy"
  });
});

// Authentication route - PUBLIC
app.use("/api/auth", authRoutes);

// Protected routes
app.use("/api/laboratories", authenticateToken, laboratoryRoutes);
app.use("/api/equipment", authenticateToken, equipmentRoutes);
app.use("/api/complaints", authenticateToken, complaintRoutes);
app.use("/api/users", authenticateToken, usersRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
    path: req.originalUrl
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err);

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await testConnection();

    app.listen(PORT, () => {
      console.log(`IT LAB360 server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();