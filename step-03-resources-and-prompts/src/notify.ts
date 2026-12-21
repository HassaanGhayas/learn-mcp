import type { ServerNotifier } from "@modelcontextprotocol/server";

// The handler (index.ts) owns the notifier, but tools are built per request in
// createServer(), so they reach it through this module. It holds the handler's
// notifier, never request data, so sharing it is safe.
let notifier: ServerNotifier | undefined;

export const setNotifier = (n: ServerNotifier) => {
	notifier = n;
};

// Tools call this after a note is created or deleted.
export const resourcesChanged = () => notifier?.resourcesChanged();
