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

// SECURITY
app.use(helmet());

// CORS
const allowedOrigins = [
  "http://localhost:5173",
  "https://it-lab-360-hsk.vercel.app",
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  }
}));

app.use(express.json());

// PUBLIC AUTHENTICATION
app.use("/api/auth", authRoutes);

// PROTECTED ROUTES
app.use("/api/laboratories", authenticateToken, laboratoryRoutes);
app.use("/api/equipment", authenticateToken, equipmentRoutes);
app.use("/api/complaints", authenticateToken, complaintRoutes);
app.use("/api/users", authenticateToken, usersRoutes);

// HOME
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to IT LAB360 - SRGEC",
    status: "Backend Running"
  });
});

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "IT LAB360 API is healthy"
  });
});

// UNKNOWN API ROUTES
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found"
  });
});

// SERVER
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