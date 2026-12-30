
const Project = require("../models/project");
const { analyzeProject } = require("../services/gemini.service");

// Analyze a new project
const analyzeNewProject = async (req, res) => {
    try {
        const { projectDescription } = req.body;

        if (
            !projectDescription ||
            typeof projectDescription !== "string" ||
            !projectDescription.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid project description."
            });
        }

        // Get logged-in user's ID from JWT
        const userId = req.user.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User authentication failed. Please login again."
            });
        }

        // Generate AI analysis
        const analysis = await analyzeProject(
            projectDescription.trim()
        );

        // Save project with correct user ID
        const project = await Project.create({
            userId,
            projectDescription: projectDescription.trim(),
            projectSummary: analysis.projectSummary,
            confirmedRequirements: analysis.confirmedRequirements,
            missingInformation: analysis.missingInformation,
            assumptions: analysis.assumptions,
            clarificationQuestions: analysis.clarificationQuestions,
            status: "awaiting_answers"
        });

        return res.status(201).json({
            success: true,
            message: "Project analyzed successfully!",
            projectId: project._id,
            analysis
        });

    } catch (error) {
        console.error("Analysis Controller Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to analyze project. Please try again."
        });
    }
};

module.exports = { analyzeNewProject };
