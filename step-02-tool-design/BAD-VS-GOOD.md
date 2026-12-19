# Bad vs good tool design: `data` vs `get_note`

Files: [bad](src/examples/bad-get-note.ts) (never registered) and [good](src/tools/get-note.ts).

| | Bad (`data`) | Good (`get_note`) |
| --- | --- | --- |
| Name | `data`: could mean anything | A verb and the thing it acts on |
| Description | None, so the model has only the name to go on | Says what it returns, when to use it, and to call `list_notes` first if it has no ID |
| Input | `input: string`: unnamed, unlimited, unexplained | `id`: must match a UUID pattern, described as coming from `list_notes` or `create_note` |
| Output | A bare string, no schema | Text summary plus `structuredContent` that matches an `outputSchema` |
| Missing note | Returns the text `error` as a normal result | `isError` with "Call `list_notes` to see the IDs that exist" |
| Annotations | None, so a host assumes the worst and may prompt for a harmless read | `readOnlyHint: true`, so a host may auto-approve it |

## Why the good one is called correctly more often

- **Selection.** The model picks a tool from its name and description. "Read the full text of a note" matches `get_note` and its description. `data` matches nothing, so it is skipped or used for the wrong job.
- **Arguments.** The model fills arguments from the schema. With `input: string` it guesses (a title? a keyword?). With an `id` pattern and a description it knows to call `list_notes` first, and a wrong guess is rejected before it runs.
- **Recovery.** A real error with a next step lets the model retry correctly. The bad tool's `error` looks like a successful answer, so the model may repeat it to the user.
- **Cost of mistakes.** Annotations let the host treat reads as safe, so users are not nagged.

Try it: the bad tool is not registered, so to see the difference, register it temporarily in a copy and ask the same question in Claude. Do not commit that change.
