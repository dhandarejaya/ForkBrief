
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Wait helper
const wait = (ms) =>
    new Promise(resolve => setTimeout(resolve, ms));

// Check temporary API errors
const isTemporaryError = (error) => {
    const message = String(error.message || "").toLowerCase();
    const status = String(error.status || error.code || "");

    return (
        status.includes("503") ||
        status.includes("429") ||
        status.includes("500") ||
        message.includes("unavailable") ||
        message.includes("high demand") ||
        message.includes("resource_exhausted") ||
        message.includes("503") ||
        message.includes("429")
    );
};

// Generate response with retry
const generateWithRetry = async (model, prompt) => {
    for (let attempt = 1; attempt <= 2; attempt++) {
        try {
            console.log(`Trying Gemini model: ${model}, attempt ${attempt}`);

            const response = await ai.models.generateContent({
                model,
                contents: prompt,
                config: {
                    responseMimeType: "application/json"
                }
            });

            return JSON.parse(response.text);

        } catch (error) {
            console.error(`${model} error:`, error.message);

            if (!isTemporaryError(error) || attempt === 2) {
                throw error;
            }

            await wait(2000);
        }
    }
};

const analyzeProject = async (projectDescription) => {
    if (
        !projectDescription ||
        typeof projectDescription !== "string" ||
        !projectDescription.trim()
    ) {
        throw new Error("Project description is required.");
    }

    const prompt = `
You are the AI requirement analyst of ForkBrief.

Analyze the actual user's project carefully.
Never give generic or identical analysis to different projects.

PROJECT DESCRIPTION:
${projectDescription}

Return valid JSON with these fields:

{
  "projectSummary": "Specific project summary",
  "confirmedRequirements": [
    {
      "requirement": "Explicitly mentioned requirement",
      "reason": "Why it is confirmed"
    }
  ],
  "missingInformation": [
    {
      "item": "Missing information",
      "importance": "High, Medium or Low",
      "reason": "Why it matters"
    }
  ],
  "assumptions": [
    {
      "assumption": "Possible assumption",
      "needsConfirmation": true
    }
  ],
  "clarificationQuestions": [
    {
      "question": "Project-specific question",
      "reason": "Why this question matters"
    }
  ]
}

RULES:
- Analyze this specific project, not a generic template.
- Never invent confirmed requirements.
- Separate facts from assumptions.
- Do not ask questions whose answers are already provided.
- Identify important missing technical and business details.
- Ask practical, relevant questions.
- Adapt the analysis to the actual project category.
- Return only valid JSON.
`;

    // Primary model and fallback model
    const models = [
        "gemini-3.8-flash",
        "gemini-3.5-flash-lite"
    ];

    for (const model of models) {
        try {
            return await generateWithRetry(model, prompt);

        } catch (error) {
            console.error(`Model ${model} failed:`, error.message);

            // Don't switch models for permanent errors
            if (!isTemporaryError(error)) {
                break;
            }
        }
    }

    throw new Error(
        "All Gemini models are temporarily unavailable. Please try again."
    );
};

module.exports = { analyzeProject };
