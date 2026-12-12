---
last_modified: 2026-12-11
title: "ende compile"
oldUrl:
  - /runtime/manual/tools/compile/
  - /runtime/manual/tools/compiler/
  - /runtime/reference/cli/compiler/
command: compile
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende compile"
description: "Compile your code into a standalone executable"
---

## Flags

As with [`ende install`](/runtime/reference/cli/install/), the runtime flags
used to execute the script must be specified at compilation time. This includes
permission flags.

```sh
ende compile --allow-read --allow-net jsr:@ende/http/file-server
```

[Script arguments](/runtime/run/#passing-script-arguments) can be partially
embedded.

```sh
ende compile --allow-read --allow-net jsr:@ende/http/file-server -p 8080

./file_server --help
```

### Narrowing permissions on the host

A compiled binary takes no permission flags: every argument goes to the program.
To give one host less than the binary was compiled with, set an `ENDE_ALLOW_*`
environment variable when running it. Each one replaces the compiled allow list
for its kind:

| Variable            | Narrows          |
| ------------------- | ---------------- |
| `ENDE_ALLOW_NET`    | `--allow-net`    |
| `ENDE_ALLOW_READ`   | `--allow-read`   |
| `ENDE_ALLOW_WRITE`  | `--allow-write`  |
| `ENDE_ALLOW_ENV`    | `--allow-env`    |
| `ENDE_ALLOW_RUN`    | `--allow-run`    |
| `ENDE_ALLOW_SYS`    | `--allow-sys`    |
| `ENDE_ALLOW_FFI`    | `--allow-ffi`    |
| `ENDE_ALLOW_IMPORT` | `--allow-import` |

- The value is a comma-separated list in the same syntax as the flag.
- An unset variable keeps the compiled grant. An empty value means no access of
  that kind.
- Every entry must already be granted by the compiled permissions. If one isn't,
  the binary exits before running the program:
  `error: ENDE_ALLOW_READ entry "/etc" is not granted by the permissions this binary was compiled with`.
  So these variables can only narrow access, never widen it.
- Deny flags given at compile time still apply.
- `ENDE_ALLOW_RUN` names a [desktop app's sidecar](/runtime/reference/permissions/#desktop-app-sidecars)
  by its absolute path, as `Ende.sidecarPath()` returns it. A `sidecar:<name>`
  entry stops the binary before it runs (Ende NEXT_RELEASE+):
  `ENDE_ALLOW_RUN entry "sidecar:ffmpeg" is invalid: give the sidecar's path, as Ende.sidecarPath("ffmpeg") returns it`.

This lets one build serve every host. For example, build a runner once with
broad permissions:

```sh
ende compile --allow-net --allow-read --allow-write --allow-run=git runner.ts
```

Then narrow it in each host's systemd unit:

```ini
[Service]
ExecStart=/usr/local/bin/runner
Environment=ENDE_ALLOW_NET=ci.example.com:443
Environment=ENDE_ALLOW_READ=/var/lib/runner,/etc/runner/token
Environment=ENDE_ALLOW_WRITE=/var/lib/runner
```

`--allow-run` stays as compiled because `ENDE_ALLOW_RUN` isn't set. A program
listed in `--allow-run` but missing from the host's `PATH` grants nothing, and
the binary doesn't warn about it at startup.

## Watch mode

Pass `--watch` to rebuild the executable whenever a file in the compile graph
changes:

```sh
ende compile --watch main.ts
```

Use `--watch-exclude` to keep specific paths from triggering a rebuild, and
`--no-clear-screen` to preserve the terminal output between rebuilds:

```sh
ende compile --watch --watch-exclude=./dist --no-clear-screen main.ts
```

## Cross Compilation

You can cross-compile binaries for other platforms by using the `--target` flag.

```
# Cross compile for Apple Silicon
ende compile --target aarch64-apple-darwin main.ts

# Cross compile for Windows with an icon
ende compile --target x86_64-pc-windows-msvc --icon ./icon.ico main.ts
```

### Supported Targets

Ende supports cross compiling to all targets regardless of the host platform.

| OS      | Architecture | Target                      |
| ------- | ------------ | --------------------------- |
| Windows | x86_64       | `x86_64-pc-windows-msvc`    |
| macOS   | ARM64        | `aarch64-apple-darwin`      |
| Linux   | x86_64       | `x86_64-unknown-linux-gnu`  |
| Linux   | ARM64        | `aarch64-unknown-linux-gnu` |

These are the platforms Ende releases are built for. Intel Macs
(`x86_64-apple-darwin`) and Windows on ARM (`aarch64-pc-windows-msvc`) aren't
supported.

## The endert binary

`ende compile` embeds your program into `endert` ("Ende runtime"): a stripped
build of Ende that contains only what's needed to run a compiled program, with
none of the tooling subcommands. Using `endert` as the base instead of the full
`ende` binary is what keeps compiled executables smaller.

The first time you compile for a given Ende version and target, Ende downloads
the matching `endert-<target>.zip` from `dl.ende.sh` and caches it in
`ENDE_DIR`. This is also how cross-compilation works: compiling with `--target`
fetches that platform's `endert`. Subsequent compiles reuse the cached binary
and work offline.

To use a custom or locally built runtime as the base, set the `ENDERT_BIN`
environment variable to its path. A development build of Ende also picks up an
`endert` binary placed next to the `ende` executable in a `target` folder; a
release build never does (Ende 2026.12.01+).

### Runtime archive checks

> [!NOTE] Ende 2026.12.01
>
> Earlier releases trusted the downloaded archive, and the cached copy, on HTTPS
> alone.

Each Ende release embeds the SHA-256 sum of every runtime archive published for
its version, and checks the archive against it before using it:

- A downloaded archive that doesn't match is refused, and isn't cached. The
  compile fails with an error that includes:

  ```console
  The runtime archive endert-x86_64-unknown-linux-gnu.zip downloaded from https://dl.ende.sh/release/v<version>/endert-x86_64-unknown-linux-gnu.zip does not match the SHA-256 sum embedded in ende, so it was not used or saved.
    expected: <sha256>
    actual:   <sha256>
  ```

- A cached archive that doesn't match is downloaded again, and the new download,
  checked the same way, replaces it:

  ```console
  Warning The cached runtime archive <ENDE_DIR>/dl/release/v<version>/endert-x86_64-unknown-linux-gnu.zip does not match the SHA-256 sum embedded in ende, so it is downloaded again.
    expected: <sha256>
    actual:   <sha256>
  ```

- An archive Ende has no sum for is refused before anything is downloaded.
  Releases publish only the V8 archives, so this includes `--engine quickjs`
  (see [Choosing a JavaScript engine](#choosing-a-javascript-engine)). The
  error includes:

  ```console
  No SHA-256 sum for the runtime archive endert-quickjs-x86_64-unknown-linux-gnu.zip is embedded in this ende, so it can't be checked. Ende releases publish the V8 runtime archives (not --engine quickjs) for x86_64-unknown-linux-gnu, aarch64-unknown-linux-gnu, x86_64-pc-windows-msvc, aarch64-apple-darwin.
  ```

[`ende desktop`](/runtime/desktop/distribution/) checks its runtime library
archive (`libendert-<target>.zip`) the same way. A runtime you name with
`ENDERT_BIN` or `ENDERT_DESKTOP_BIN` is used as it is, without a check. A build
of Ende that isn't a release, such as one you built yourself, has no sums to
check against: it uses the archives as earlier releases did, and notes that at
the debug log level (`-L debug`). [`ende upgrade`](/runtime/reference/cli/upgrade/)
doesn't use these sums.

## Choosing a JavaScript engine

> [!CAUTION]
> `--engine quickjs` is experimental and subject to change. Ende releases don't
> publish the QuickJS runtime archives yet, so a release build of Ende refuses
> it (see [Runtime archive checks](#runtime-archive-checks)).

Compiled binaries run on V8 by default. The `--engine` flag lets you build
against QuickJS instead, which produces a smaller executable:

```sh
# Default, same as omitting the flag
ende compile --engine v8 main.ts

# Build a binary that runs on QuickJS
ende compile --engine quickjs main.ts
```

The same flag is available on [`ende desktop`](/runtime/desktop/distribution/),
where it selects the engine embedded in the app's runtime library.

Trade-offs to weigh before shipping a QuickJS binary:

- **Security updates.** The QuickJS backend does not receive the same security
  updates as V8. Don't use it for programs that run untrusted input.
- **Performance.** QuickJS is an interpreter with no JIT, so compute-heavy code
  runs slower than on V8. Startup and memory use are lower.
- **Maturity.** The backend is experimental; behavior differences from V8 are
  possible, so test your program with the engine you intend to ship.

Each engine has its own prebuilt runtime: with `--engine quickjs`, Ende looks
for `endert-quickjs-<target>.zip` (or `libendert-quickjs-<target>.zip` for
`ende desktop`) instead of the default `endert-<target>.zip`. Ende releases
don't publish the QuickJS archives yet, so a release build of Ende refuses
`--engine quickjs` before downloading anything (see
[Runtime archive checks](#runtime-archive-checks)). If you override the base runtime with `ENDERT_BIN` (or a development build's
`endert` next to `ende`), that binary is used as-is: `--engine` is then ignored
and Ende prints a warning.

## Icons

It is possible to add an icon to the executable by using the `--icon` flag when
targeting Windows. The icon must be in the `.ico` format.

```
ende compile --icon icon.ico main.ts

# Cross compilation with icon
ende compile --target x86_64-pc-windows-msvc --icon ./icon.ico main.ts
```

## Dynamic Imports

By default, statically analyzable dynamic imports (imports that have the string
literal within the `import("...")` call expression) will be included in the
output.

```ts
// calculator.ts and its dependencies will be included in the binary
const calculator = await import("./calculator.ts");
```

But non-statically analyzable dynamic imports won't:

```ts
const specifier = condition ? "./calc.ts" : "./better_calc.ts";
const calculator = await import(specifier);
```

To include non-statically analyzable dynamic imports, specify an
`--include <path>` flag.

```sh
ende compile --include calc.ts --include better_calc.ts main.ts
```

## Imports from outside the project folder

> [!NOTE] Ende NEXT_RELEASE
>
> Earlier releases embedded every local file in the module graph.

A local file imported from outside the
[project folder](/runtime/reference/permissions/#imports-from-outside-the-project-folder),
code or data, is embedded only when the `--allow-read` you compile with covers
it, as `ende run` would need. Otherwise compiling fails:

```console
$ ende compile app/main.ts
error: Requires read access to "/work/repo/outside/secret.txt", which is imported as text from outside the project folder "/work/repo/app". Run again with --allow-read=/work/repo/outside/secret.txt, or put an ende.json in a folder that holds both
    at file:///work/repo/app/main.ts:2:21
```

```sh
ende compile --allow-read=outside app/main.ts
```

The entry point and the files you pass to `--include` are embedded either way.
Embedded files load without flags when the binary runs.
[`ende desktop`](/runtime/reference/cli/desktop/) embeds files the same way.

## Including Data Files or Directories

You can include files or directories in the executable by specifying them via
the `--include <path>` flag.

```sh
ende compile --include names.csv --include data main.ts
```

Then read the file relative to the directory path of the current module via
`import.meta.dirname`:

```ts
// main.ts
const names = Ende.readTextFileSync(import.meta.dirname + "/names.csv");
const dataFiles = Ende.readDirSync(import.meta.dirname + "/data");

// use names and dataFiles here
```

Note this currently only works for files on the file system and not remote
files.

`--include` treats embedded `.js` and `.ts` files as module-graph roots, so it
resolves and transpiles them. To embed files exactly as they are, without any
module resolution, use `--include-as-is` instead. This is the right choice for
pre-built frontend bundles (for example Vite or webpack output) that are already
processed and would fail to resolve as Ende modules:

```sh
ende compile --include-as-is ./dist main.ts
```

### Configuring `include` / `exclude` in `ende.json`

The `--include` and `--exclude` paths can be set declaratively in `ende.json` so
you don't have to repeat them on every `ende compile` invocation:

```jsonc title="ende.json"
{
  "compile": {
    "include": ["names.csv", "data", "worker.ts"],
    "exclude": ["data/secrets", "**/*.test.ts"]
  }
}
```

CLI flags are merged with the config: `--include` and `--exclude` add to the
lists in `ende.json` rather than replacing them. See the
[Compile config](/runtime/reference/ende_json/#compile-config) section in the
configuration guide for more details, including how to declare `permissions` on
the same block.

## Workers

Similarly to non-statically analyzable dynamic imports, code for
[workers](../web_platform_apis/#web-workers) is not included in the compiled
executable by default. There are two ways to include workers:

1. Use the `--include <path>` flag to include the worker code.

```sh
ende compile --include worker.ts main.ts
```

2. Import worker module using a statically analyzable import.

```ts
// main.ts
import "./worker.ts";
```

```sh
ende compile main.ts
```

## Extensions and isolate rules

A compiled executable can't start the workers that
[extensions](/runtime/fundamentals/extensions/) and
[`isolate` rules](/runtime/fundamentals/sandboxed_dependencies/) run in, so
`ende compile` refuses a program that uses them, rather than run their code
with the program's permissions (Ende 2026.12.01+). A program that imports an
extension:

```sh
$ ende compile main.ts
Check main.ts
error: ende compile doesn't support extensions yet: "extension:@acme/x"
```

An `ende.json` with `isolate` rules, whether or not the program imports what
they match:

```sh
$ ende compile main.ts
error: ende compile doesn't support "isolate" rules yet: a compiled app can't run its sandboxed dependencies in sandboxes. Remove "isolate" from ende.json to compile.
```

`ende desktop` refuses both with the same messages.

## Self-Extracting Executables

By default, compiled executables serve embedded files from an in-memory virtual
file system. The `--self-extracting` flag changes this behavior so that the
binary extracts all embedded files to disk on first run and uses real file
system operations at runtime.

```sh
ende compile --self-extracting main.ts
```

This is useful for scenarios where code needs real files on disk, such as native
addons or native code that reads relative files.

The extraction directory is chosen in order of preference:

1. `<exe_dir>/.<exe_name>/<hash>/` (next to the compiled binary)
2. Platform data directory fallback:
   - Linux: `$XDG_DATA_HOME/<exe_name>/<hash>` or
     `~/.local/share/<exe_name>/<hash>`
   - macOS: `~/Library/Application Support/<exe_name>/<hash>`
   - Windows: `%LOCALAPPDATA%\<exe_name>\<hash>`

Files are only extracted once — subsequent runs reuse the extracted directory if
it already exists and the hash matches.

### Trade-offs

Self-extracting mode enables broader compatibility, but comes with some
trade-offs:

- **Initial startup cost**: The first run takes longer due to file extraction.
- **Disk usage**: Extracted files take up additional space on disk.
- **Memory usage**: Higher memory usage since embedded content can no longer be
  referenced as static data.
- **Tamper risk**: Users or other code can modify the extracted files on disk.

## Code Signing

### macOS

By default, on macOS, the compiled executable will be signed using an ad-hoc
signature which is the equivalent of running `codesign -s -`:

```sh
ende compile -o main main.ts
codesign --verify -vv ./main

./main: valid on disk
./main: satisfies its Designated Requirement
```

You can specify a signing identity when code signing the executable just like
you would do with any other macOS executable:

```sh
codesign -s "Developer ID Application: Your Name" ./main
```

Refer to the
[official documentation](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution)
for more information on codesigning and notarization on macOS.

### Windows

On Windows, the compiled executable can be signed using the `SignTool.exe`
utility.

```sh
ende compile -o main.exe main.ts
signtool sign /fd SHA256 main.exe
```

## Persistent storage in executables

A compiled binary is treated as a standalone application, so origin-bound
storage persists across runs in the platform's application data directory
(`%LOCALAPPDATA%` on Windows, `~/Library/Application Support` on macOS,
`$XDG_DATA_HOME` on Linux):

[`localStorage`](/runtime/reference/web_platform_apis/#web-storage) and the
[Web Cache API](/api/web/~/Cache/) read and write to that directory.

Each compiled app gets its own location derived from its identity, so separate
apps do not share storage. That identity comes from the `--app-name` flag, which
is baked in at compile time and falls back to the output file name when omitted:

```sh
ende compile --app-name my-app main.ts
```

Because the name (not the module path) drives the directory, the store stays
stable across runs even if you rename the binary, two binaries built with the
same `--app-name` share a store, and differently named apps stay isolated.
Recompiling with a different `--app-name` starts a fresh store.
