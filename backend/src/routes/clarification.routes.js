const express = require("express");
const router = express.Router();

const {
    submitClientAnswers
} = require("../controllers/clarification.controller");

const optionalAuth = require("../middleware/optionalAuth.middleware");

// Both guests and logged-in users can submit answers
router.post("/:id/answers", optionalAuth, submitClientAnswers);

module.exports = router;
