import { McpServer } from "@modelcontextprotocol/server";
import { registerGetTime } from "./tools/get-time.ts";
import { registerGreet } from "./tools/greet.ts";

// The handler calls this factory once per request. It must return a brand-new
// McpServer every time: a Worker isolate serves many requests at once, so a
// server kept at module level would be shared between users. Never store
// anything about a request outside this function.
export function createServer(): McpServer {
	const server = new McpServer({
		name: "learn-mcp-step-01",
		version: "1.0.0",
	});

	registerGreet(server);
	registerGetTime(server);

	return server;
}
