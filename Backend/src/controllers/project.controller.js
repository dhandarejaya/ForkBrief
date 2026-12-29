const Project = require("../models/project");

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
        console.error("Get Project Error:", error.message);

        return res.status(400).json({
            success: false,
            message: "Unable to retrieve project."
        });
    }
};

module.exports = { getProjectById };