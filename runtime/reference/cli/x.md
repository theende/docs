---
last_modified: 2026-11-30
title: "ende x"
command: x
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende x"
description: "Run a package from JSR or a URL with Ende."
---

`ende x` runs a package from JSR, or a script from a URL, without installing it
permanently.

## Installing the `dx` alias

For convenience, you can install `ende x` as a standalone `dx` binary that runs
with all permissions by default:

```sh
ende x --install-alias
```

Then use it directly:

```sh
dx jsr:@ende/http/file-server
```

You can customize the alias name:

```sh
ende x --install-alias=endex
```

## Basic usage

Run a JSR package:

```sh
ende x jsr:@ende/http/file-server
```

`ende x` is for packages and URLs. To run a local file, use
[`ende run`](/runtime/reference/cli/run/). Passing `ende x` a file that exists,
such as `./main.ts`, is a usage error, with exit code 2:

```sh
$ ende x ./main.ts
error: Use 'ende run' to run a local file directly, 'ende x' is intended for running commands from packages.
```

When the export to run has a different name than the package, name the package
with `--package`. `-p` still works for `--package` for now, with a warning, and
will stop working in a later release (Ende NEXT_RELEASE+).

## How it works

`ende x` downloads the package to the global cache (if not already cached),
resolves the package's binary entry point, and executes it. The package is not
added to your project's [`ende.json`](/runtime/fundamentals/configuration/).

## Approving the install

> [!NOTE] Ende NEXT_RELEASE
>
> Without a terminal to ask on, `ende x` now refuses to install a package unless
> `--yes` is given. It used to install it with only a warning.

The first time `ende x` runs a JSR package, and again with `--reload`, it asks
before installing it. A script URL is run without asking.

```sh
$ ende x jsr:@ende/http/file-server
Install jsr:@ende/http/file-server? [Y/n]
```

Enter (or `y`) installs it and `n` refuses. Ctrl-C or `q` cancels, and `ende x`
exits with code 130:

```sh
Cancelled. jsr:@ende/http/file-server was not installed.
```

`ende x` can ask only when stdin and stderr are both terminals. Otherwise, as
in CI or a pipe, it refuses and exits with code 1:

```sh
error: Ende can't ask whether to install jsr:@ende/http/file-server (stdin and stderr aren't both a terminal). Pass --yes to install it.
```

`--no-prompt` and `ENDE_NO_PROMPT` turn the question off, so with either of
them `ende x` refuses too.

Pass `--yes` (`-y`) to install without asking:

```sh
ende x --yes jsr:@ende/http/file-server
```

## Authoring a package that runs with `ende x`

JSR packages are run by pointing `ende x` at an export that executes when
imported, for example `ende x jsr:@ende/http/file-server`. To make your own JSR
package runnable, expose the entry point as a module export (guard top-level
side effects with `import.meta.main` so the module can still be imported as a
library), then document the subpath users should run, such as
`ende x jsr:@you/tool/cli`.

If you want the tool available as a permanent command rather than run on demand,
install it with [`ende install`](/runtime/reference/cli/install/) or compile it
to a standalone executable. See [Build CLI apps](/runtime/cli_apps/) for the
full workflow, and [Publishing modules](/runtime/packages/publishing/) for
publishing to JSR.

## Permissions

The executed package runs with the permissions you specify:

```sh
ende x --allow-read --allow-net jsr:@ende/http/file-server .
```

Or grant all permissions:

```sh
ende x -A jsr:@ende/http/file-server
```
