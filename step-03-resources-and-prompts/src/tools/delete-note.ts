import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { idSchema, noteKey, notes, notFound } from "../notes.ts";
import { resourcesChanged } from "../notify.ts";

const inputSchema = z.object({ id: idSchema });
const outputSchema = z.object({ id: z.string(), deleted: z.literal(true) });

export function registerDeleteNote(server: McpServer): void {
	server.registerTool(
		"delete_note",
		{
			title: "Delete a note",
			description:
				"Permanently delete one note by ID. This cannot be undone. Use it only when the user clearly asks to delete or remove a specific note; if you only have a title, call list_notes to find the ID first.",
			inputSchema,
			outputSchema,
			annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
		},
		async ({ id }) => {
			if ((await notes().get(noteKey(id))) === null) return notFound(id);
			await notes().delete(noteKey(id));
			resourcesChanged();
			return { content: [{ type: "text", text: `Deleted note ${id}.` }], structuredContent: { id, deleted: true as const } };
		},
	);
}
