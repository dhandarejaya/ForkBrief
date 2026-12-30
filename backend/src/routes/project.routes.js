
const express = require("express");
const router = express.Router();

const {
    getAllProjects,
    getProjectById
} = require("../controllers/project.controller");

const protect = require("../middleware/auth.middleware");

router.get("/", protect, getAllProjects);
router.get("/:id", protect, getProjectById);

module.exports = router;
