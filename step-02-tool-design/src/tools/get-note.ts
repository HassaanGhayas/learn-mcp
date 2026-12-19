import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { idSchema, type NoteMeta, noteKey, notes, notFound } from "../notes.ts";

const inputSchema = z.object({ id: idSchema });
const outputSchema = z.object({
	id: z.string(),
	title: z.string(),
	category: z.string(),
	createdAt: z.string(),
	body: z.string(),
});

export function registerGetNote(server: McpServer): void {
	server.registerTool(
		"get_note",
		{
			title: "Read a note",
			description:
				"Return the full text of one note by its ID. Use this when the user wants to read, quote or summarise a specific note. If you only have a title or topic, call list_notes first to find the ID.",
			inputSchema,
			outputSchema,
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		async ({ id }) => {
			const { value, metadata } = await notes().getWithMetadata<NoteMeta>(noteKey(id));
			if (value === null || !metadata) return notFound(id);
			const note = { id, ...metadata, body: value };
			return {
				content: [{ type: "text", text: `${note.title} [${note.category}]\n\n${note.body}` }],
				structuredContent: note,
			};
		},
	);
}
