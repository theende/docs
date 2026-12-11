---
last_modified: 2026-12-10
title: "ende transpile"
command: transpile
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende transpile"
description: "Transpile TypeScript, JSX, or TSX to JavaScript"
---

The `ende transpile` command emits JavaScript from TypeScript, JSX, or TSX
sources. It's useful when you need plain `.js` output to ship to a runtime that
doesn't understand TypeScript, or to feed into a build step that expects
JavaScript.

For most workflows you do **not** need `ende transpile` — `ende run`,
`ende test`, and `ende serve` already accept `.ts` / `.tsx` files directly.
Reach for it when:

- You're shipping JavaScript to consumers that can't run TypeScript, such as a
  browser.
- A downstream tool only understands `.js`.
- You want pre-compiled `.js` checked into a build artifact rather than
  transpiled on the fly.

## Usage

```sh
ende transpile <files...> [flags]
```

`<files>` is one or more source file paths (globs are expanded by the shell).
`ende transpile` does **not** crawl a directory — pass the files you want
transpiled, optionally via a shell glob.

### Output modes

| Mode                           | Effect                                                           |
| ------------------------------ | ---------------------------------------------------------------- |
| _no output flag_               | Write the transpiled output to standard out.                     |
| `-o <path>`, `--output <path>` | Write the output to a single file. Conflicts with `--outdir`.    |
| `--outdir <dir>`               | Write each input file into `<dir>`, mirroring the source layout. |

```sh
# Print to stdout
ende transpile main.ts

# Write to a single file
ende transpile main.ts -o dist/main.js

# Transpile multiple files into an output directory
ende transpile src/main.ts src/helpers.ts --outdir dist

# Use a shell glob
ende transpile src/*.ts --outdir dist
```

### Input / output extension mapping

| Input  | Output | Source map |
| ------ | ------ | ---------- |
| `.ts`  | `.js`  | `.js.map`  |
| `.tsx` | `.js`  | `.js.map`  |
| `.jsx` | `.js`  | `.js.map`  |
| `.mts` | `.mjs` | `.mjs.map` |
| `.cts` | `.cjs` | `.cjs.map` |

A `.cts` file is emitted as CommonJS, so write it with `require()` (or
`import x = require()`) and `module.exports`. `ende transpile` doesn't convert
`import` and `export` statements to CommonJS: a `.cts` file that uses them is
refused with an error, since the `.cjs` file wouldn't be valid JavaScript.
Type-only imports, such as `import type { Stats } from "node:fs"`, are fine.
Rename the file to `.ts` to emit an ES module instead.

JSX transform, decorators, target, and other emit settings come from
`compilerOptions` in your `ende.json` (or `tsconfig.json`), so the output
matches what `ende run` would execute. See
[TypeScript compiler options](/runtime/fundamentals/typescript/#configuring-typescript-compiler-options)
for the full list.

### Source maps

Pass `--source-map` with one of:

| Mode       | Effect                                                 |
| ---------- | ------------------------------------------------------ |
| `none`     | (default) no source map                                |
| `inline`   | embed the source map as a `data:` comment in each file |
| `separate` | write a sibling `.js.map` (or `.mjs.map` / `.cjs.map`) |

```sh
ende transpile main.ts -o dist/main.js --source-map separate
```

An uncaught error in the output shows the line from your original source only
if the program could read it (Ende NEXT_RELEASE+): keep an `ende.json` in the
folder that holds `dist/` and the sources, or grant `--allow-read` for them.
Otherwise the stack trace points at the original file and position without the
line. See
[Source lines in error messages](/runtime/reference/permissions/#source-lines-in-error-messages).

### Import specifiers

Relative imports are rewritten to the names of the emitted files, so the output
runs without the sources (Ende 2026.10.22+). A specifier that starts with `./` or
`../` and names a `.ts`, `.tsx`, `.jsx`, `.mts`, or `.cts` file gets the output
extension from the table above, and keeps any query string or fragment:

| Source                   | Output                   |
| ------------------------ | ------------------------ |
| `import "./util.ts"`     | `import "./util.js"`     |
| `import "../view.tsx"`   | `import "../view.js"`    |
| `import "./lib.mts"`     | `import "./lib.mjs"`     |
| `import "./util.ts?v=1"` | `import "./util.js?v=1"` |

This applies to `import` and `export ... from` statements,
`import x = require()`, `import()` called with a string literal, and `import()`
types in declaration files. Everything else is left as written: `.js`, `.json`,
and `.d.ts` specifiers, `jsr:`, `https:`, bare, and absolute specifiers,
`import()` called with a variable or template literal, and plain `require()`
calls.

A rewritten import points at the file `ende transpile` would emit, so pass every
local file your inputs import, or the output won't find it.

### Type checking

`ende transpile` doesn't type-check by default. Pass `--check` to type-check the
inputs and the local modules they import before anything is written, or
`--check=all` to type-check remote modules too (Ende 2026.10.22+). If the check
fails, nothing is written.

```sh
ende transpile --check src/*.ts --outdir dist
```

`--declaration` type-checks local modules the same way, since `tsc` produces the
declarations. Add `--no-check` to write declarations even when there are type
errors.

### Type declarations

Use `--declaration` to emit `.d.ts` declaration files. Declarations are produced
by `tsc` (using the bundled TypeScript), so this flag honors the
`compilerOptions` from your `ende.json` / `tsconfig.json`.

`.d.ts` files are always written to disk — next to the source when no output
location is set, or into `--outdir` when one is supplied — even if the
JavaScript output is going to stdout or a single `-o` file.

```sh
ende transpile src/*.ts --outdir dist --declaration
```

When a declaration needs a type from a JSR package module that the file doesn't
import, the `.d.ts` names that module with a `jsr:` specifier for the package
export, pinned to the version that was type-checked, such as
`import("jsr:@scope/pkg@1.2.3/sub").Foo` (Ende NEXT_RELEASE+). If the package
doesn't export the module that declares the type, no `jsr:` specifier can reach
it, and `ende transpile` stops with an error. Give the declaration that uses the
type an explicit annotation with a type the package exports.

### Importing from the web

`--check` and `--declaration` load the modules your files import. As with
`ende check`, remote modules can only come from the default hosts unless you
pass `--allow-import` with the hosts to allow, and `--deny-import` refuses hosts
(Ende NEXT_RELEASE+). See
[Importing from the web](/runtime/reference/permissions/#importing-from-the-web).

```sh
ende transpile --check --allow-import=example.com main.ts --outdir dist
```

## How it differs from `tsc`

`ende transpile` and TypeScript's `tsc` overlap, but they aren't drop-in
replacements for each other:

| Concern                  | `ende transpile`                                       | `tsc`                            |
| ------------------------ | ------------------------------------------------------ | -------------------------------- |
| **Type checking**        | Off unless you pass `--check` or `--declaration`.      | Full type checking by default.   |
| **`.d.ts` generation**   | Yes, with `--declaration`. Delegates to bundled `tsc`. | Yes.                             |
| **JSR / remote imports** | Resolves them.                                         | Doesn't resolve them.            |
| **Config source**        | `ende.json` (or `tsconfig.json`).                      | `tsconfig.json` only.            |
| **Speed**                | Fast SWC-based emit.                                   | Slower (type-checking included). |

Without `--check` or `--declaration`, `ende transpile` emits code that fails to
type-check without complaint. Pass `--check`, or run
[`ende check`](/runtime/reference/cli/check/) separately, to surface type
errors.

## Caveats

- **No bundling.** Each input file produces one output file, and imports stay
  imports. Relative imports of TypeScript files are renamed to the emitted
  JavaScript files (see [Import specifiers](#import-specifiers)); `jsr:` and other
  remote imports are left as written, so the output only runs where they
  resolve.
- **No directory crawl.** Passing a directory does nothing — pass the files
  explicitly (`src/**/*.ts`) or via a glob.
- **Source maps and stdout.** `--source-map inline` works when writing to
  stdout; `separate` requires an output path it can write the map next to.

## See also

- [`ende check`](/runtime/reference/cli/check/) — type-check without emitting
- [TypeScript support](/runtime/fundamentals/typescript/) — overview of how
  TypeScript works in Ende
