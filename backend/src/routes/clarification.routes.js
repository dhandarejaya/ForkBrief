
const express = require("express");
const router = express.Router();

const {
    submitClientAnswers
} = require("../controllers/clarification.controller");

const protect = require("../middleware/auth.middleware");

router.post("/:id/answers", protect, submitClientAnswers);

module.exports = router;
