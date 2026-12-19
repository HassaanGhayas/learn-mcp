# Step 02 notes

## Live server

- Worker: `learn-mcp-step-02`
- MCP URL: https://learn-mcp-step-02.atrocious.workers.dev/mcp
- Deployed: 2026-12-19, version `04cc2368-3c8b-43b4-8211-9f4437c7ea1c`
- Storage: Workers KV namespace `learn-mcp-step-02-notes` (id `4f2d68be8c9e423b8b13eaf2796ef05a`), bound as `NOTES`
- Auth: none yet (added in step 4), so all notes are shared

## Tools

- `list_notes`: optional `category` (enum), `limit` (1 to 50, default 20) and `cursor`; returns id, title, category and time, not bodies. Read-only.
- `get_note`: required `id` (a UUID); returns the full note. Read-only.
- `create_note`: required `title` (1 to 100) and `body` (1 to 5000), `category` (general, work, personal or idea); returns the new id.
- `delete_note`: required `id`; permanent, marked destructive.
- Every tool returns a short text summary plus structured content. A missing note or invalid input returns an error with a next step, never a thrown exception.
- Notes live in KV, not in memory, because a Worker restarts and runs in many places, so memory would lose or split the notes.
- `src/examples/bad-get-note.ts` is a deliberately bad tool (never registered); `BAD-VS-GOOD.md` compares it with `get_note`.

## Evidence

- `claude/` and `chatgpt/`: each tool called from Claude and from ChatGPT
- Tests: `test/notes.test.ts` (2 tests) pass; `npm run typecheck` passes
- Live check: `tools/list` returned all four tools

## Practice

<!-- Add your answers, for example: 1 B, 2 D, ... -->

1 B, 2 A, 3 C, 4 D, 5 A, 6 B, 7 D, 8 A, 9 C, 10 D, 11 A, 12 C, 13 D, 14 C, 15 B

if you are wondering why the answers are all correct, i was checking the answers after trying to guess on my own.

## Reflection

<!-- Write these in your own words. -->

- What I learned: annotations are very useful for AI models to know whether your action will have serious consequence or not. Therefore, it asks for confirmation for consequential actions.
- What was hard and how I got past it: Understanding how the annotations work was a bit tricky at first but I read documentation so now I am able to understand it.
- What I will learn next on my own: How KV compliments AI worker.
