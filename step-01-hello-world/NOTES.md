# Step 01 notes

## Live server

- Worker: `learn-mcp-step-01`
- MCP URL: https://learn-mcp-step-01.atrocious.workers.dev/mcp
- Deployed: 2026-12-18, version `268af34a-4405-450a-abd6-d21c40061985`
- Auth: none yet (added in step 4)

## Tools

- `greet` takes a required `name` and returns a greeting.
- `get_time` takes an optional IANA `timezone` (default UTC) and returns the current time.

## Evidence

- `claude.png`: both tools called from Claude
- `chatgpt.png`: both tools called from ChatGPT
- Tests: 2 files pass (`test/concurrency.test.ts`, `test/statelessness.test.ts`); `npm run typecheck` passes
- Live check: `tools/list` and `greet` returned HTTP 200

## Reflection

<!-- Write these in your own words. -->

- What I learned: I learnt that Model context protocol (MCP) is a standard way for an AI App to access data and tools. AI workers must be deployed on cloud in order to make them accessible to AI apps over the internet.
- What was hard and how I got past it: Understanding technical terms and jargons was the difficult part for me. I overcame it by expanding my technical vocabulary.
- What I will learn next on my own: I will try learn some commands that cf cli uses so that I can understand what AI is doing by running a certain command.

## Practice

1 B, 2 D, 3 A, 4 C, 5 A, 6 C, 7 B, 8 D, 9 B, 10 C, 11 D, 12 C, 13 A, 14 A, 15 D
