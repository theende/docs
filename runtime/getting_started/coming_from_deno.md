---
last_modified: 2026-12-10
title: Coming from Deno
description: "Move a Deno project to Ende: what keeps working, what to rename, how to replace npm and Node imports, and which Deno features Ende removed."
---

Ende is a fork of [Deno](https://github.com/denoland/deno), and most Deno
projects run on it unchanged. Install Ende, run your project, and follow the
warnings it prints. This page walks through what keeps working, what to rename,
and what to replace.

## Run your project as it is

[Install Ende](/runtime/getting_started/installation/), then run your entry
point the way you ran it with Deno:

```sh
ende run --allow-net main.ts
```

Your code and config keep working without changes:

- The `Deno` global is a permanent alias of `Ende`, so `Deno.serve()` and
  `Ende.serve()` are the same function.
- `deno.json`, `deno.jsonc` and `deno.lock` are read when no `ende.*` file
  exists.
- `DENO_*` environment variables are read when their `ENDE_*` counterpart isn't
  set, except the [folder variables](#folder-variables-arent-read).
- `deno-lint-ignore` and `deno-fmt-ignore` comments are still honored.

Each fallback prints a deprecation warning, so the warnings double as a to-do
list for the rest of this page.

## Rename config files and variables

Rename these at your own pace. When both names exist, the `ende` one wins.

| Deno            | Ende            |
| --------------- | --------------- |
| `deno.json`     | `ende.json`     |
| `deno.jsonc`    | `ende.jsonc`    |
| `deno.lock`     | `ende.lock`     |
| `DENO_*`        | `ENDE_*`        |
| `deno-*-ignore` | `ende-*-ignore` |

A `deno.json` or `deno.jsonc` in the same folder as an `ende.json` or
`ende.jsonc` is never read. Ende says so (Ende 2026.12.01+):

```console
Warning /home/me/project/deno.json is ignored because ende.json is in the same folder. Remove it, or move its settings into ende.json.
```

Renaming `Deno.` to `Ende.` in your code is optional. One exception:
`Deno.version.deno` no longer exists, so read `Ende.version.ende` instead.

Types pragmas need no change either: `// @deno-types` and `// @ts-types` keep
working, and Ende adds `// @ende-types` as an alias of `@ts-types`
(Ende 2026.11.10+). See
[Providing types in the importer](/runtime/fundamentals/typescript/#providing-types-in-the-importer).

See [Config files](/runtime/fundamentals/configuration/) and
[Environment variables](/runtime/reference/env_variables/) for details.

### Folder variables aren't read

> [!NOTE] Ende 2026.12.01
>
> Earlier releases read these variables as fallbacks too.

Ende never reads the `DENO_*` variables that name a place to write:
`DENO_DIR`, `DENO_INSTALL_ROOT`, `DENO_COVERAGE_DIR`, `DENO_REPL_HISTORY` and
`DENO_AUDIT_PERMISSIONS`. They belong to Deno, which is often installed beside
Ende, and a stray `DENO_DIR` mustn't move Ende's cache into Deno's. When one of
them is set and its `ENDE_*` name isn't, Ende prints a note the first time it
would read it:

```console
Warning DENO_DIR is set, but Ende doesn't read it. Set ENDE_DIR to move Ende's cache.
```

Set the `ENDE_*` name if you want the setting. Every other `DENO_*` variable
still falls back, with a deprecation warning:

```console
Warning DENO_NO_PROMPT is deprecated. Use ENDE_NO_PROMPT instead.
```

## Env files set only your program's variables

A Deno project's `.env` file may set Deno's own settings, such as `DENO_DIR`,
`DENO_CERT` or `HTTPS_PROXY`. Ende loads the file with `--env-file` as Deno
does, but skips variables like these with a warning, so they no longer take
effect (Ende 2026.12.01+). Set them in the shell instead. See
[What an env file can't set](/runtime/reference/env_variables/#what-an-env-file-cant-set)
for the full list.

## localStorage is kept outside the cache

Deno keeps `localStorage` data in its cache folder, `DENO_DIR`. Ende keeps it in
its data folder, so [`ende clean`](/runtime/reference/cli/clean/) doesn't delete
it (Ende 2026.12.01+). Data a program saved under Deno isn't carried over. See
[Web Storage](/runtime/reference/web_platform_apis/#web-storage) for the
location.

## Adjust scripts that call the CLI

> [!NOTE] Ende 2026.12.01
>
> These command-line changes are new in this release.

A few command-line habits from Deno work differently in Ende:

- **Script names need an extension or a path.** A bare word runs as a script
  only if it has an extension, a `/` (or `\` on Windows) or a URL scheme. Any
  other word is a command, so `ende myscript` for a file named `myscript` is an
  unknown command. Run it with `ende ./myscript` or `ende run myscript`:

  ```console
  $ ende myscript
  error: unknown command 'myscript'

    tip: `./myscript` exists: run `ende ./myscript`
  ```

- **Usage errors exit with code 2.** An unknown command or flag, or a missing or
  bad value, exits with `2` instead of `1`. Other failures still exit with `1`,
  and Ctrl-C with `130`. See [Exit codes](/runtime/reference/cli/#exit-codes).
- **Some short flags moved,** so each letter means one thing on every command:
  `-n` now means `--dry-run` wherever a command has one, and
  `install --name`, `task --filter`, `outdated --update`, `clean --except` and
  `x --package` lost their short letters. The old letters still work for one
  release, with a warning:

  ```console
  Warning `-f` for `--filter` is deprecated and will stop working in a later release; use `--filter`.
  ```

- **`--lock` needs `=` for a path.** Write `--lock=ende.lock`. A bare `--lock`
  means the default lockfile, so in `ende check --lock main.ts` the `main.ts` is
  the file to check.
- **`ende audit` isn't `deno audit`.** It is an alias of
  [`ende grants`](/runtime/reference/cli/grants/) that warns, and it goes away
  in a later release.

## Replace npm and Node imports

Ende doesn't support npm packages, Node built-ins or CommonJS. Imports of
`npm:` and `node:*` specifiers fail with an error naming the import, and
`package.json` and `node_modules` are ignored. Dependencies come from
[JSR](https://jsr.io) and URLs.

For each npm package, look for a JSR equivalent, or use a web platform API. The
Node globals have web-standard replacements:

```ts
// Before
import { readFileSync } from "node:fs";
const text = readFileSync("config.txt", "utf8");
const port = process.env.PORT;
const bytes = Buffer.from("hello");

// After
const text = Ende.readTextFileSync("config.txt");
const port = Ende.env.get("PORT");
const bytes = new TextEncoder().encode("hello");
```

For zlib, use
[`CompressionStream` and `DecompressionStream`](/runtime/reference/web_platform_apis/#compressionstream-and-decompressionstream),
or `Ende.Inflater` and `Ende.deflateSync` for synchronous and incremental work
(Ende 2026.10.22+).

See [Modules](/runtime/fundamentals/modules/) and
[Dependency management](/runtime/packages/) for how imports work in Ende.

## Switch to the Ende standard library

The standard library is published as `@ende/*` on JSR. Replace `@std/*` imports
with their `@ende/*` counterparts:

```sh
ende remove @std/assert
ende add jsr:@ende/assert
```

Some `@std/*` packages read `Deno.version.deno` and break on Ende, so switch
even if your imports seem to work. Browse the packages in the
[standard library reference](/runtime/reference/std/).

## Intentional differences

> [!NOTE] Ende 2026.12.01
>
> These differences are new in this release.

Ende keeps Deno's permission model but closes some gaps in it on purpose. Code
that relied on them fails with `NotCapable` or a load error:

- **Deny rules hold through symlinks.** A `--deny-read` or `--deny-write` rule
  also matches with symlinks resolved, on the rule and on the path. If `link`
  points to `real`, `--deny-read=link` denies `real/secret.txt` too. On macOS
  that includes `/tmp` and `/var`, which are symlinks into `/private`. The rule
  keeps covering `real` when `link` is deleted or re-pointed (Ende
  NEXT_RELEASE+). See
  [Symbolic links](/runtime/reference/permissions/#symbolic-links).
- **Renaming a directory needs write access to all of it.** `Ende.rename` on a
  directory is denied when a `--deny-write` rule covers anything inside it, as
  a recursive `Ende.remove` already was. It needs read access to all of it too
  (Ende NEXT_RELEASE+), so a `--deny-read` or `--ignore-read` rule inside it
  also denies the rename. `Ende.copyFile` refuses a directory with a
  `TypeError`. See
  [File system access](/runtime/reference/permissions/#file-system-access).
- **`ende eval` honors deny flags.** It still allows everything by default, but
  `--deny-read`, `--deny-write` and the other `--deny-*` flags now apply. See
  [`ende eval`](/runtime/reference/cli/eval/).
- **Remote modules can't redirect to other schemes.** A module fetched over
  `http:` or `https:` can redirect only to another `http:` or `https:` URL, also
  when the redirect comes from the cache. See
  [Importing from the Web](/runtime/reference/permissions/#importing-from-the-web).
- **Imports from outside the project folder need read access** (Ende
  NEXT_RELEASE+). Deno loads any local file in the static module graph without
  flags. In Ende, importing a file from outside the folder of your `ende.json`
  (or the main module's folder), code or data, needs `--allow-read` for it, and
  a `--deny-read=<path>` rule refuses every import of that path. In a monorepo,
  put an `ende.json` in the folder that holds both, or grant `--allow-read` for
  the shared folder. See
  [Imports from outside the project folder](/runtime/reference/permissions/#imports-from-outside-the-project-folder).
- **Lint plugins run with no permissions** (Ende NEXT_RELEASE+). Deno runs them
  with read and env access. In Ende, a plugin gets only the name and text of the
  file being linted, in `ende lint` and in the language server. A local plugin
  must be inside the project folder, and it can import local files only as code
  (`.ts`, `.tsx`, `.mts`, `.js`, `.jsx` or `.mjs`). `jsr:` and `https:` plugins
  still work. See [Permissions](/runtime/reference/lint_plugins/#permissions) in
  the lint plugins guide.
- **Errors show source lines only from files the program may read** (Ende
  NEXT_RELEASE+). Deno reads any local file a source map names to show a line
  of it under an uncaught error. Ende reads it only with read access, or from
  inside the project folder, and otherwise leaves the line out of the stack
  trace. Running transpiled code from `dist/` with maps that point at `../src`?
  Put an `ende.json` in the folder that holds both. See
  [Source lines in error messages](/runtime/reference/permissions/#source-lines-in-error-messages).

Ende is also stricter about where credentials and local traffic go:

- **Auth tokens go only to the host they name.** Deno sends a token for
  `example.com` to its subdomains too. Ende sends it to `example.com` alone, and
  warns when a subdomain would have got it; add a `*.example.com` entry for the
  subdomains. See
  [Matching hosts](/runtime/packages/private_repositories/#matching-hosts).
- **Proxies from the environment skip this machine.** `HTTP_PROXY`,
  `HTTPS_PROXY` and `ALL_PROXY` don't apply to `localhost`, names under it or
  loopback addresses, as in browsers. See
  [Proxies](/runtime/reference/env_variables/#proxies).

Web Crypto and the global object follow the web specs more closely (Ende
NEXT_RELEASE+), which can break code written for Deno:

- **SHA-3 keys have no JWK `alg` names.** Deno exports and imports the
  non-standard names `RS3-*`, `PS3-*`, `RSA-OAEP3-*` and `HS3-*`. In Ende,
  exporting an RSA key with a SHA-3 hash as a JWK rejects with a
  `NotSupportedError` (export it as `"spki"` or `"pkcs8"`), an HMAC key with a
  SHA-3 hash exports a JWK without `alg`, and importing a JWK with one of those
  names rejects with a `DataError`. See
  [SHA-3 hash algorithms](/runtime/reference/web_platform_apis/#sha-3-hash-algorithms).
- **ECDSA and ECDH JWKs have no `alg`.** Deno sets `alg` on the JWKs it exports
  for these keys, such as `ES256` for a P-256 ECDSA key. The spec sets none, and
  neither does Ende. JWKs exported by Deno still import.
- **KDF keys are never extractable.** Deno ignores `extractable: true` when it
  imports an `HKDF`, `PBKDF2` or Argon2 key. Ende rejects it with a
  `SyntaxError`; pass `false`.
- **The newer algorithms have no `"raw"` format.** `AES-OCB`, `KMAC128`,
  `KMAC256` and Argon2 keys use `"raw-secret"`, as `ChaCha20-Poly1305` keys
  already did; `"raw"` rejects with a `NotSupportedError`.
- **`ML-DSA` `verify` rejects a long `context`.** A `context` longer than 255
  bytes makes `verify` reject with an `OperationError`, as `sign` does. Deno
  returns `false`.
- **Byte-sized parameters are range-checked.** A `tagLength` (AES-GCM, AES-OCB,
  ChaCha20-Poly1305) or AES-CTR `length` outside 0 to 255, or a missing
  ChaCha20-Poly1305 `iv`, rejects with a `TypeError` before the key is checked.
  Deno rejects a too-large `tagLength` or `length` with an `OperationError`.
- **Global attributes are read-only.** `crypto`, `navigator`, `localStorage`,
  `sessionStorage`, `caches` and `closed` have a getter and no setter, as in
  browsers. Deno ignores an assignment to them; Ende throws a `TypeError` in
  strict-mode code, which includes every ES module. To swap one out in a test,
  use `Object.defineProperty(globalThis, "crypto", { value, configurable: true })`.
- **`name` holds a string.** Deno keeps whatever you assign to the global
  `name`. Ende converts it to a string, as browsers do: `name = 1` stores `"1"`,
  and `name = Symbol()` throws a `TypeError`. See
  [Global object](/runtime/reference/web_platform_apis/#global-object).
- **Global functions reject a foreign `this`.** `fetch`, `atob`, `btoa`,
  `queueMicrotask`, `structuredClone`, `createImageBitmap`, `alert`, `confirm`,
  `prompt` and `close`, and in a worker `postMessage` and `importScripts`,
  throw a `TypeError` when called on anything other than the global object,
  `undefined` or `null`, as browsers do; `fetch` and `createImageBitmap` return
  a promise rejected with one. Deno ignores `this` for these. Code that keeps
  `fetch` in an object and calls it as a method, such as
  `const options = { fetch }; options.fetch(url)`, now fails: store
  `fetch.bind(globalThis)` or `(input, init) => fetch(input, init)` instead.
- **EventTarget methods reject a proxy.** `addEventListener`,
  `removeEventListener` and `dispatchEvent` called on a `Proxy` of an
  `EventTarget`, or of the global object, throw a `TypeError`, as in browsers.
  Call them on the target itself.
- **The global object's prototype can't be changed.**
  `Object.setPrototypeOf(globalThis, proto)` throws a `TypeError`, and
  `Reflect.setPrototypeOf` returns `false`, unless `proto` is already its
  prototype.
- **Worker globals live on `WorkerGlobalScope.prototype`.** In a worker,
  `fetch`, `setTimeout`, `onerror` and the other members that aren't the
  worker's own are inherited rather than own properties of `self`, as in
  browsers. `"fetch" in self` is still `true`, but `Object.hasOwn(self, "fetch")`
  and `Object.keys(self)` no longer see them.

Ende also adds ways to run part of a program with its own permissions, which
Deno doesn't have:

- [Sandboxed dependencies](/runtime/fundamentals/sandboxed_dependencies/): name
  a dependency in the `isolate` key of `ende.json` and it runs in its own worker
  with only the permissions its rule grants, never more than the app.
- [Extensions](/runtime/fundamentals/extensions/): plugins imported as
  `extension:@scope/name`, each in its own worker with the permissions you grant
  it in `ende.json`.
- [`ende grants`](/runtime/reference/cli/grants/) reports which dependencies
  run sandboxed, what each may do, and whether the lockfile pins them.

`-A` doesn't widen either kind of sandboxed code. See
[Permissions](/runtime/fundamentals/security/#permissions) in the security
guide.

## Drop features Ende removed

Ende removed these Deno features. Removed `--unstable-*` flags print a tip
saying they aren't supported, and removed `unstable` entries in `ende.json` are
ignored with a warning.

| Removed                                      | What to do instead                                                                    |
| -------------------------------------------- | ------------------------------------------------------------------------------------- |
| Deno KV (`Deno.openKv`) and KV Connect       | Use any database; [Disc](https://disc.sh) generates TypeScript types from your schema |
| `deno bundle` and `Deno.bundle`              | Use an external bundler, or ship modules as they are                                  |
| Deno Deploy, `deno sandbox` and tunneling    | Build a binary with `ende compile` and host it anywhere                               |
| `deno jupyter`                               | No replacement                                                                        |
| `deno pack`, `deno audit`, `approve-scripts` | Not needed without npm packages                                                       |
| NAPI native addons                           | Use [FFI](/runtime/fundamentals/ffi/)                                                 |
| `--unstable-tsgo`                            | Use `--unstable-tsc7` for TypeScript 7 (Ende 2026.11.10+)                             |

`"unstable": ["tsgo"]` in `ende.json` is ignored as an unknown feature rather
than a removed one: `ende run` and `ende test` warn that it isn't a valid
unstable feature, and `ende check` doesn't mention it.

For older APIs such as `Deno.run` and `deno vendor`, see
[Removed and deprecated APIs](/runtime/reference/migrate_deprecations/). For
the flags that remain, see
[Unstable feature flags](/runtime/reference/cli/unstable_flags/).
