<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/10dyqSHnKugFLuf2HiHhuixW7q59Tmj9v

## Run Locally

**Prerequisites:**  Node.js

1. Install dependencies:
   `npm install`
2. Run the app:
   `npm run dev`
3. Click **Set up AI** (top right) and enter your own API key, model and endpoint.

## Bring your own model

No API key is built into the app. Each user enters their own in **AI settings**, and it is stored only in their browser:
in session storage by default (forgotten when the tab closes), or in local storage if they tick *Remember key on this device*.
Requests go straight from the browser to the endpoint the user chose, so the app needs no server and can be hosted as a static site
(`npm run build`, then upload `dist/`).

Supported API types:

- **Google Gemini** (native API). The endpoint can be left blank.
- **OpenAI-compatible** `/chat/completions`, e.g. OpenAI (`https://api.openai.com/v1`), OpenRouter (`https://openrouter.ai/api/v1`),
  or a local Ollama / LM Studio server (`http://localhost:11434/v1`). The endpoint must allow browser (CORS) requests;
  for Ollama, start it with `OLLAMA_ORIGINS=*` (or your site's origin).

Hazard analysis sends a photo, so pick a model that accepts images.
