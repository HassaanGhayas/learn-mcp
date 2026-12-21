import { type McpServer, ResourceTemplate, ResourceNotFoundError } from "@modelcontextprotocol/server";
import { type NoteMeta, idSchema, noteKey, notes } from "../notes.ts";

export function registerNoteResource(server: McpServer): void {
	server.registerResource(
		"note",
		// list powers resources/list: one entry per note, read straight from KV.
		new ResourceTemplate("note://{id}", {
			list: async () => {
				const page = await notes().list<NoteMeta>({ prefix: "note:", limit: 50 });
				return {
					resources: page.keys.map((k) => ({
						uri: `note://${k.name.slice("note:".length)}`,
						name: k.metadata?.title ?? k.name,
						description: k.metadata ? `[${k.metadata.category}] created ${k.metadata.createdAt}` : undefined,
						mimeType: "text/plain",
					})),
				};
			},
		}),
		{ title: "Note", description: "One saved note. The content is the note's text.", mimeType: "text/plain" },
		async (uri, { id }) => {
			const parsed = idSchema.safeParse(id);
			const body = parsed.success ? await notes().get(noteKey(parsed.data)) : null;
			if (body === null) throw new ResourceNotFoundError(uri.href);
			return { contents: [{ uri: uri.href, mimeType: "text/plain", text: body }] };
		},
	);
}
