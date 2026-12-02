# Providers

How to set up each AI provider. You only need one, and you can combine them; the form shows which ones are ready.

## Ollama (local, default)

1. Install from <https://ollama.com> and make sure it's running (`http://localhost:11434`).
2. Pull at least one model:

   ```powershell
   ollama pull llama3.1      # or qwen3.5:9b, llama3.2, …
   ollama list
   ```

In the form, choose **Ollama**; the Model field suggests your pulled models and warns if the typed one isn't installed.

QA Lobby asks Ollama for an 8K-token context window (`OLLAMA_NUM_CTX`) so long agent prompts and pasted requirements aren't cut off. Raise it if you paste very large inputs and have the memory; lower it on small machines.

## Claude (your plan, no API key)

The **Claude** provider runs the Claude Code CLI in headless mode (`claude -p`) with your own claude.ai login, so generations count against your **Claude Pro/Max plan's usage limits**, not API billing.

1. Have Claude Code installed and signed in once with your Claude account. The Claude Code **VS Code extension** is enough: QA Lobby finds the CLI bundled inside it automatically. It also finds a `claude` on your PATH or in `~/.local/bin`, or you can point `CLAUDE_CODE_PATH` at the executable.
2. Choose **Claude** in the form. The status line shows `Your Claude plan · <email>`.
3. Models: `opus` (default), `sonnet`, `haiku`. Sonnet and Haiku use up plan limits more slowly.

Each run has **all tools disabled**, runs in an empty temp folder with no settings or MCP servers loaded, and isn't saved as a session. QA Lobby also removes `ANTHROPIC_API_KEY` from the CLI's environment, so it can never switch to pay-per-use billing, even if that key is set in `.env.local`.

## Claude API (pay per use, optional)

Only if you want API billing instead of your plan:

1. Create a key at <https://console.anthropic.com>.
2. Add it to `.env.local`:

   ```ini
   ANTHROPIC_API_KEY=sk-ant-...
   ```

3. Restart `npm run dev`, choose **Claude API**. The default model is `claude-opus-5`; `claude-sonnet-5`, `claude-haiku-4-5`, and `claude-fable-5-1` are suggested too.

Responses are streamed server-side, so long documents don't time out. On Claude Opus 5, Opus 5.5 and Fable 5.1, the server-side refusal fallback is turned on, so a request declined by a safety classifier is automatically retried on another model.

## GitHub Copilot (your subscription)

Uses the official [`@github/copilot-sdk`](https://github.com/github/copilot-sdk), which runs the Copilot CLI runtime bundled with the package and bills your own Copilot plan. You need an active Copilot subscription. Sign in **once**, in either of two ways:

- **Interactive:** run `npx @github/copilot` in a terminal, type `/login`, and follow the device flow. Then quit the CLI.
- **Token:** create a fine-grained personal access token with the **Copilot Requests** permission and add it to `.env.local`:

  ```ini
  COPILOT_GITHUB_TOKEN=github_pat_...
  ```

Choose **Copilot** in the form; the status line shows `Signed in as <login>` and the Model field lists the models your plan includes. Each generation runs in a short-lived session with **all tools disabled**, using the agent prompt as the full system message. The session is deleted afterwards, so it doesn't clutter your Copilot CLI history.

## Cursor (your plan)

Uses the official [`@cursor/sdk`](https://www.npmjs.com/package/@cursor/sdk) with your own Cursor account. Generations count against **your Cursor plan**. Signing in to the Cursor editor isn't enough, because the SDK doesn't read the editor's login. Sign in **once**, in either of two ways:

- **Browser:** run `npm run cursor:login`. This creates an API key named "QA Lobby" on your account, valid for 90 days, and saves it in `~/.cursor/sdk/auth.json`. Run it again when it expires. To sign out, run `npm run cursor:login -- --logout`; to revoke the key itself, delete it in your Cursor dashboard.
- **API key:** create a user API key in your [dashboard](https://grok.com/dashboard/api-keys) (Cursor's dashboard and docs have moved to grok.com) and add it to `.env.local`:

  ```ini
  CURSOR_API_KEY=...
  ```

Choose **Cursor** in the form; the status line shows `Your Cursor plan · <email>` and the Model field lists the models your plan includes. The default is `composer-2.5`.

Each generation is a short-lived local agent with **all tools disabled** and no access to your files, rules, or MCP servers on this machine. Its local history is deleted afterwards. Cursor only lets approved accounts replace its system prompt, so the agent prompt is sent at the start of the message instead. Rules saved in your Cursor account or team may still apply.

## OpenAI

```ini
OPENAI_API_KEY=sk-...
# OPENAI_BASE_URL=https://api.openai.com/v1   # optional; must support the Responses API
```

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `CLAUDE_CODE_PATH` | auto-detected | Path to the Claude Code executable (Claude plan provider) |
| `ANTHROPIC_API_KEY` | — | Claude API key (pay per use; never passed to Claude Code) |
| `COPILOT_GITHUB_TOKEN` | — | Copilot token (not needed after `/login`) |
| `CURSOR_API_KEY` | — | Cursor API key (not needed after `npm run cursor:login`) |
| `OPENAI_API_KEY` | — | OpenAI API key |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible base URL |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama server |
| `OLLAMA_NUM_CTX` | `8192` | Ollama context window (tokens) |
| `LLM_PROVIDER` | `ollama` | Fallback provider for API calls that omit `provider` |

Restart the dev server after changing `.env.local`.

## Optional: the `qa-agent` Ollama model

[`llm/models/qa-agent`](../llm/models/qa-agent) is an Ollama Modelfile that builds a QA-specialized model on top of `llama3.2` with a senior, ISTQB-aligned test analyst persona.

```powershell
ollama pull llama3.2
ollama create qa-agent -f llm/models/qa-agent
```

Then choose **Ollama** and select `qa-agent` in the Model field.
