import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { notes } from "../notes.ts";

// DELIBERATELY BAD. Never registered in server.ts: it exists only to compare
// with get_note (see BAD-VS-GOOD.md). Do not copy this style.
export function registerBadGetNote(server: McpServer): void {
	server.registerTool(
		"data", // vague name: says nothing about notes or reading
		{
			// no title, no description, no annotations
			inputSchema: z.object({ input: z.string() }), // loose: unnamed, unlimited, undescribed
		},
		async ({ input }) => {
			const value = await notes().get(`note:${input}`);
			return { content: [{ type: "text", text: value ?? "error" }] }; // not isError, no hint, no structure
		},
	);
}
