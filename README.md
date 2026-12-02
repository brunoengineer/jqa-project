# QA Lobby

Turn short descriptions, tickets, and diffs into well-structured QA documents: bug reports, test plans, test cases, PR reviews, and more.

It runs on your own computer, with no accounts and no database. Use free local models (**Ollama**), your existing **Claude**, **GitHub Copilot**, or **Cursor** plan, or an API key.

![QA Lobby home page with a list of projects](docs/banner.jpg)

## Install

You need [Node.js](https://nodejs.org) **22.13 or newer**.

```powershell
git clone https://github.com/brunoengineer/jqa-project.git
cd jqa-project
npm install
```

Then set up **one** AI provider:

| Provider | Cost | Setup |
|---|---|---|
| **Ollama** (default) | Free, local | Install [Ollama](https://ollama.com), then run `ollama pull llama3.1` |
| **Claude** | Your Claude plan | Sign in to Claude Code (the VS Code extension is enough) |
| **Copilot** | Your Copilot plan | Run `npx @github/copilot`, type `/login`, then quit |
| **Cursor** | Your Cursor plan | Run `npm run cursor:login` and sign in in the browser |
| **Claude API** / **OpenAI** | Pay per use | Run `copy .env.example .env.local` and add your API key to `.env.local` |

More options: [Providers](docs/providers.md).

## Run it

Run these from the `jqa-project` folder. The browser and the desktop app share the same projects and settings, so you can use either one.

### In the browser

```powershell
npm run dev
```

Open <http://127.0.0.1:3000>. Press **Ctrl + C** in the terminal to stop.

### On the desktop

```powershell
npm run desktop:shortcut    # Windows: adds a "QA Lobby" icon to your desktop (once)
```

Double-click the icon to open QA Lobby in its own window, or start it from a terminal with `npm run desktop`. The first launch takes about a minute; after that, a few seconds. Closing the window stops everything.

> PowerShell blocks npm? Use `npm.cmd` instead of `npm`. For anything else, see [Troubleshooting](docs/troubleshooting.md).

## Use it

1. **Create a project**, for example the feature or release you're testing.
2. **Pick an agent** in the left sidebar.
3. **Choose a provider and model.** A green dot means it's ready.
4. **Fill in the form** and click **Generate** (or press **Ctrl + Enter**).
5. **Copy or download** the document. It's also saved in the project's history.

You can also add project context, and edit or create agents: see the [User guide](docs/user-guide.md).

## Agents

| Category | Agents |
|---|---|
| **Tickets** | Jira Bug, Bulk Jira Bugs, Jira Task |
| **Test design** | Test Approach, Test Plan, Test Cases, Exploratory Charter |
| **Analysis** | Coverage Analysis, Automation Gaps, Root Cause Triage |
| **Review** | Release Readiness, PR Review |

The prompts come from [qa-agent-hub](https://github.com/brunoengineer/qa-agent-hub).

## Your data

Projects and documents are plain files in `data/`, which git ignores. To back up, copy that folder. With Ollama, your input stays on your machine; other providers receive what you send them.

## More documentation

- [User guide](docs/user-guide.md): agents, project context, custom agents, desktop app, limitations
- [Providers](docs/providers.md): setup details and environment variables
- [Troubleshooting](docs/troubleshooting.md): common errors and fixes
- [Development](docs/development.md): code layout, scripts, prompt sync, HTTP API, roadmap
