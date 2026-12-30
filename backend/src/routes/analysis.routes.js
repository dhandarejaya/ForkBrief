
const express = require("express");
const router = express.Router();

const {
    analyzeNewProject
} = require("../controllers/analysis.controller");

const protect = require("../middleware/auth.middleware");

// Only logged-in users can analyze and save projects
router.post("/", protect, analyzeNewProject);

module.exports = router;
