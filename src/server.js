import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import "dotenv/config"
import { checkEnvironment } from '../utils.js';
import { translateAndMaybeIllustrate } from './backend/translation.js';

checkEnvironment();

const app = express();
const port = process.env.PORT || 3000;
const openai = new OpenAI({
  apiKey: process.env.AI_KEY,
  baseURL: process.env.AI_URL,
});

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.post('/translate', async (req, res) => {
  try {
    const { sourceText, selectedLanguage } = req.body;

    // 1. Guardrails & Validation
    if (!sourceText || typeof sourceText !== 'string' || !sourceText.trim()) {
      return res.status(400).json({ error: "Invalid input: 'sourceText' is required." });
    }
    if (!selectedLanguage || typeof selectedLanguage !== 'string' || selectedLanguage.trim().length !== 2) {
      return res.status(400).json({ error: "Invalid input: 'selectedLanguage' must be a 2-letter ISO 639-1 code." });
    }

    const result = await translateAndMaybeIllustrate(openai, {
      sourceText,
      selectedLanguage,
      model: process.env.AI_MODEL || 'gpt-4o-mini',
    });

    return res.status(200).json({
      success: true,
      source: sourceText,
      language: selectedLanguage,
      translation: result.translation,
      shouldGenerateImage: result.shouldGenerateImage,
      image: result.image
    });
  } catch (error) {
    console.error("Translation API Error:", error);
    return res.status(500).json({
      success: false,
      error: "An internal server error occurred while processing the translation."
    });
  }

});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

export default app;
