const crypto = require("crypto");
const Project = require("../models/project");
const { analyzeProject } = require("../services/gemini.service");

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

        const description = projectDescription.trim();

        // Generate actual AI analysis
        const analysis = await analyzeProject(description);

        if (!analysis || typeof analysis.projectSummary !== "string") {
            throw new Error("Invalid AI analysis response.");
        }

        let projectData = {
            projectDescription: description,
            projectSummary: analysis.projectSummary,
            confirmedRequirements: analysis.confirmedRequirements || [],
            missingInformation: analysis.missingInformation || [],
            assumptions: analysis.assumptions || [],
            clarificationQuestions: analysis.clarificationQuestions || [],
            status: "awaiting_answers"
        };

        let guestAccessToken = null;

        if (req.user?.userId) {
            // Logged-in user
            projectData.userId = req.user.userId;

        } else {
            // Guest user
            guestAccessToken = crypto.randomBytes(32).toString("hex");

            projectData.guestAccessTokenHash = crypto
                .createHash("sha256")
                .update(guestAccessToken)
                .digest("hex");
        }

        const project = await Project.create(projectData);

        return res.status(201).json({
            success: true,
            message: "Project analyzed successfully!",
            projectId: project._id,
            guestAccessToken,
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
