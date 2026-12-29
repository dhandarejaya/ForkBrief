const express = require("express");
const router = express.Router();

const {
    analyzeNewProject
} = require("../controllers/analysis.controller");

router.post("/", analyzeNewProject);

module.exports = router;