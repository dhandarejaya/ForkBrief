
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const isTemporaryError = (error) => {
    const message = String(error.message || error).toLowerCase();
    const status = String(error.status || error.code || "");

    return (
        ["503", "429", "500"].some(
            code => status.includes(code) || message.includes(code)
        ) ||
        message.includes("unavailable") ||
        message.includes("high demand") ||
        message.includes("resource exhausted")
    );
};

const generateOnce = async (model, prompt) => {
    const maxAttempts = 2;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const startTime = Date.now();

        console.log(`Trying Gemini model: ${model} (Attempt ${attempt})`);

        try {
            const response = await ai.models.generateContent({
                model,
                contents: prompt,
                config: {
                    responseMimeType: "application/json"
                }
            });

            const result = JSON.parse(response.text);

            console.log(
                `${model} completed in ${((Date.now() - startTime) / 1000).toFixed(2)} seconds`
            );

            return result;

        } catch (error) {
            console.error(`${model} failed:`, error.message);

            if (isTemporaryError(error) && attempt < maxAttempts) {
                console.log("Gemini is busy. Retrying after 3 seconds...");
                await new Promise(resolve => setTimeout(resolve, 3000));
                continue;
            }

            throw error;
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

    const models = ["gemini-3.5-flash-lite"];

    for (const model of models) {
        try {
            return await generateOnce(model, prompt);
        } catch (error) {
            console.error(`Model ${model} could not complete analysis.`);
        }
    }

    throw new Error(
        "Gemini AI is temporarily unavailable. Please try again later."
    );
};

module.exports = { analyzeProject };
