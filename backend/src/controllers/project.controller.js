
const Project = require("../models/project");

// Get all projects for Dashboard
const getAllProjects = async (req, res) => {
    try {
        const projects = await Project.find()
            .sort({ createdAt: -1 });

        const totalProjects = projects.length;

        const completedProjects = projects.filter(
            (project) => project.status === "completed"
        ).length;

        const inProgressProjects = projects.filter(
            (project) => project.status === "awaiting_answers"
        ).length;

        return res.status(200).json({
            success: true,
            message: "Projects retrieved successfully!",
            stats: {
                totalProjects,
                completedProjects,
                inProgressProjects
            },
            projects
        });

    } catch (error) {
        console.error("Get All Projects Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve projects."
        });
    }
};

// Get a single project by ID
const getProjectById = async (req, res) => {
    try {
        const { id } = req.params;

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project retrieved successfully!",
            project
        });

    } catch (error) {
        console.error("Get Project Error:", error);

        return res.status(400).json({
            success: false,
            message: "Unable to retrieve project."
        });
    }
};

module.exports = {
    getAllProjects,
    getProjectById
};
