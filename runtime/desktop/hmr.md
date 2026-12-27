---
last_modified: 2026-12-27
title: "Hot module replacement"
description: "ende desktop --hmr replaces changed modules in the running app through import.meta.hot, and rebuilds and relaunches the app when that isn't possible."
---

```sh
ende desktop --hmr main.ts
```

`--hmr` watches your source files during development. When a module that the app
has loaded changes, the app gets to replace it while it keeps running. If it
can't, Ende rebuilds and relaunches the app for you.

> [!NOTE] Ende NEXT_RELEASE
>
> Earlier releases patched changed functions in place with V8's
> `Debugger.setScriptSource`, which V8 has removed. An app now has to accept
> updates with `import.meta.hot`, or it is relaunched on every change. In
> return, changes that used to need a restart by hand, such as a new import, are
> picked up automatically.

## Keep the app running

A module says which updates it can handle with `import.meta.hot`:

```ts title="greet.ts"
export function greet(name: string): string {
  return `Hello, ${name}!`;
}
```

```ts title="main.ts"
import { greet } from "./greet.ts";

let current = greet;
let requests = 0;

Ende.serve(() => new Response(`${current("World")} (${++requests})`));

if (import.meta.hot) {
  import.meta.hot.accept("./greet.ts", (mod) => {
    if (mod) current = mod.greet;
  });
}
```

Change the greeting and save. The process, its windows, the server and
`requests` all stay. Every open window then reloads its page, so it fetches from
the new code.

[Hot module replacement](/runtime/run/hmr/) explains the API: how to keep state
in a module that is replaced itself, and how to clean up its timers and servers.
It works the same in `ende watch`.

In a packaged app `import.meta.hot` is `undefined`, so check it before use as
above.

## When the app is rebuilt

If nothing accepts an update, Ende builds the app again while the old one keeps
running, then stops the old one and launches the new one. State that only lives
in memory is lost. This also happens when:

- A file was removed.
- A worker uses the file, or it is imported as data: JSON, text, bytes or Wasm.
- The new code fails because an address is in use, for example by a server that
  an older copy of the module started.
- The new code imports a file that isn't part of the app yet.
- The module isn't embedded in the app, such as one that a framework's dev
  server loads or that an import map resolves.
- The compiler options can't be told from the nearest `ende.json`, because a
  flag or a workspace root sets some.
- The main module hasn't finished yet, because it awaits something at the top
  level.

If the build fails, the old app keeps running and the error is printed. Save
again to retry.

## Errors in new code

If the new code has a syntax error or throws while it loads, the error is
printed in the terminal and the app keeps its old code. Save a fixed version to
try again.

## What isn't tracked

- **Files the app doesn't import.** A change to HTML, CSS or scripts that only
  the page loads does nothing: reload the window to see it. The same goes for
  files the app reads itself, for example with `Ende.readTextFile`: if it reads
  them only once, restart it by hand.
- **The frontend of a framework project.** The framework's own dev server
  reloads that.

## Limitations and caveats

- `--hmr` is for development only. It packages nothing: it builds a throwaway
  library under `<ENDE_DIR>/desktop/` and runs it, so there is nothing to ship.
  Build without `--hmr` to make the app.
- Old copies of replaced modules stay in memory until the app restarts.
- `--hmr` works together with `--inspect` (see
  [DevTools](/runtime/desktop/devtools/)).
