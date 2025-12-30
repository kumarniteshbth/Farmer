const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs");

// Initialize Gemini
// Initialize Gemini with safety check
const apiKey = process.env.GEMINI_API_KEY;
console.log("DEBUG: API Key loaded:", apiKey ? "Yes (Length: " + apiKey.length + ")" : "No");
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

const analyzePlantImage = async (req, res) => {
    try {
        if (!genAI) {
            return res.status(500).json({ message: "Server Error: Gemini API Key is missing." });
        }
        const { prompt } = req.body;

        // Usage Strategy:
        // 1. Text Only -> "gemini-pro" (Most widely available)
        // 2. Image -> "gemini-1.5-flash" (If this fails, we will try to catch it or user might need to enable it)
        const modelName = req.file ? "gemini-1.5-flash" : "gemini-pro";
        console.log("DEBUG: Using Model:", modelName);

        const model = genAI.getGenerativeModel({ model: modelName });
        const parts = [];

        // Add text prompt
        if (prompt) {
            parts.push(prompt);
        } else {
            parts.push("What is this plant and does it look healthy?");
        }

        // Add image if present
        if (req.file) {
            const mimeType = req.file.mimetype;
            const imagePart = {
                inlineData: {
                    data: req.file.buffer.toString("base64"),
                    mimeType,
                },
            };
            parts.push(imagePart);
        }

        // Validate that we have at least something to send
        if (parts.length === 0) {
            return res.status(400).json({ message: "Please provide text or an image." });
        }

        console.log("DEBUG: Sending to Gemini...", { partsCount: parts.length, withImage: !!req.file });

        const result = await model.generateContent(parts);
        const response = await result.response;
        const text = response.text();

        res.json({ result: text });

    } catch (error) {
        console.error("Error analyzing request:", error);
        res.status(500).json({ message: "Failed to analyze request", error: error.message });
    }
};

module.exports = {
    analyzePlantImage,
};
