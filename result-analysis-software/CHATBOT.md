# Chatbot Feature

Adds an AI assistant accessible from a floating button in the bottom-right of the app (visible when logged in).

## Features
- Multi-turn chat with full history sent to the AI on each turn.
- Optional file attachment (.txt, .md, .csv, .json, .log up to 2MB) — text is read in the browser and sent as context.
- Session-only (no persistence).

## Setup

### 1. Backend env vars
Add to `server/.env`:
```
AI_API_KEY=sk-your-openai-or-openrouter-key
AI_API_URL=https://api.openai.com/v1/chat/completions   # or any OpenAI-compatible endpoint
AI_MODEL=gpt-4o-mini
```

You can use any OpenAI-compatible provider (OpenAI, OpenRouter, Together, Groq, etc.) by changing `AI_API_URL` and `AI_MODEL`.

### 2. Run as usual
```
cd server && npm install && npm run dev
cd client && npm install && npm run dev
```

## Files added/modified
- `server/routes/chatRoutes.js` (new) — `POST /api/chat` endpoint.
- `server/server.js` — mounts `/api/chat`.
- `server/.env.example` — added AI_* keys.
- `client/src/components/Chatbot.jsx` (new) — floating widget.
- `client/src/App.jsx` — renders `<Chatbot />` when authenticated.

## API
`POST /api/chat`
```json
{
  "documentText": "optional string (max 500k chars)",
  "messages": [{ "role": "user", "content": "Hello" }]
}
```
Response:
```json
{ "content": "AI response text" }
```
