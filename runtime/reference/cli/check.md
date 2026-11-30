---
last_modified: 2026-11-30
title: "ende check"
oldUrl: /runtime/manual/tools/check/
command: check
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende check"
description: "Download and type-check code without execution"
---

`ende check` type-checks your TypeScript (or JavaScript) code without running
it. This is useful in CI pipelines or before deploying to catch type errors
early. For more on TypeScript in Ende, see the
[TypeScript](/runtime/fundamentals/typescript/) guide.

## Basic usage

```sh
ende check main.ts
```

Check multiple files:

```sh
ende check src/server.ts src/utils.ts
```

## Scoping and excluding files

You can pass directories or globs as positional arguments to type-check a whole
tree at once:

```sh
ende check src/
ende check "src/**/*.ts"
```

To skip files or directories, use the top-level `exclude` field in `ende.json`.
It applies to `ende check` along with other subcommands like `ende fmt` and
`ende lint`:

```jsonc title="ende.json"
{
  "exclude": ["dist/", "vendor/", "**/*.generated.ts"]
}
```

See [include and exclude](/runtime/reference/ende_json/#include-and-exclude) in
the configuration reference for the full glob syntax, including how to
un-exclude a sub-path.

## Type-checking remote modules

By default, only local modules are type-checked. Use `--all` to also type-check
remote dependencies:

```sh
ende check --all main.ts
```

## Type-checking JavaScript files

If you have a JavaScript project and want to type-check it without adding
`// @ts-check` to every file, use the `--check-js` flag:

```sh
ende check --check-js main.js
```

## Output for scripts

`--json` prints every diagnostic of the type check as one JSON document on
stdout, with a `version` field (Ende NEXT_RELEASE+). The progress lines and the
final error still go to stderr, and the exit code is 1 when there are type
errors, as without `--json`:

```sh
$ ende check --json main.ts
{
  "version": 1,
  "diagnostics": [
    {
      "specifier": "file:///home/me/app/main.ts",
      "code": 2322,
      "category": "error",
      "message": "Type 'string' is not assignable to type 'number'.",
      "start": {
        "line": 0,
        "character": 6
      },
      "end": {
        "line": 0,
        "character": 11
      }
    }
  ]
}
```

- `specifier` is the file's URL, and `code` is the TypeScript error code.
- `category` is `error`, `warning`, `suggestion` or `message`.
- `start` and `end` count lines and characters from 0, so the example above is
  line 1, column 7 in an editor.

With no type errors, `diagnostics` is an empty array.

## Using in CI

`ende check` exits with a non-zero status code if there are type errors, making
it suitable for CI pipelines:

```sh
ende check main.ts && echo "Types OK"
```

Note that [`ende test`](/runtime/reference/cli/test/) and
[`ende bench`](/runtime/reference/cli/bench/) already perform type-checking by
default, so you don't need a separate `ende check` step if you're already
running tests. Use `ende check` when you want to type-check without running
anything — for example, as a fast early step in CI:

```sh
ende check main.ts
ende lint
ende test
```
