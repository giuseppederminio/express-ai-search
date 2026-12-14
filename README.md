# Express AI Search Bar

A full-stack starter project featuring an **Express.js** backend and a responsive search page powered by Tavily web search and an OpenAI-compatible AI model. Current weather queries use Open-Meteo.

## Project Structure

```text
express-ai-search/
├── data/
│   └── documents.json   # Sample website content indexed for search
├── public/
│   ├── index.html       # Search UI
│   ├── styles.css       # Dark-mode responsive styling
│   └── app.js           # Frontend fetch & rendering logic
├── .env.example         # Environment variable template
├── .gitignore
├── package.json
├── README.md
└── server.js            # Express server & /api/search endpoint
```

## Setup & Run

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create your `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Add a Tavily key from [app.tavily.com](https://app.tavily.com) as `TAVILY_API_KEY` for web search. Add your `OPENAI_API_KEY` for AI summaries. Set `OPENAI_BASE_URL` to `https://api.openai.com/v1` for OpenAI, or to `https://openrouter.ai/api/v1` for OpenRouter, and set `OPENAI_MODEL` to a model supported by that provider. For OpenRouter's free tier, `google/gemma-4-26b-a4b-it:free` is one option; free-model availability and limits can vary. If Tavily is not configured or unavailable, the server falls back to keyword matching over the local content. Weather queries for a named location use Open-Meteo.

3. Start the server:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000` in your browser.
# express-ai-search
# express-ai-search
# express-ai-search
