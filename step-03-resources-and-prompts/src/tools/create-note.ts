import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { CATEGORIES, type NoteMeta, noteKey, notes } from "../notes.ts";
import { resourcesChanged } from "../notify.ts";

const inputSchema = z.object({
	title: z.string().trim().min(1).max(100).describe("A short title, up to 100 characters."),
	body: z.string().min(1).max(5000).describe("The note text, up to 5000 characters."),
	category: z.enum(CATEGORIES).default("general").describe("Where the note belongs. Defaults to 'general'."),
});
const outputSchema = z.object({ id: z.string(), title: z.string(), category: z.string(), createdAt: z.string() });

export function registerCreateNote(server: McpServer): void {
	server.registerTool(
		"create_note",
		{
			title: "Create a note",
			description:
				"Save a new note and return its ID. Use this when the user asks to remember, jot down or save something. It always creates a new note and never edits an existing one.",
			inputSchema,
			outputSchema,
			annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
		},
		async ({ title, body, category }) => {
			const id = crypto.randomUUID();
			const meta: NoteMeta = { title, category, createdAt: new Date().toISOString() };
			await notes().put(noteKey(id), body, { metadata: meta });
			resourcesChanged();
			return {
				content: [{ type: "text", text: `Created note ${id}: ${title}` }],
				structuredContent: { id, ...meta },
			};
		},
	);
}
