---
last_modified: 2026-11-30
title: "ende eval"
oldUrl: /runtime/manual/tools/eval/
command: eval
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende eval"
description: "Evaluate JavaScript and TypeScript code in the command line"
---

`ende eval` executes a string of code directly from the command line without
needing a file. Unlike `ende run`, **`ende eval` runs with all permissions
enabled by default**.

The `--deny-*` flags still apply, so you can take back part of that access:

```sh
ende eval --deny-write=./data "Ende.writeTextFileSync('data/out.txt', 'x')"
# error: Uncaught (in promise) NotCapable: Requires write access to "data/out.txt", run again with the --allow-write flag
```

> [!NOTE] Ende NEXT_RELEASE
>
> Earlier releases accepted `--deny-read`, `--deny-write` and the other
> `--deny-*` flags on `ende eval` but ignored them.

## Basic usage

```sh
ende eval "console.log('Hello from Ende')"
```

TypeScript works out of the box:

```sh
ende eval "const greeting: string = 'Hello'; console.log(greeting)"
```

## Printing expression results

Use `--print` (or `-p`) to evaluate an expression and print its result, similar
to `node -p`:

```sh
ende eval -p "1 + 2"
# 3

ende eval -p "Ende.version"
# { ende: "2.x.x", v8: "...", typescript: "..." }
```

## Reading from stdin

Combine with piped input for quick data processing:

```sh
echo '{"name":"ende"}' | ende eval -p "
  const text = await new Response(Ende.stdin.readable).text();
  JSON.parse(text).name
"
```
