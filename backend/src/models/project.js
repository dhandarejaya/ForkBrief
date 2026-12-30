const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false,
            default: null
        },

        // Used to securely identify guest project owners
        guestAccessTokenHash: {
            type: String,
            default: null,
            select: false
        },

        projectDescription: {
            type: String,
            required: true,
            trim: true
        },

        projectSummary: {
            type: String,
            default: ""
        },

        confirmedRequirements: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        },

        missingInformation: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        },

        assumptions: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        },

        clarificationQuestions: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        },

        clientAnswers: {
            type: [
                {
                    question: String,
                    answer: String
                }
            ],
            default: []
        },

        finalBrief: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        status: {
            type: String,
            enum: ["analyzed", "awaiting_answers", "completed"],
            default: "analyzed"
        }
    },
    {
        timestamps: true
    }
);

const Project = mongoose.model("Project", projectSchema);

module.exports = Project;
