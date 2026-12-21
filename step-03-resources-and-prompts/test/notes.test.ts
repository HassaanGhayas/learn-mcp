import { exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";

// Each call is its own HTTP request, so a note surviving across calls proves it lives in KV, not memory.
async function call(name: string, args: object, id = 1) {
	const response = await exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": "2026-07-28",
			"mcp-method": "tools/call",
			"mcp-name": name,
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method: "tools/call",
			params: {
				name,
				arguments: args,
				_meta: {
					"io.modelcontextprotocol/protocolVersion": "2026-07-28",
					"io.modelcontextprotocol/clientCapabilities": {},
				},
			},
		}),
	});
	expect(response.status).toBe(200);
	return await response.text();
}

it("creates, lists, reads and deletes a note across separate requests", async () => {
	const created = await call("create_note", { title: "Test note", body: "hello kv", category: "idea" });
	const id = created.match(/[0-9a-f]{8}-[0-9a-f-]{27}/)![0];

	expect(await call("list_notes", {})).toContain(id);
	expect(await call("get_note", { id })).toContain("hello kv");
	expect(await call("delete_note", { id })).toContain("Deleted note");
	expect(await call("get_note", { id })).toContain("list_notes");
}, 30000);

it("returns a recoverable error for bad input instead of crashing", async () => {
	const badId = await call("get_note", { id: "nope" });
	expect(badId).toContain('"isError":true');
	expect(badId).toContain("36-character UUID");
	const badTitle = await call("create_note", { title: "", body: "x" });
	expect(badTitle).toContain('"isError":true');
	expect(badTitle).toContain("title:");
}, 30000);

async function rpc(method: string, params: object) {
	const response = await exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": "2026-07-28",
			"mcp-method": method,
			...("uri" in params ? { "mcp-name": String(params.uri) } : "name" in params ? { "mcp-name": String(params.name) } : {}),
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id: 1,
			method,
			params: { ...params, _meta: { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {} } },
		}),
	});
	return await response.text();
}

it("lists a note as a resource and reads its text back", async () => {
	const created = await call("create_note", { title: "Resource note", body: "read me as a resource" });
	const id = created.match(/[0-9a-f]{8}-[0-9a-f-]{27}/)![0];
	expect(await rpc("resources/list", {})).toContain(`note://${id}`);
	expect(await rpc("resources/read", { uri: `note://${id}` })).toContain("read me as a resource");
	expect(await rpc("resources/read", { uri: "note://nope" })).toContain("error");
	await call("delete_note", { id });
}, 30000);

it("serves the summarize_notes prompt with and without a tag", async () => {
	const withTag = await rpc("prompts/get", { name: "summarize_notes", arguments: { tag: "work" } });
	expect(withTag).toContain("list_notes");
	expect(withTag).toContain("'work'");
	expect(await rpc("prompts/get", { name: "summarize_notes", arguments: {} })).toContain("all of my saved notes");
	expect(await rpc("prompts/get", { name: "summarize_notes", arguments: { tag: "" } })).toContain("all of my saved notes");
	expect(await rpc("prompts/get", { name: "summarize_notes", arguments: { tag: "bogus" } })).toContain("error");
}, 30000);
