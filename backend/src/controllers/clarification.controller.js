const mongoose = require("mongoose");
const crypto = require("crypto");

const Project = require("../models/project");
const { analyzeProject } = require("../services/gemini.service");

const normalizeQuestion = (question) => {
    if (typeof question !== "string") return "";

    return question
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, "")
        .replace(/\s+/g, " ")
        .trim();
};

const submitClientAnswers = async (req, res) => {
    try {
        const { id } = req.params;
        const { answers } = req.body;

        // 1. Validate project ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID."
            });
        }

        // 2. Validate answers array
        if (!Array.isArray(answers) || answers.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide client answers."
            });
        }

        if (answers.length > 30) {
            return res.status(400).json({
                success: false,
                message: "Too many answers in one request."
            });
        }

        // 3. Find project using login token or guest token
        let project;

        if (req.user?.userId) {
            // Logged-in user: verify project ownership
            project = await Project.findOne({
                _id: id,
                userId: req.user.userId
            }).select("+guestAccessTokenHash");

        } else {
            // Guest: verify secret guest access token
            const guestToken = req.headers["x-guest-token"];

            if (
                typeof guestToken !== "string" ||
                !/^[a-f0-9]{64}$/i.test(guestToken)
            ) {
                return res.status(401).json({
                    success: false,
                    message: "Guest access expired or invalid."
                });
            }

            const tokenHash = crypto
                .createHash("sha256")
                .update(guestToken)
                .digest("hex");

            project = await Project.findOne({
                _id: id,
                userId: null,
                guestAccessTokenHash: tokenHash
            }).select("+guestAccessTokenHash");
        }

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found or access denied."
            });
        }

        // 4. Validate submitted questions and answers
        const submittedQuestions = new Set();

        for (const item of answers) {
            if (
                !item ||
                typeof item.question !== "string" ||
                typeof item.answer !== "string" ||
                !item.question.trim() ||
                !item.answer.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Each answer must contain a valid question and answer."
                });
            }

            const question = item.question.trim();
            const answer = item.answer.trim();

            if (question.length > 500 || answer.length > 5000) {
                return res.status(400).json({
                    success: false,
                    message: "Question or answer exceeds the allowed length."
                });
            }

            const normalized = normalizeQuestion(question);

            if (submittedQuestions.has(normalized)) {
                return res.status(400).json({
                    success: false,
                    message: "Duplicate questions are not allowed."
                });
            }

            submittedQuestions.add(normalized);
        }

        // 5. Prepare complete project context
        const updatedDescription = `
ORIGINAL PROJECT DESCRIPTION:
${project.projectDescription}

PREVIOUS PROJECT ANALYSIS:
${JSON.stringify({
    projectSummary: project.projectSummary,
    confirmedRequirements: project.confirmedRequirements,
    missingInformation: project.missingInformation,
    assumptions: project.assumptions,
    previousClarificationQuestions: project.clarificationQuestions,
    previousClientAnswers: project.clientAnswers
})}

NEW CLIENT ANSWERS:
${answers.map((item, index) =>
    `${index + 1}. Question: ${item.question.trim()}
Answer: ${item.answer.trim()}`
).join("\n\n")}

IMPORTANT INSTRUCTIONS:
- Analyze the original project together with all previous and new answers.
- Treat client answers as confirmed information.
- Preserve previously confirmed requirements unless an answer explicitly changes them.
- Resolve missing information and assumptions wherever possible.
- Do not ask questions that have already been answered.
- Ask only relevant questions about genuinely unresolved details.
- Clearly separate confirmed facts from assumptions.
- Do not invent requirements.
`;

        // 6. Generate updated Gemini analysis
        const updatedAnalysis = await analyzeProject(updatedDescription);

        // 7. Validate AI response
        const requiredArrays = [
            "confirmedRequirements",
            "missingInformation",
            "assumptions",
            "clarificationQuestions"
        ];

        if (
            !updatedAnalysis ||
            typeof updatedAnalysis.projectSummary !== "string" ||
            requiredArrays.some(
                field => !Array.isArray(updatedAnalysis[field])
            )
        ) {
            throw new Error("Invalid AI analysis response.");
        }

        // 8. Save client answers
        project.clientAnswers.push(
            ...answers.map(item => ({
                question: item.question.trim(),
                answer: item.answer.trim()
            }))
        );

        // 9. Update AI analysis
        project.projectSummary = updatedAnalysis.projectSummary;
        project.confirmedRequirements = updatedAnalysis.confirmedRequirements;
        project.missingInformation = updatedAnalysis.missingInformation;
        project.assumptions = updatedAnalysis.assumptions;
        project.clarificationQuestions = updatedAnalysis.clarificationQuestions;

        // 10. Decide project status
        const hasPendingQuestions =
            updatedAnalysis.clarificationQuestions.length > 0;

        if (hasPendingQuestions) {
            project.finalBrief = null;
            project.status = "awaiting_answers";
        } else {
            project.finalBrief = {
                projectSummary: updatedAnalysis.projectSummary,
                confirmedRequirements: updatedAnalysis.confirmedRequirements,
                missingInformation: updatedAnalysis.missingInformation,
                assumptions: updatedAnalysis.assumptions
            };

            project.status = "completed";
        }

        // 11. Save project
        await project.save();

        // 12. Send response
        return res.status(200).json({
            success: true,
            message: hasPendingQuestions
                ? "Answers saved. More clarification is required."
                : "Project brief completed successfully!",
            projectId: project._id,
            status: project.status,
            analysis: updatedAnalysis,
            finalBrief: project.finalBrief
        });

    } catch (error) {
        console.error(
            "Clarification Controller Error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Unable to process client answers. Please try again."
        });
    }
};

module.exports = { submitClientAnswers };
