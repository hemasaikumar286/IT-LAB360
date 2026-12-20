require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const { testConnection } = require("./config/db");

const laboratoryRoutes = require("./routes/laboratoryRoutes");
const equipmentRoutes = require("./routes/equipmentRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const usersRoutes = require("./routes/userRoutes");

const app = express();
const authRoutes = require("./routes/authRoutes");

const {
  authenticateToken
} = require("./middleware/authMiddleware");

app.use(helmet());

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

app.use("/api/laboratories", laboratoryRoutes);
app.use("/api/equipment", equipmentRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/users", usersRoutes);
// Public authentication route
app.use("/api/auth", authRoutes);

// Protected API routes
app.use("/api/laboratories", authenticateToken, laboratoryRoutes);
app.use("/api/equipment", authenticateToken, equipmentRoutes);
app.use("/api/complaints", authenticateToken, complaintRoutes);
app.use("/api/users", authenticateToken, usersRoutes);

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