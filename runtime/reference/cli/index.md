---
last_modified: 2026-11-30
title: "Ende CLI Subcommands"
oldUrl: "/runtime/reference/cli/all_commands"
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende help"
---

The Ende CLI (Command Line Interface) allows you to interact with the Ende
runtime environment from your terminal or command prompt. The CLI has a number
of subcommands that can be used to perform different tasks, check the links
below for more information on each subcommand.

## Execution

- [ende run](/runtime/reference/cli/run/) - run a script
- [ende serve](/runtime/reference/cli/serve/) - run a web server
- [ende task](/runtime/reference/cli/task/) - run a task
- [ende repl](/runtime/reference/cli/repl/) - starts a read-eval-print-loop
- [ende eval](/runtime/reference/cli/eval/) - evaluate provided script
- [ende watch](/runtime/reference/cli/watch/) - run a program, hot-replacing
  modules on change

## Dependency management

- [ende add](/runtime/reference/cli/add) - add dependencies
- [ende bump-version](/runtime/reference/cli/bump_version/) - bump the project
  version in `ende.json`
- [ende ci](/runtime/reference/cli/ci/) - install dependencies strictly from the
  lockfile
- ende cache - download and compile what a file imports, without running it.
  It has no page of its own;
  [`ende install --entrypoint`](/runtime/reference/cli/install/) also caches
  what a file imports
- [ende grants](/runtime/reference/cli/grants/) - show which dependencies run
  sandboxed and what each may do
- [ende install](/runtime/reference/cli/install/) - install a dependency or a
  script
- [ende link](/runtime/reference/cli/link/) - link a local JSR package into the
  project
- [ende list](/runtime/reference/cli/list/) - list the project's dependencies
- [ende uninstall](/runtime/reference/cli/uninstall/) - uninstall a dependency
  or a script
- [ende remove](/runtime/reference/cli/remove) - Remove dependencies
- [ende outdated](/runtime/reference/cli/outdated) - view or update outdated
  dependencies
- [ende unlink](/runtime/reference/cli/unlink/) - remove a linked package
- [ende update](/runtime/reference/cli/update/) - update dependencies
- [ende why](/runtime/reference/cli/why/) - explain why a package is in the
  dependency tree

## Tooling

- [ende bench](/runtime/reference/cli/bench/) - benchmarking tool
- [ende check](/runtime/reference/cli/check/) - type check your program without
  running it
- [ende clean](/runtime/reference/cli/clean/) - remove the cache directory
- [ende compile](/runtime/reference/cli/compile/) - compile a program into a
  standalone executable
- [ende completions](/runtime/reference/cli/completions/) - generate shell
  completions
- [ende coverage](/runtime/reference/cli/coverage/) - generate test coverage
  reports
- [ende create](/runtime/reference/cli/create/) - scaffold a new project from a
  template
- [ende doc](/runtime/reference/cli/doc/) - generate documentation for a module
- [ende desktop](/runtime/reference/cli/desktop/) - build a desktop app from the
  current Ende project
- [ende fmt](/runtime/reference/cli/fmt/) - format your code
- [ende info](/runtime/reference/cli/info/) - inspect an ES module and all of
  its dependencies
- [ende init](/runtime/reference/cli/init/) - create a new project
- [ende lint](/runtime/reference/cli/lint/) - lint your code
- [ende lsp](/runtime/reference/cli/lsp/) - language server protocol integration
- [ende publish](/runtime/reference/cli/publish/) - publish a module to JSR
- [ende test](/runtime/reference/cli/test/) - run your tests
- [ende transpile](/runtime/reference/cli/transpile/) - transpile TypeScript,
  JSX, or TSX to JavaScript
- [ende types](/runtime/reference/cli/types/) - print runtime types
- [ende upgrade](/runtime/reference/cli/upgrade/) - upgrade Ende to the latest
  version
- [ende x](/runtime/reference/cli/x/) - run a JSR package or a script URL

## Getting help

`ende --help` lists the commands, the global options, the environment variables
Ende reads and its exit codes (Ende NEXT_RELEASE+). `ende <command> --help` (or
`ende help <command>`) shows a command's examples (Ende NEXT_RELEASE+), usage
and options.

Two help contexts show more (Ende NEXT_RELEASE+):

- `--help=unstable` also lists the `--unstable-*` flags.
- `--help=full` lists every flag, including ones the normal help leaves out.

```sh
ende run --help=unstable
```

Any other context is a usage error.

## Running a file

`ende <file>` is short for `ende run <file>`. A word counts as a file only if it
has an extension, a `/` (or `\` on Windows), or a URL scheme. Any other word
is a command, and an unknown one is an error (Ende NEXT_RELEASE+):

```sh
$ ende format
error: unknown command 'format'

  tip: a similar command exists: 'fmt'
  tip: to run a file named 'format', use `ende ./format` or `ende run format`
```

See [`ende run`](/runtime/reference/cli/run/#running-a-file-without-an-extension)
for running a file with no extension.

## Exit codes

> [!NOTE] Ende NEXT_RELEASE
>
> Usage errors exit with code 2. They used to exit with code 1.

| Code  | Meaning                                                                                         |
| ----- | ----------------------------------------------------------------------------------------------- |
| `0`   | Success.                                                                                        |
| `1`   | A failure while running: an uncaught error, failed tests, lint or format problems, type errors. |
| `2`   | A usage error: an unknown command or flag, or a missing or bad value.                           |
| `70`  | An unstable API was used without its `--unstable-*` flag.                                       |
| `130` | Interrupted (Ctrl-C).                                                                           |

A program's own exit code (`Ende.exit(n)`) and a task's exit code pass through
unchanged.

## Color

> [!NOTE] Ende NEXT_RELEASE
>
> Ende no longer colors its output in pipes, and `--no-color` and
> `ENDE_NO_COLOR` are new.

Ende colors its own output (progress, errors, reports) only when both stdout and
stderr are terminals, and `TERM` isn't `dumb`. So `ende test 2>log` prints no
color on the terminal either. In a program, `console.log` and `console.error`
decide for their own stream, and `Ende.noColor` follows stdout.

These settings change that, strongest first:

- `--no-color` or `ENDE_NO_COLOR` turns color off, even with `FORCE_COLOR` set.
- `FORCE_COLOR` turns color on, even when the output isn't a terminal and even
  with `NO_COLOR` or `TERM=dumb` set. `FORCE_COLOR=0` turns it off.
- `NO_COLOR` turns color off.

With `TERM=dumb`, Ende also sends no cursor movement codes, and asks its
questions as plain lines.

## Output for scripts

Commands that print a report can print it in a form other programs can read
(Ende NEXT_RELEASE+):

- `--json` prints one JSON document on stdout, with a `version` field. It's on
  [`check`](/runtime/reference/cli/check/),
  [`grants`](/runtime/reference/cli/grants/),
  [`list`](/runtime/reference/cli/list/),
  [`outdated`](/runtime/reference/cli/outdated/),
  [`task`](/runtime/reference/cli/task/) (the task list),
  [`test`](/runtime/reference/cli/test/) and
  [`why`](/runtime/reference/cli/why/), as well as on `info`, `lint`, `doc` and
  `bench`, which had it before.
- `--plain` prints one record per line, tab-separated, with no table and no
  color. It's on `list`, `outdated`, `task` and `why`.

## Other

- [Unstable feature flags](/runtime/reference/cli/unstable_flags/)
- [Integrating the Ende LSP](/runtime/reference/lsp_integration/)
