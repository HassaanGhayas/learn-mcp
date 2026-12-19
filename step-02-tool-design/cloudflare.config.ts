import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "learn-mcp-step-02",
		// Today's date in UTC. A date ahead of UTC is rejected at deploy time.
		compatibilityDate: "2026-12-19",
		entrypoint,
		// Notes live in Workers KV, not in memory. The id printed by
		// `npx cf kv namespaces create learn-mcp-step-02-notes` here.
		env: { NOTES: bindings.kv({ id: "4f2d68be8c9e423b8b13eaf2796ef05a" }) },
	},
});
