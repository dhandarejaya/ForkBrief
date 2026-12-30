
const express = require("express");
const router = express.Router();

const {
    getAllProjects,
    getProjectById
} = require("../controllers/project.controller");

const protect = require("../middleware/auth.middleware");

// Get all projects of logged-in user
router.get("/", protect, getAllProjects);

// Get one project belonging to logged-in user
router.get("/:id", protect, getProjectById);

module.exports = router;
