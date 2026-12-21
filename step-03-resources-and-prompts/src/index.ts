import { createMcpHandler } from "agents/mcp/server";
import { setNotifier } from "./notify.ts";
import { createServer } from "./server.ts";

// Created once, when the Worker starts. The handler itself holds no request
// data, so sharing it between requests is safe. For every request it calls
// createServer() to get a fresh McpServer (see server.ts).
const mcpHandler = createMcpHandler(createServer, { route: "/mcp" });
// Tools publish "the resource list changed" through this (see notify.ts).
setNotifier(mcpHandler.notify);

export default {
	fetch(request, env, ctx) {
		return mcpHandler(request, env, ctx);
	},
} satisfies ExportedHandler;
