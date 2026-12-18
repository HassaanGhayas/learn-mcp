import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const inputSchema = z.object({
	timezone: z
		.string()
		.max(64)
		.optional()
		.describe("An IANA time zone name such as 'Asia/Karachi' or 'America/New_York'. Defaults to UTC."),
});

const outputSchema = z.object({
	timezone: z.string(),
	iso: z.string().describe("The current instant in ISO 8601, in UTC."),
	local: z.string().describe("The current date and time written in the requested time zone."),
});

export function registerGetTime(server: McpServer): void {
	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Return the current date and time, optionally in an IANA time zone. Use this when the user asks what time or date it is, in any city or time zone. It does not greet anyone.",
			inputSchema,
			outputSchema,
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false },
		},
		({ timezone }) => {
			const zone = timezone ?? "UTC";
			const now = new Date();
			let local: string;
			try {
				local = new Intl.DateTimeFormat("en-GB", {
					timeZone: zone,
					dateStyle: "full",
					timeStyle: "long",
				}).format(now);
			} catch {
				// An unknown zone is the caller's mistake, so say how to fix it.
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `Unknown time zone '${zone}'. Use an IANA name such as 'Asia/Karachi' or 'UTC'.`,
						},
					],
				};
			}
			return {
				content: [{ type: "text", text: `It is ${local} (${zone}).` }],
				structuredContent: { timezone: zone, iso: now.toISOString(), local },
			};
		},
	);
}
