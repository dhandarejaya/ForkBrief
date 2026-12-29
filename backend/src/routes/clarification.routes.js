const express = require("express");
const router = express.Router();

const {
    submitClientAnswers
} = require("../controllers/clarification.controller");

router.post("/:id/answers", submitClientAnswers);

module.exports = router;