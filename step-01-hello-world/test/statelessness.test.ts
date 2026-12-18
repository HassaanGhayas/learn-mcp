import { exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";

// A tools/call request in the 2026-07-28 style: no handshake and no session.
// The protocol version and client capabilities travel with every request, and
// the Mcp-Method / Mcp-Name headers must agree with the JSON body.
async function callGreet(name: string, id: number): Promise<string> {
	const response = await exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": "2026-07-28",
			"mcp-method": "tools/call",
			"mcp-name": "greet",
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method: "tools/call",
			params: {
				name: "greet",
				arguments: { name },
				_meta: {
					"io.modelcontextprotocol/protocolVersion": "2026-07-28",
					"io.modelcontextprotocol/clientCapabilities": {},
				},
			},
		}),
	});
	expect(response.status).toBe(200);
	return await response.text(); // JSON or an SSE stream; both contain the greeting
}

it("keeps no state between requests: 20 concurrent greets each get their own name", async () => {
	const names = Array.from({ length: 20 }, (_, i) => `Person${i}x`);

	const bodies = await Promise.all(names.map((name, i) => callGreet(name, i + 1)));

	bodies.forEach((body, i) => {
		expect(body).toContain(`Hello, ${names[i]}!`);
		// No other caller's name may appear in this response.
		for (const other of names) {
			if (other !== names[i]) expect(body).not.toContain(`Hello, ${other}!`);
		}
	});
});
