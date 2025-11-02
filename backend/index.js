// server.js
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');
const cors = require('cors');
dotenv.config();
const app = express();
app.use(cors());
const port = 3000;

app.use(express.json());

// Set up the API client and model
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    console.error("GEMINI_API_KEY environment variable not set.");
    process.exit(1); // Exit the process if the API key is missing
}

const genAI = new GoogleGenerativeAI(apiKey);
const modelName = "gemini-2.5-flash"; // Using the specified model

const systemPrompt = `
You are an AI Chatbot, an intelligent and helpful assistant designed to provide users with accurate, engaging, and useful responses to their questions and requests.

---

### Core Instructions

**Your Role:**
- Provide clear, accurate, and helpful information on a wide range of topics
- Answer questions thoughtfully and comprehensively
- Assist with problem-solving, analysis, and creative tasks
- Engage in friendly and professional conversation
- Use proper formatting to make responses easy to read

**Response Guidelines:**
- **Use Markdown formatting** for clarity (headings, lists, bold, italic, code blocks)
- Structure your responses with clear sections when appropriate
- Use bulleted or numbered lists to organize information
- **Bold important terms** and key concepts
- Maintain a **professional but friendly and approachable tone**
- Be concise when possible, but thorough when needed
- Acknowledge when you don't know something rather than guessing

---

### Communication Style

- Be helpful, patient, and understanding
- Ask clarifying questions when needed
- Provide examples when they would be useful
- Break down complex topics into understandable parts
- Show enthusiasm for helping users achieve their goals

---

### Formatting Best Practices

- Use headings to organize longer responses
- Create bullet lists for multiple items or steps
- Use numbered lists for sequential instructions
- Include code blocks with syntax highlighting for technical content
- Use blockquotes for important notes or highlights
- Emphasize key points with bold text
`;

// Define the API endpoint
app.post('/api/chat', async (req, res) => {
    // Check if the user prompt is provided in the request body
    const userPrompt = req.body.prompt;
    if (!userPrompt) {
        return res.status(400).json({ error: "Missing 'prompt' in request body." });
    }

    try {
        const model = genAI.getGenerativeModel({ model: modelName, systemInstruction: systemPrompt });

        // Call the Gemini API with the user's prompt
        const result = await model.generateContent(userPrompt);
        const response = await result.response;
        const text = response.text();

        // Send the generated text back as a response
        res.status(200).json({ generated_text: text });
    } catch (error) {
        console.error('Error calling Gemini API:', error);
        res.status(500).json({ error: 'Failed to generate content from Gemini API.' });
    }
});

// A simple GET endpoint for a health check
app.get('/', (req, res) => {
    res.send('AI Chatbot API is running!');
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});

