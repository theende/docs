---
last_modified: 2026-12-01
title: "ende install"
oldUrl:
  - /runtime/manual/tools/script_installer/
  - /runtime/reference/cli/script_installer/
  - /runtime/manual/tools/cache/
  - /runtime/reference/cli/cache/
command: install
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende install"
description: "Install and cache dependencies for your project"
---

`ende install` installs dependencies and caches them for your project. For more
on how Ende handles modules, see
[Modules and dependencies](/runtime/fundamentals/modules/).

## Examples

### ende install

Use this command to install all dependencies defined in
[`ende.json`](/runtime/fundamentals/configuration/). They are installed in the
global cache. It also records and approves changes to the extensions and
`isolate` rules `ende.json` declares (see
[below](#approving-extensions-and-isolate-rules)).

### ende install [PACKAGES]

Use this command to install particular packages and add them to `ende.json`.

```sh
ende install jsr:@ende/testing jsr:@ende/path
```

> [!TIP]
> You can also use `ende add` which is an alias to `ende install [PACKAGES]`

### ende install --entrypoint [FILES]

Use this command to install all dependencies that are used in the provided files
and their dependencies.

This is particularly useful if you use `jsr:`, `http:` or `https:` specifiers in
your code and want to cache all the dependencies before deploying your project.

```js title="main.js"
import * as colors from "jsr:@ende/fmt/colors";
import { join } from "jsr:@ende/path";
```

```sh
ende install -e main.js
Download jsr:@ende/fmt
Download jsr:@ende/path
```

### Approving extensions and isolate rules

> [!NOTE] Ende NEXT_RELEASE
>
> Approvals and `--yes` (`-y`) are new in this release.

`ende.lock` records what each [extension](/runtime/fundamentals/extensions/)
and each [`isolate` rule](/runtime/fundamentals/sandboxed_dependencies/) was
approved to run with. When one changes, `ende run` and the other commands stop
and point you here. `ende install` records new extensions, and with
`--entrypoint` new `isolate` rules, then shows each change and asks before
recording it:

```sh
$ ende install
Extension "@acme/greet" changed:
  grant (ende.json):
    - {"read":["./data"]}
    + {"read":["./data"],"net":["api.example.com"]}
  it will run with: read /Users/me/app/data
Approve these extension changes? [y/N] y
Recorded the approved changes to extension "@acme/greet" in ende.lock.
```

Answering no, or pressing Enter, leaves the lockfile as it was and exits with
an error. The question needs stdin and stderr on a terminal. Without one,
`ende install` prints the changes and refuses:

```sh
$ ende install </dev/null
Extension "@acme/greet" changed:
  grant (ende.json):
    - {"read":["./data"]}
    + {"read":["./data"],"net":["api.example.com"]}
  it will run with: read /Users/me/app/data
error: Extension changes need approval: run `ende install` where Ende can ask (stdin and stderr on a terminal) to review them, or `ende install --yes` to approve them. No changes were approved.
```

`--yes` (`-y`) approves every change without asking. `--no-prompt` or
`ENDE_NO_PROMPT` turns the question off, so only `--yes` approves. A frozen
lockfile (`--frozen`, or `"lock": { "frozen": true }`) can't take an approval,
so the command fails; pass `--frozen=false` to approve.
[`ende ci`](/runtime/reference/cli/ci/) never approves: it names the
`ende install` command to run locally instead.

`isolate` rules are recorded per entry point. Plain `ende install` records
none, and it and `ende install --entrypoint` warn about each rule still
unrecorded:

```sh
$ ende install
Warning ende.lock has no record of these isolate rules yet, so `ende ci` fails and the first run that imports them records them:
  isolate["./vendor/csv/"]
Run `ende install --entrypoint <entry>` with the entry points that import them (or, for a rule only a computed import() reaches, its sandboxed module), and commit ende.lock. Remove rules nothing imports.
```

Pass the entry points that import the rule, or, for a rule only a computed
`import()` reaches, the sandboxed module itself:

```sh
$ ende install --entrypoint main.ts
Recorded isolate["./vendor/csv/"] in ende.lock; it will run with: no permissions
```

A run that would give a sandbox more than any approved run is also approved per
entry point. The error names the command:

```sh
$ ende install --entrypoint main.ts --yes
isolate["./vendor/csv/"] changed:
  grant (ende.json):
    - []
    + {"read":["./data"]}
  new run from main.ts (asks for: no manifest): read /Users/me/app/data
  (never more than the app)
Recorded the approved changes to isolate["./vendor/csv/"] in ende.lock.
```

Only the workspace root's `extensions` and `isolate` apply. In a workspace
member's `ende.json`, either field makes `ende install` fail, with an error that
says to move it to the root.

### ende install --global [PACKAGE_OR_URL]

Use this command to install the provided package or script as a globally
available binary on your system.

This command creates a thin, executable shell script which invokes `ende` using
the specified CLI flags and main module. It is placed in the installation root.

Example:

```sh
ende install --global --allow-net --allow-read jsr:@ende/http/file-server
Successfully installed file-server
/Users/ende/.ende/bin/file-server
```

To change the executable name, use `--name`:

```sh
ende install -g -N -R --name serve jsr:@ende/http/file-server
```

> [!NOTE] Ende NEXT_RELEASE
>
> `--name` no longer has the short form `-n`, which other commands use for
> `--dry-run`. `-n` still works here for now, with a warning, and will stop
> working in a later release.

The executable name is inferred by default:

- Attempt to take the file stem of the URL path. The above example would become
  'file-server'.
- If the file stem is something generic like 'main', 'mod', 'index' or 'cli',
  and the path has no parent, take the file name of the parent path. Otherwise
  settle with the generic name.
- If the resulting name has an '@...' suffix, strip it.

To change the installation root, use `--root`:

```sh
ende install -g -N -R --root /usr/local/bin jsr:@ende/http/file-server
```

The installation root is determined, in order of precedence:

- `--root` option
- `ENDE_INSTALL_ROOT` environment variable
- `$HOME/.ende`

Executables are placed in the `bin` subdirectory of the installation root,
unless the root path already ends with `bin`, in which case it is used directly.
The resulting directory must be added to the path manually if required.

```sh
echo 'export PATH="$HOME/.ende/bin:$PATH"' >> ~/.bashrc
```

You must specify permissions that will be used to run the script at installation
time.

```sh
ende install -g -N -R jsr:@ende/http/file-server -- -p 8080
```

The above command creates an executable called `file_server` that runs with
network and read permissions and binds to port 8080.

For good practice, use the
[`import.meta.main`](/runtime/tutorials/module_metadata/) idiom to specify the
entry point in an executable script.

Example:

```ts
// https://example.com/awesome/cli.ts
async function myAwesomeCli(): Promise<void> {
  // -- snip --
}

if (import.meta.main) {
  myAwesomeCli();
}
```

When you create an executable script make sure to let users know by adding an
example installation command to your repository:

```sh
# Install using ende install

ende install -g --name awesome_cli https://example.com/awesome/cli.ts
```

### ende install --global --compile [PACKAGE_OR_URL]

Use this command to compile a package or script into a standalone,
self-contained binary. The resulting executable can be distributed and run
without requiring Ende to be installed on the target system.

```sh
ende install --global --compile -A --name satz jsr:@ende/satz/cli
```

This combines the behavior of [`ende compile`](/runtime/reference/cli/compile/)
with global installation — producing a native binary placed in the installation
root (same as `--global` without `--compile`).

## --quiet flag

The `--quiet` flag suppresses diagnostic output when installing dependencies.
When used with `ende install`, it will hide progress indicators, download
information, and success messages.

```sh
ende install --quiet jsr:@ende/http/file-server
```

This is useful for scripting environments or when you want cleaner output in CI
pipelines.

## Uninstall

You can uninstall dependencies or binary script with `ende uninstall` command:

```sh
ende uninstall express
Removed express
```

```sh
ende uninstall -g file-server
deleted /Users/ende/.ende/bin/file-server
deleted /Users/ende/.ende/bin/.file-server
Successfully uninstalled file-server
```

See [`ende uninstall` page for more details](/runtime/reference/cli/uninstall/).
