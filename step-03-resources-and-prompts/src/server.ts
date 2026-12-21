import { McpServer } from "@modelcontextprotocol/server";
import { registerCreateNote } from "./tools/create-note.ts";
import { registerDeleteNote } from "./tools/delete-note.ts";
import { registerGetNote } from "./tools/get-note.ts";
import { registerSummarizeNotes } from "./prompts/summarize-notes.ts";
import { registerNoteResource } from "./resources/note-resource.ts";
import { registerListNotes } from "./tools/list-notes.ts";

// The handler calls this factory once per request. It must return a brand-new
// McpServer every time: a Worker isolate serves many requests at once, so a
// server kept at module level would be shared between users. Never store
// anything about a request outside this function.
export function createServer(): McpServer {
	const server = new McpServer({
		name: "learn-mcp-step-03",
		version: "1.0.0",
	});

	registerListNotes(server);
	registerGetNote(server);
	registerCreateNote(server);
	registerDeleteNote(server);
	registerNoteResource(server);
	registerSummarizeNotes(server);

	return server;
}
