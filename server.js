
import express from 'express';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(express.json());

// Gemini AI connection
if (!process.env.GEMINI_API_KEY) {
  throw new Error('Gemini API key missing. Check .env file.');
}

console.log('Gemini API key loaded successfully.');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

// Receive question from website
app.post('/api/ask', async (req, res) => {
  try {
    const question = req.body.question;

    if (!question || !question.trim()) {
      return res.status(400).json({
        error: 'Please enter a question.'
      });
    }

    // Send question to Gemini
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: question
    });

    // Return AI answer to website
    res.json({
      answer: response.text
    });

  } catch (error) {
    console.error('Gemini Error:', error);

    res.status(500).json({
      error: 'AI request failed. Please try again.'
    });
  }
});

// Start backend server
const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`AI Backend running on port ${PORT}`);
});
