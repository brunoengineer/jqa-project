#!/usr/bin/env node
// Signs QA Lobby in to Cursor through the browser.
//
// Usage: npm run cursor:login                → sign in
//        npm run cursor:login -- --logout    → forget the saved login
//
// The SDK creates an API key on your Cursor account (valid 90 days) and saves it in
// ~/.cursor/sdk/auth.json. Logging out only removes that file's login; to revoke the key
// itself, delete "QA Lobby" from the API keys page of your Cursor dashboard.

import { Cursor } from "@cursor/sdk";

try {
	if (process.argv.includes("--logout")) {
		await Cursor.auth.logout();
		console.log("✓ Signed out of Cursor");
	} else {
		console.log("Opening your browser to sign in to Cursor…");
		const { email, apiKeyExpiresAtMs } = await Cursor.auth.login({
			apiKeyName: "QA Lobby",
			onLoginUrl: (url) => console.log(`If it doesn't open, go to:\n${url}\n`),
		});
		console.log(`✓ Signed in${email ? ` as ${email}` : ""} until ${new Date(apiKeyExpiresAtMs).toLocaleDateString()}`);
	}
	process.exit(0);
} catch (error) {
	console.error(error instanceof Error ? error.message : error);
	process.exit(1);
}
