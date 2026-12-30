const express = require("express");
const router = express.Router();

const {
    analyzeNewProject
} = require("../controllers/analysis.controller");

const optionalAuth = require("../middleware/optionalAuth.middleware");

// Both guests and logged-in users can analyze
router.post("/", optionalAuth, analyzeNewProject);

module.exports = router;
