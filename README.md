# PolyGlot

PolyGlot is an AI-powered translation app that translates text into a selected language through a conversational chat interface. It is built with React and Vite, with an OpenAI-compatible language model handling translation requests.

Try the deployed app: [polyglot-jet.vercel.app](https://polyglot-jet.vercel.app/)

## What it does

- Lets users enter text in a chat-style interface.
- Supports selecting a target language using two-letter ISO 639-1 language codes.
- Sends translation requests to a same-origin `/api/translate` endpoint.
- Uses a system prompt to guide natural, context-aware translations and return only the translated text.
- Displays user messages, AI translation responses, loading feedback, and request errors.
- Provides a horizontally scrollable language selector for smaller screens.

## How it works

The React frontend in `src/App.jsx` collects the source text and selected language, then sends a JSON `POST` request to `/api/translate`. The Vercel Function in `api/translate.js` validates the request, creates an OpenAI client using environment variables, and calls the Responses API. The returned `output_text` is sent back to the frontend as the translation.

For local development, the project also includes an Express implementation in `src/backend/index.js` with the same validation and translation flow. The deployed frontend uses the Vercel Function rather than a browser request to a localhost server.


## Tech stack

- React 19
- Vite
- Tailwind CSS
- Heroicons
- Express for local backend development
- OpenAI Node SDK and Responses API
- Vercel serverless functions

## Run locally

Install dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

The Vercel Function expects these environment variables:

```bash
AI_KEY=your_api_key
AI_URL=your_openai_compatible_base_url
AI_MODEL=your_model_name
```

For the standalone Express backend, use:

```bash
npm start
```

The local Express server listens on port `3000` by default and exposes `POST /translate`. In the deployed app, the frontend calls `/api/translate` instead.

## Available scripts

```bash
npm run dev       # Start the Vite development server
npm run build     # Create a production build
npm run preview   # Preview the production build locally
npm run lint      # Run ESLint
npm start         # Start the local Express translation server
```
