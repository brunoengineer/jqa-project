# Troubleshooting

| Symptom | Fix |
|---|---|
| Ollama: "not reachable" / amber status | Start Ollama and check <http://localhost:11434> |
| Ollama: "“llama3.1” isn't available" | Click one of the suggested models, or `ollama pull llama3.1` |
| Claude: "Claude Code CLI not found" | Install the Claude Code VS Code extension or CLI, or set `CLAUDE_CODE_PATH` |
| Claude: "Not signed in" | Run `claude` once and log in with your Claude account |
| Claude: usage limit reached | Your plan limit resets over time; switch to `sonnet`/`haiku`, Copilot, or Ollama meanwhile |
| Claude API: "no credentials found" / `401` | Check `ANTHROPIC_API_KEY` in `.env.local` and restart |
| Copilot: "Not signed in" | `npx @github/copilot` → `/login`, or set `COPILOT_GITHUB_TOKEN`; then reload the page |
| Copilot: model error | Pick a model from the Model suggestions — they're the ones your plan includes |
| Cursor: "Not signed in" / "Sign-in expired" | Run `npm run cursor:login`, or set `CURSOR_API_KEY`; then reload the page |
| Cursor: model error | Pick a model from the Model suggestions — they're the ones your plan includes |
| OpenAI: `401` / missing key | Check `OPENAI_API_KEY` in `.env.local` and restart |
| Output is cut off or ignores the input (Ollama) | Raise `OLLAMA_NUM_CTX`, or use a larger model |
| Very slow generation | Expected on CPU-only machines with local models; try a smaller model or a cloud provider |
| Port 3000 in use | `npm run dev -- -p 3001` |
| `npm` blocked in PowerShell | `npm.cmd run dev`, or `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| Desktop app: "could not start" / "build failed" | Open `data/logs/desktop.log`; run `npm run build` in a terminal to see build errors |
| Desktop icon does nothing after moving the project or updating Node.js | Run `npm run desktop:shortcut` again |
| `npm install` warns that the `koffi` install script was skipped | Ignore it; QA Lobby does not use that package |
