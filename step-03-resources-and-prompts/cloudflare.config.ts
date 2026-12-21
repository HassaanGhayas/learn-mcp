import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "learn-mcp-step-03",
		// Today's date in UTC. A date ahead of UTC is rejected at deploy time.
		compatibilityDate: "2026-12-20",
		entrypoint,
		// Notes live in Workers KV, not in memory. The id printed by
		// `npx cf kv namespaces create --title learn-mcp-step-03-notes` here.
		env: { NOTES: bindings.kv({ id: "d855f19aabd24c198513e872814ff079" }) },
	},
});
