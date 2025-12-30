require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function listModels() {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
        console.log("No API Key found.");
        return;
    }

    console.log("Using Key:", key.substring(0, 10) + "...");

    try {
        const genAI = new GoogleGenerativeAI(key);
        // Note: listModels is not directly on genAI, it's on the ModelManager or we verify by trying
        // Actually, the SDK doesn't have a simple listModels method exposed on the main class in all versions.
        // But we can try a basic generation to see if it works with a known fallback like 'gemini-pro'.

        console.log("Attempting to generate with 'gemini-1.5-flash'...");
        const modelFlash = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        try {
            await modelFlash.generateContent("Test");
            console.log("SUCCESS: gemini-1.5-flash is working.");
        } catch (e) {
            console.log("FAILED: gemini-1.5-flash ->", e.message.split('\n')[0]);
        }

        console.log("Attempting to generate with 'gemini-pro'...");
        const modelPro = genAI.getGenerativeModel({ model: "gemini-pro" });
        try {
            await modelPro.generateContent("Test");
            console.log("SUCCESS: gemini-pro is working.");
        } catch (e) {
            console.log("FAILED: gemini-pro ->", e.message.split('\n')[0]);
        }

    } catch (error) {
        console.error("Critical Error:", error);
    }
}

listModels();
