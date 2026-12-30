const express = require("express");
const cors = require("cors");

const app = express();

// Import routes
const analysisRoutes = require("./routes/analysis.routes");
const clarificationRoutes = require("./routes/clarification.routes");
const projectRoutes = require("./routes/project.routes");
const authRoutes = require("./routes/auth.routes");

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/analyze", analysisRoutes);
app.use("/api/clarifications", clarificationRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/auth", authRoutes);

// Test routes
app.get("/", (req, res) => {
    res.send("Welcome to ForkBrief Backend!");
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "ForkBrief Backend is running!"
    });
});

module.exports = app;