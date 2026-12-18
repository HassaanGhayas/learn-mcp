import { exports } from "cloudflare:workers";
import { expect, it } from "vitest";

const meta = {
	"io.modelcontextprotocol/protocolVersion": "2026-07-28",
	"io.modelcontextprotocol/clientCapabilities": {},
};

async function greet(name: string): Promise<string> {
	const res = await exports.default.fetch("http://example.com/mcp", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Accept: "application/json, text/event-stream",
			"MCP-Protocol-Version": "2026-07-28",
			"Mcp-Method": "tools/call",
			"Mcp-Name": "greet",
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id: 1,
			method: "tools/call",
			params: { name: "greet", arguments: { name }, _meta: meta },
		}),
	});
	expect(res.status).toBe(200);
	// The reply is JSON or one SSE "data:" line, depending on the handler.
	const text = await res.text();
	const json = text.startsWith("{") ? text : text.split("\n").find((l) => l.startsWith("data:"))!.slice(5);
	return JSON.parse(json).result.structuredContent.greeting;
}

it("answers 20 concurrent greet calls, each with its own name", async () => {
	const names = Array.from({ length: 20 }, (_, i) => `Person${i}`);
	const greetings = await Promise.all(names.map(greet));
	greetings.forEach((g, i) => expect(g).toBe(`Hello, ${names[i]}! Welcome to Stockroom.`));
});
