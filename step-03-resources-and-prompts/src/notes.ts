import { env } from "cloudflare:workers";
import { z } from "zod";

// Shared by all four tools so the rules live in one place.
export const CATEGORIES = ["general", "work", "personal", "idea"] as const;

export const idSchema = z
	.string()
	.regex(/^[0-9a-f-]{36}$/, "A note ID is a 36-character UUID, as returned by create_note or list_notes.")
	.describe("The note's ID, exactly as returned by list_notes or create_note.");

export const noteKey = (id: string) => `note:${id}`;

// What we keep in KV: the value is the body, the metadata is what list_notes
// shows (KV returns metadata with each key, so listing needs no extra reads).
export type NoteMeta = { title: string; category: (typeof CATEGORIES)[number]; createdAt: string };

// Workers KV is the single source of truth. Never cache notes in a variable.
export const notes = () => env.NOTES;

export function notFound(id: string) {
	return {
		isError: true as const,
		content: [{ type: "text" as const, text: `No note with ID '${id}'. Call list_notes to see the IDs that exist.` }],
	};
}
