---
last_modified: 2026-11-30
title: "ende publish"
oldUrl: /runtime/manual/tools/publish/
command: publish
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende publish"
description: "Publish your package or workspace to the JSR registry"
---

`ende publish` publishes your package to the [JSR](https://jsr.io/) registry.

## Package Requirements

Your package must have a `name` and `version` and an `exports` field in its
[`ende.json`](/runtime/fundamentals/configuration/) or `jsr.json` file.

- The `name` field must be unique and follow the `@<scope_name>/<package_name>`
  convention.
- The `version` field must be a valid semver version. To bump it as part of your
  release flow, see [`ende bump-version`](/runtime/reference/cli/bump_version/).
- The `exports` field must point to the main entry point of the package. The
  exports field can either be specified as a single string, or as an object
  mapping entrypoint names to paths in your package.

Example:

```json title="ende.json"
{
  "name": "@scope_name/package_name",
  "version": "1.0.0",
  "exports": "./main.ts"
}
```

Before you publish your package, you must create it in the registry by visiting
[JSR - Publish a package](https://jsr.io/new).

## Excluding a workspace member

When run inside a [workspace](/runtime/fundamentals/workspaces/), `ende publish`
tries to publish every member that has a `name` and `exports`, and errors if any
of them is missing a `version`. To opt a member out, for example an internal
helper package that only exists to host shared `tasks`, set `"publish": false`
in that member's `ende.json`:

```jsonc title="internal-helpers/ende.json"
{
  "name": "@scope/internal-helpers",
  "publish": false
}
```

The member stays part of the workspace but is skipped by `ende publish`. See
[Excluding a workspace member from publish](/runtime/fundamentals/workspaces/#excluding-a-workspace-member-from-publish)
for the full discussion.

## Specifiers in published files

People who use your package don't have your import map, so `ende publish`
rewrites the specifiers in the files it uploads. Bare and import-mapped
specifiers become the relative paths or `jsr:` specifiers they resolve to. The
files on disk don't change.

The specifiers in the `@ts-types`, `@deno-types`, `@ende-types` and
`@ts-self-types` pragmas are rewritten too (Ende 2026.11.10+). JSR and Deno
don't know Ende's `@ende-types` alias, so `ende publish` also spells it
`@ts-types`. For example, with `"imports": { "lib/": "./lib/" }` in
`ende.json`:

```ts title="mod.ts (on disk)"
// @ende-types="lib/add.d.ts"
import { add } from "lib/add.js";
```

```ts title="mod.ts (published)"
// @ts-types="./lib/add.d.ts"
import { add } from "./lib/add.js";
```

## Authentication

Run in a terminal with no token, `ende publish` authenticates interactively.
On GitHub Actions it can publish without a token, using OIDC, when
the job has the `id-token: write` permission. Anywhere else, such as another CI
system, give it a token (Ende NEXT_RELEASE+):

- `--token-file <PATH>` reads the token from a file. On Linux and macOS, Ende
  warns when other users can read that file; make it private with
  `chmod 600 <PATH>`.
- `--token -` reads the token from stdin. If stdin is a terminal, that's a
  usage error (exit code 2): pipe the token in, as in
  `ende publish --token - < token.txt`.
- `ENDE_PUBLISH_TOKEN` holds the token, when neither `--token` nor
  `--token-file` is given.

A file, or stdin, must hold just one token: a second line is an error.

`--token <TOKEN>` still works, but other processes on the same machine can read
a command line, so it prints a warning:

```sh
$ ende publish --token c00921b1-0d4f-4d18-b8c8-ac98227f9275
Warning Other processes on this machine can read the value of --token. Use --token-file <PATH>, --token - (stdin) or ENDE_PUBLISH_TOKEN instead.
```

With no token and no terminal to authenticate in, `ende publish` stops:

```sh
error: No means to authenticate. Pass a token with --token-file <PATH>, --token - (stdin) or ENDE_PUBLISH_TOKEN.
```

### Registries other than jsr.io

The `JSR_URL` environment variable points `ende publish` at another registry.
`ende publish` then prints a `Registry:` line that names it. It refuses to
publish to a registry whose URL isn't `https`, so a token is never sent in the
clear. Plain `http` is allowed only for this machine (`localhost` or a loopback
address). A dry run sends nothing, so it isn't refused (Ende NEXT_RELEASE+).

```sh
$ JSR_URL=http://example.com/ ENDE_PUBLISH_TOKEN=... ende publish
Registry: example.com (from JSR_URL), not jsr.io
error: JSR_URL is http://example.com/, which isn't https, so ende publish won't send a token there. Use an https registry (http is allowed only on this machine).
```

## Examples

Publish your current workspace

```sh
ende publish
```

Publish your current workspace with a token from a file, bypassing interactive
authentication

```sh
ende publish --token-file ~/.jsr-token
```

Publish with a token read from stdin

```sh
ende publish --token - < token.txt
```

Publish and check for errors in remote modules

```sh
ende publish --check=all
```

Perform a dry run to simulate publishing (`-n` is short for `--dry-run`,
Ende NEXT_RELEASE+).

```sh
ende publish --dry-run
```

Publish using settings from a specific configuration file

```sh
ende publish --config custom-config.json
```
