
const mongoose = require("mongoose");
const Project = require("../models/project");
const { analyzeProject } = require("../services/gemini.service");

// Normalize questions for reliable matching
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

        // 2. Validate answers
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

        // 3. Find project
       const project = await Project.findOne({
    _id: id,
    userId: req.user.id
});
        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        // 4. Get pending questions
        const pendingQuestions = (
            project.clarificationQuestions || []
        ).map(item => normalizeQuestion(item.question))
         .filter(Boolean);

        const submittedQuestions = new Set();

        // 5. Validate every submitted answer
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

            const question = normalizeQuestion(item.question);

            if (!pendingQuestions.includes(question)) {
                return res.status(400).json({
                    success: false,
                    message: "This question is not in the pending clarification list."
                });
            }

            if (submittedQuestions.has(question)) {
                return res.status(400).json({
                    success: false,
                    message: "Duplicate questions are not allowed."
                });
            }

            submittedQuestions.add(question);
        }

        // 6. Prepare complete project context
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
    `${index + 1}. Question: ${item.question}
Answer: ${item.answer}`
).join("\n\n")}

IMPORTANT INSTRUCTIONS:
- Analyze the original project together with all previous and new answers.
- Treat client answers as confirmed information.
- Preserve all previously confirmed requirements unless an answer explicitly changes them.
- Resolve missing information and assumptions wherever possible.
- Do not ask questions that have already been answered.
- Ask only relevant questions about genuinely unresolved details.
- Clearly separate confirmed facts from assumptions.
- Do not invent requirements.
`;

        // 7. Generate updated AI analysis
        const updatedAnalysis = await analyzeProject(updatedDescription);

        // 8. Validate AI response structure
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

        // 9. Save client answers
        project.clientAnswers.push(
            ...answers.map(item => ({
                question: item.question.trim(),
                answer: item.answer.trim()
            }))
        );

        // 10. Update project analysis
        project.projectSummary = updatedAnalysis.projectSummary;
        project.confirmedRequirements = updatedAnalysis.confirmedRequirements;
        project.missingInformation = updatedAnalysis.missingInformation;
        project.assumptions = updatedAnalysis.assumptions;
        project.clarificationQuestions = updatedAnalysis.clarificationQuestions;

        // 11. Decide whether the brief is draft or completed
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

        // 12. Save in MongoDB
        await project.save();

        // 13. Send response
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
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to process client answers. Please try again."
        });
    }
};

module.exports = { submitClientAnswers };