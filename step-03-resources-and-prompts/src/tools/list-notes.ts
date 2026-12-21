import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { CATEGORIES, type NoteMeta, notes } from "../notes.ts";

const inputSchema = z.object({
	category: z.enum(CATEGORIES).optional().describe("Only return notes in this category. Omit to return all."),
	limit: z.number().int().min(1).max(50).default(20).describe("Maximum notes to return. Hard cap of 50."),
	cursor: z.string().max(512).optional().describe("The nextCursor from a previous call, to get the next page."),
});

const outputSchema = z.object({
	notes: z.array(z.object({ id: z.string(), title: z.string(), category: z.string(), createdAt: z.string() })),
	nextCursor: z.string().optional().describe("Present when more notes exist. Pass it back as cursor."),
});

export function registerListNotes(server: McpServer): void {
	server.registerTool(
		"list_notes",
		{
			title: "List notes",
			description:
				"List saved notes (ID, title, category, creation time; not the body). Use this to browse or search by title, or to find a note's ID before get_note or delete_note. Does not return note bodies: use get_note for that.",
			inputSchema,
			outputSchema,
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		async ({ category, limit, cursor }) => {
			const page = await notes().list<NoteMeta>({ prefix: "note:", limit, cursor });
			const items = page.keys
				.filter((k) => k.metadata && (!category || k.metadata.category === category))
				.map((k) => ({ id: k.name.slice("note:".length), ...(k.metadata as NoteMeta) }));
			const nextCursor = page.list_complete ? undefined : page.cursor;
			const text = items.length
				? items.map((n) => `${n.id}  [${n.category}] ${n.title}`).join("\n") + (nextCursor ? "\n(more: pass nextCursor)" : "")
				: "No notes found.";
			return { content: [{ type: "text", text }], structuredContent: { notes: items, nextCursor } };
		},
	);
}
