require('dotenv').config();

console.log("--- DEBUGGING ENVIRONMENT VARIABLES ---");
console.log("Current Working Directory:", process.cwd());
const key = process.env.GEMINI_API_KEY;

if (typeof key === 'undefined') {
    console.log("ERROR: GEMINI_API_KEY is undefined.");
} else if (key === "") {
    console.log("ERROR: GEMINI_API_KEY is an empty string.");
} else {
    console.log("SUCCESS: GEMINI_API_KEY found.");
    console.log("Length:", key.length);
    console.log("First 4 chars:", key.substring(0, 4));
    console.log("Last 4 chars:", key.substring(key.length - 4));
}
console.log("---------------------------------------");
