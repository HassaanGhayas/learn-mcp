# Step 03 notes

## Live server

- Worker: `learn-mcp-step-03`
- MCP URL: https://learn-mcp-step-03.atrocious.workers.dev/mcp
- Deployed: 2026-12-20, version `0f91a837-91f6-44b4-952f-67bc4e8a7b6b` (redeployed 2026-12-21 so an empty `tag` is accepted)
- Storage: Workers KV namespace `learn-mcp-step-03-notes` (id `d855f19aabd24c198513e872814ff079`), bound as `NOTES`
- Auth: none yet (added in step 4), so all notes are shared

## What the server exposes

- Tools (unchanged from step 2): `list_notes`, `get_note`, `create_note`, `delete_note`
- Resource template `note://{id}`: `resources/list` lists each note by title, `resources/read` returns its text
- Prompt `summarize_notes`, with an optional `tag` (general, work, personal or idea)
- `create_note` and `delete_note` call `handler.notify.resourcesChanged()`. A client sees `notifications/resources/list_changed` only while it holds an open `subscriptions/listen` stream on the same handler, which is fine here because KV is the source of truth and a client that missed it just calls `resources/list` again.

## What I saw in each client

- **claude.ai:** the connector menu (Plugins, then Connectors) shows only an on/off toggle and Tool access. There is no resource picker and no prompt menu, so a note cannot be attached as a resource here. Asking "Read my Standup note" works: Claude calls `get_note` and returns "ship step 3".
- **ChatGPT:** the connector (shown as "Notes 2") appears as one entry in the + plugin menu. Clicking it just starts a chat with the connector switched on; there is no resource attach option and no list of prompts such as `summarize_notes`. Asking "Read my Standup note" works: ChatGPT calls the tools and answers "ship step 3" (category General, created 20 December 2026). Screenshot: `chatgpt.png`.
- **MCP Inspector:** connected to the live `/mcp` URL, it shows what the chat apps do not. In the Resources tab, reading `note://8fac2d35-…` returns the text `ship step 3` as `text/plain` (`resources-and-prompts/inspector-resources.png`). The Prompts tab returns `summarize_notes` as one user message: with the tag empty it says "Summarize all of my saved notes" (`resources-and-prompts/inspector-prompts.png`), and with tag `work` it says "Summarize my saved notes in the 'work' category" and tells the model to call `list_notes` with category 'work' (`resources-and-prompts/inspector-prompts-tags.png`). The Inspector has no model, so it shows the message the server would send, not a finished summary.
- **A bug the Inspector found:** with the tag box empty it sent `tag: ""`, and the prompt rejected it ("Invalid option: expected one of general, work, personal, idea"). I changed the prompt to accept an empty tag as "no tag", added a test, and redeployed (version `0f91a837-…`).
- **Claude:** `claude.png` shows "Read my Standup note" answered through the connector ("Used Atrocious MCP").

Because clients differ, the tools stay as the portable route to the same data.

## Why MCP prompts are rarely used today

A prompt is a named message template. The user picks it (a slash command or menu item), fills in string arguments, and the server returns messages that land in the chat. That is all it does: it cannot load files, run code or change what the model knows afterwards.

In practice that makes prompts a poor fit:

- **Clients barely show them.** Support for listing and running prompts is patchy and looks different in each client, so a feature you build may never appear to your users.
- **They are one shot.** A prompt injects text once, at the moment the user clicks it. If the task needs more steps later, the instructions are already out of the model's reach.
- **The user must know to use them.** Nothing tells the model a prompt exists, so a task the user forgets to trigger just doesn't get the procedure.

They are still in the spec and not deprecated, so `summarize_notes` works where a client supports prompts, but I would not rely on it.

## How a skill served over MCP (step 10) differs

| | MCP prompt | Skill over MCP |
| --- | --- | --- |
| **Who picks it** | The user, by choosing it from a menu | The model, by matching the task to the skill's description |
| **When it loads** | Once, when the user runs it | On demand: the model sees only a short description, and loads the full instructions when the task needs them (and can load them again) |
| **Across clients** | Depends on the client having a prompt menu | Delivered as a resource the model reads, so any client that can read resources or call tools can use it |

Why a skill travels better: it needs no special user interface. The instructions are plain content the model fetches itself, so the same skill works in Claude, ChatGPT and clients that show no prompt menu, and it keeps working on later turns of a long task.

For this server I keep `summarize_notes` as a small convenience and would move any real reusable procedure into a skill in step 10.

## Tool, resource or prompt? A review of the whole server

The test I used: who decides when it runs, and does it change anything?

| Feature | Primitive | Why |
| --- | --- | --- |
| `create_note` | Tool | It writes to KV, and the model decides when the user's words mean "save this". Side effects are never a resource or a prompt. |
| `delete_note` | Tool | Destructive, so it needs the `destructiveHint` annotation the host can see, and the model should call it only when asked. |
| `list_notes` | Tool | The model chooses the category, page size and cursor, so the result depends on parameters it picks. |
| `get_note` | Tool, and also a resource | As a tool the model can read a note it found itself, in any client. The same data is also a resource (below), so the two overlap on purpose. |
| `note://{id}` (resource template) | Resource | Read-only data at a fixed address that the host or user attaches ("add this note to the chat"). Reading changes nothing. |
| `summarize_notes` | Prompt | A task the user starts on purpose, with one optional argument. It only builds a message and has no side effects. |
| List-changed notification | Neither (a protocol signal) | It tells a listening client that the resource list changed. It carries no data of its own. |

### What I would move or change

- **Keep `get_note` as a tool, even though notes are resources.** Clients differ in whether they show resources at all, and a model cannot attach a resource by itself in some of them. The tool is the portable path to the same data. This is the one deliberate duplicate.
- **`summarize_notes` could become a skill in step 10.** A prompt only runs when a user picks it. A skill is chosen by the model and travels better across clients, so any procedure that matters should move there. The prompt can stay as a convenience.
- **Nothing should move into a resource that writes or deletes.** `create_note` and `delete_note` stay tools.
- **Possible later move: `list_notes` as a resource list.** `resources/list` already lists every note, so the browsing half of `list_notes` is duplicated. I keep the tool because only the tool can filter by category and paginate on the model's request.
- **Unused file:** `src/examples/bad-get-note.ts` is not registered anywhere. It is a teaching example from step 2 and can be deleted if you do not want it in this step.

## Reflection

<!-- Replace each line with your own words, then delete this comment. Keep this section last. -->

- **What I learned:**
- **What was hard and how I got past it:**
- **What I will learn next on my own:**
