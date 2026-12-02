import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import type { ProviderModels } from "./types";

// Uses the official Cursor SDK with the user's own Cursor account: the login saved by
// `npm run cursor:login`, or CURSOR_API_KEY. User keys bill to that user's Cursor plan.

const GENERATION_TIMEOUT_MS = 10 * 60 * 1000;

const NOT_SIGNED_IN = "Not signed in — run `npm run cursor:login`, or set CURSOR_API_KEY in .env.local";

// Loaded on first use: the SDK is large and only needed when Cursor is selected.
const loadSdk = () => import("@cursor/sdk");
type CursorSdk = Awaited<ReturnType<typeof loadSdk>>;

async function hasCredentials({ Cursor }: CursorSdk): Promise<boolean> {
	// Same order as the SDK: environment first, then the stored login.
	if (process.env.GROK_BUILD_API_KEY || process.env.CURSOR_API_KEY) return true;
	return (await Cursor.auth.status()).status === "logged-in";
}

function describeError(sdk: CursorSdk, error: unknown): string {
	if (error instanceof sdk.AuthenticationError) {
		return "Sign-in expired or API key rejected — run `npm run cursor:login`, or check CURSOR_API_KEY";
	}
	return error instanceof Error ? error.message : "Cursor request failed";
}

export async function listCursorModels(): Promise<ProviderModels> {
	let sdk: CursorSdk;
	try {
		sdk = await loadSdk();
	} catch (error) {
		return {
			available: false,
			models: [],
			message: `Cursor SDK failed to load: ${error instanceof Error ? error.message : "unknown error"}`,
		};
	}

	try {
		if (!(await hasCredentials(sdk))) return { available: false, models: [], message: NOT_SIGNED_IN };
		const [models, user] = await Promise.all([
			sdk.Cursor.models.list(),
			sdk.Cursor.me().catch(() => null), // only used for the status line
		]);
		const ids = models.map((m) => m.id);
		const aliases = models.flatMap((m) => m.aliases ?? []);
		return {
			available: true,
			models: [...new Set([...ids, ...aliases])],
			message: user?.userEmail ? `Your Cursor plan · ${user.userEmail}` : "Signed in to Cursor",
		};
	} catch (error) {
		return { available: false, models: [], message: describeError(sdk, error) };
	}
}

export async function generateWithCursor(input: {
	model: string;
	system?: string;
	prompt: string;
}): Promise<string> {
	const sdk = await loadSdk();
	if (!(await hasCredentials(sdk))) throw new Error(`Cursor: ${NOT_SIGNED_IN}`);

	// The SDK saves every agent on disk. Keep that in a throwaway folder, removed below.
	const workDir = await fs.mkdtemp(path.join(os.tmpdir(), "qa-lobby-cursor-"));
	let timer: NodeJS.Timeout | undefined;

	try {
		const agent = await sdk.Agent.create({
			name: "QA Lobby",
			model: { id: input.model },
			tools: [], // text only
			local: {
				cwd: workDir,
				fs: sdk.emptyFs(), // no host files, hooks, or skills
				settingSources: [], // no rules or MCP servers from this machine
				store: new sdk.JsonlLocalAgentStore(path.join(workDir, "store")),
			},
		});

		try {
			// `systemPrompt` is only enabled for approved accounts, so the instructions go first in the message.
			const message = input.system ? `${input.system}\n\n---\n\n${input.prompt}` : input.prompt;
			const run = await agent.send(message);
			const timeout = new Promise<never>((_, reject) => {
				timer = setTimeout(() => {
					run.cancel().catch(() => {});
					reject(new Error(`timed out after ${GENERATION_TIMEOUT_MS / 1000}s`));
				}, GENERATION_TIMEOUT_MS);
			});

			const result = await Promise.race([run.wait(), timeout]);
			if (result.status !== "finished") {
				throw new Error(result.error?.message ?? `generation ${result.status}`);
			}
			if (!result.result?.trim()) throw new Error("returned an empty response");
			return result.result;
		} finally {
			await agent[Symbol.asyncDispose]().catch(() => {});
		}
	} catch (error) {
		throw new Error(`Cursor: ${describeError(sdk, error)}`);
	} finally {
		clearTimeout(timer);
		await fs.rm(workDir, { recursive: true, force: true, maxRetries: 3 }).catch(() => {});
	}
}
