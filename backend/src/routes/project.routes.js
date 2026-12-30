
const express = require("express");
const router = express.Router();

const {
    getAllProjects,
    getProjectById
} = require("../controllers/project.controller");

// Get all projects
router.get("/", getAllProjects);

// Get project by ID
router.get("/:id", getProjectById);

module.exports = router;
