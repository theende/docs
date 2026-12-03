---
last_modified: 2026-12-03
title: "ende lint"
oldUrl:
  - /runtime/tools/linter/
  - /runtime/fundamentals/linting_and_formatting/lint-cli-ref
  - /runtime/manual/tools/lint/
  - /runtime/manual/tools/linter/
  - /runtime/reference/cli/linter/
command: lint
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende lint"
description: "Run the Ende linter to check your code for errors and apply automated fixes"
---

Ende ships with a built-in linter that analyzes your code for potential errors,
bugs, and stylistic issues. For a broader overview, see
[Linting and Formatting](/runtime/lint_and_format/).

## Basic usage

Lint all TypeScript and JavaScript files in the current directory:

```sh
ende lint
```

Lint specific files or directories:

```sh
ende lint src/ main.ts
```

## Watch mode

Automatically re-lint files when they change:

```sh
ende lint --watch
```

## Linting stdin

Pass `-` to lint code piped through stdin. `--ext` says what kind of code it is,
since there's no file name to tell (the default is TypeScript):

```sh
cat main.jsx | ende lint - --ext=jsx
```

When stdin and stderr are both terminals, `ende lint -` first prints
`Reading from stdin (Ctrl-D to finish)` to stderr (on Windows,
`Ctrl-Z, then Enter, to finish`), so it doesn't look stuck while it waits for
input (Ende 2026.12.01+). `-q` hides the line.

## Using in CI

`ende lint` exits with a non-zero status code when it finds violations, making
it suitable for CI pipelines:

```sh
ende lint
ende fmt --check
ende test
```

## Available rules

Ende's linter includes over 100 rules. View all available rules:

```sh
ende lint --rules
```

For a full list with documentation, visit the [lint rules](/lint/) reference.

## Configuring rules in `ende.json`

Customize which rules are active in your `ende.json`:

```json title="ende.json"
{
  "lint": {
    "rules": {
      "tags": ["recommended"],
      "include": ["ban-untagged-todo"],
      "exclude": ["no-unused-vars"]
    }
  }
}
```

- **`tags`** — rule sets to enable. Available tags: `recommended`, `fresh`
- **`include`** — additional individual rules to enable
- **`exclude`** — rules to disable even if included by a tag

Many rules do not belong to any tag (for example `eqeqeq` or `no-console`).
Those rules are not enabled by `tags` and must be turned on by listing them
individually in `include`. You can check whether a rule has a tag with
`ende lint --rules` or on each rule's page in the [lint rules](/lint/)
reference.

See the [Configuration](/runtime/reference/ende_json/#linting) page for all
available options.

## Including and excluding files

Specify which files to lint in `ende.json`:

```json title="ende.json"
{
  "lint": {
    "include": ["src/"],
    "exclude": ["src/testdata/", "src/generated/**/*.ts"]
  }
}
```

You can also exclude files from the command line:

```sh
ende lint --ignore=dist/,build/
```

## Lint plugins

You can extend the linter with custom rules using
[lint plugins](/runtime/reference/lint_plugins/).

Plugins run with no permissions (Ende NEXT_RELEASE+): they get the name and text
of the file being linted and nothing else. A local plugin must be inside the
project folder. See [Permissions](/runtime/reference/lint_plugins/#permissions).

## Ignore directives

### File level

To ignore a whole file use `// ende-lint-ignore-file` at the top of the file:

```ts
// ende-lint-ignore-file

function foo(): any {
  // ...
}
```

You can also specify the reason for ignoring the file:

```ts
// ende-lint-ignore-file -- reason for ignoring

function foo(): any {
  // ...
}
```

The ignore directive must be placed before the first statement or declaration:

```ts
// Copyright 2026 the Ende authors. All rights reserved. MIT license.

/**
 * Some JS doc
 */

// ende-lint-ignore-file

import { bar } from "./bar.js";

function foo(): any {
  // ...
}
```

You can also ignore certain diagnostics in the whole file:

```ts
// ende-lint-ignore-file no-explicit-any no-empty

function foo(): any {
  // ...
}
```

If there are multiple `// ende-lint-ignore-file` directives, all but the first
one are ignored:

```ts
// This is effective
// ende-lint-ignore-file no-explicit-any no-empty

// But this is NOT effective
// ende-lint-ignore-file no-debugger

function foo(): any {
  debugger; // not ignored!
}
```

### Line level

To ignore specific diagnostics use `// ende-lint-ignore <codes...>` on the
preceding line of the offending line.

```ts
// ende-lint-ignore no-explicit-any
function foo(): any {
  // ...
}

// ende-lint-ignore no-explicit-any explicit-function-return-type
function bar(a: any) {
  // ...
}
```

You must specify the names of the rules to be ignored.

You can also specify the reason for ignoring the diagnostic:

```ts
// ende-lint-ignore no-explicit-any -- reason for ignoring
function foo(): any {
  // ...
}
```

## Ignore `ban-unused-ignore` itself

`ende lint` provides [`ban-unused-ignore` rule](/lint/rules/ban-unused-ignore/),
which will detect ignore directives that don't ever suppress certain
diagnostics. This is useful when you want to discover ignore directives that are
no longer necessary after refactoring the code.

In a few cases, however, you might want to ignore `ban-unused-ignore` rule
itself. One of the typical cases would be when working with auto-generated
files; it makes sense to add file-level ignore directives for some rules, and
there's almost no need for detecting unused directives via `ban-unused-ignore`
in this case.

You can use `// ende-lint-ignore-file ban-unused-ignore` as always if you want
to suppress the rule for a whole file:

```ts
// ende-lint-ignore-file ban-unused-ignore no-explicit-any

// `no-explicit-any` isn't used but you'll get no diagnostics because of ignoring
// `ban-unused-ignore`
console.log(42);
```

Do note that ignoring `ban-unused-ignore` itself only works via file-level
ignore directives. This means that per line directives, like
`// ende-lint-ignore ban-unused-ignore`, don't work at all. If you want to
ignore `ban-unused-ignore` for some special reasons, make sure to add it as a
file-level ignore directive.
