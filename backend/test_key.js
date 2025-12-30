require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function testKey() {
    const key = process.env.GEMINI_API_KEY;
    console.log("Testing Key:", key);

    if (!key) {
        console.error("❌ Error: No API Key found in .env");
        return;
    }

    if (!key.startsWith("AIza")) {
        console.warn("⚠️ WARNING: API Key does not start with 'AIza'. It might be a Project ID or invalid.");
    }

    try {
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("Hello");
        const response = await result.response;
        console.log("✅ Success! Key is valid. Response:", response.text());
    } catch (error) {
        console.error("❌ API Call Failed:");
        console.error("Message:", error.message);
        if (error.message.includes("API key not valid")) {
            console.error("CONCLUSION: The key provided is INVALID.");
        }
    }
}

testKey();
