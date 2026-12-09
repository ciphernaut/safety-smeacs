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

- **Chrome built-in (on device)**: Chrome's own Gemini Nano model through the
  [Prompt API](https://developer.chrome.com/docs/ai/prompt-api). No key, and photos never leave the device. It needs desktop
  Chrome 148+ on capable hardware (a GPU with more than 4 GB VRAM, or 16 GB RAM, plus 22 GB free disk) and a one-off model
  download from **AI settings → Download model**. It doesn't work in Chrome on Android or iPhone yet. The app detects the API
  rather than the platform, so it will work there once Chrome adds it. It's a small model, so expect simpler results than cloud models.

Hazard analysis sends a photo, so pick a model that accepts images.

### Local model servers

A browser can only call a model server that sends CORS headers. A page served over **HTTPS**, like the GitHub Pages demo, also can't call a
plain **HTTP** address on your network at all. For a local server without CORS, run the app yourself with the built-in proxy:

```bash
LLM_PROXY_TARGET=http://my-llm-box.local:8080 npm run dev   # or put LLM_PROXY_TARGET in .env.local
```

Then choose **OpenAI-compatible** and use `http://<address of this app>:3000/llm/v1` as the endpoint. The dev server forwards
`/llm/*` to your model server, so the browser only ever talks to the app's own address.
