
const Project = require("../models/project");
const { analyzeProject } = require("../services/gemini.service");

// Analyze a new project
const analyzeNewProject = async (req, res) => {
    try {
        const { projectDescription } = req.body;
console.log("ANALYZE API HIT:", req.body);
        // Validate input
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

        // Generate AI analysis
        const analysis = await analyzeProject(projectDescription.trim());

        // Save project and analysis in MongoDB
        const project = await Project.create({
            projectDescription: projectDescription.trim(),
            projectSummary: analysis.projectSummary,
            confirmedRequirements: analysis.confirmedRequirements,
            missingInformation: analysis.missingInformation,
            assumptions: analysis.assumptions,
            clarificationQuestions: analysis.clarificationQuestions,
            status: "awaiting_answers"
        });

        // Send response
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
