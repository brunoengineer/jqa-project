This folder contains server-only LLM integrations.

- Ollama: local at `http://localhost:11434`
- Cursor: Cursor SDK, uses the `npm run cursor:login` sign-in or `CURSOR_API_KEY`
- OpenAI: uses `OPENAI_API_KEY` and optional `OPENAI_BASE_URL`

Entry point: `generateMarkdown` in `src/server/llm/index.ts`.
