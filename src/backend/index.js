import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import { checkEnvironment } from '../../utils.js';
import { translateAndMaybeIllustrate } from './translation.js';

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
  res.send('Hello World v2!');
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
      model: process.env.AI_MODEL,
    });

    return res.status(200).json({
      success: true,
      source: sourceText,
      language: selectedLanguage,
      translation: result.translation,
      shouldGenerateImage: result.shouldGenerateImage,
      image: result.image,
    });
  } catch (error) {
    console.error("Translation API Error:", error);
    return res.status(500).json({
      success: false,
      error: "An internal server error occurred while processing the translation."
    });
  }

});

app.get('/gen-image', async (req, res) => {
  try {

    const response = await openai.responses.create({
      model: process.env.AI_MODEL,
      input:
        "Generate an image of gray tabby cat hugging an otter with an orange scarf",
      tools: [
        {
          type: "image_generation",
          model: "gpt-image-2.5-flare",
        }
      ],
    });

    // Extract generated image
    const imageData = response.output
      .filter((output) => output.type === "image_generation_call")
      .map((output) => output.result);

    if (imageData.length > 0) {
      const imageBase64 = imageData[0];
      if (!imageBase64) throw new Error("Image generation returned no image.");
      const fs = await import("fs");
      fs.writeFileSync("otter.png", Buffer.from(imageBase64, "base64"));
    }

    return res.json({
      message: "Image generated successfully",
      image: "otter.png",
    });
  }

  catch (error) {
    console.log(error)
    res.status(500).json({
      error: error.message
    });
  }
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
