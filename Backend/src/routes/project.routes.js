const express = require("express");
const router = express.Router();

const {
    getProjectById
} = require("../controllers/project.controller");

router.get("/:id", getProjectById);

module.exports = router;