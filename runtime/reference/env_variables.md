---
last_modified: 2026-12-01
title: "Environment variables"
description: "A guide to working with environment variables in Ende. Learn about Ende.env API, .env file support, CLI configuration, and special environment variables that control Ende's behavior."
oldUrl:
  - /runtime/manual/basics/env_variables/
  - /runtime/reference/cli/env_variables/
---

There are a few ways to use environment variables in Ende:

## Built-in Ende.env method

The Ende runtime offers built-in support for environment variables with
[`Ende.env`](https://docs.ende.sh/api/ende/~/Ende.env).

[`Ende.env`](/api/ende/~/Ende.Env/#env) has getter and setter methods. Here is
example usage:

```ts
Ende.env.set("FIREBASE_API_KEY", "examplekey123");
Ende.env.set("FIREBASE_AUTH_DOMAIN", "firebasedomain.com");

console.log(Ende.env.get("FIREBASE_API_KEY")); // examplekey123
console.log(Ende.env.get("FIREBASE_AUTH_DOMAIN")); // firebasedomain.com
console.log(Ende.env.has("FIREBASE_AUTH_DOMAIN")); // true
```

## .env file

Ende also supports `.env` files. You can tell Ende to read environment variables
from `.env` with the `--env-file` flag, for example:

```sh
ende run --env-file main.ts
```

This will read the `.env` file from the current working directory or the first
parent directory that contains one. If you want to load environment variables
from a different file, you can specify that file as a parameter to the flag.

When a bare `--env-file` finds no `.env` file, Ende prints a warning and runs the
program anyway. A file you name, as in `--env-file=.env.local`, must exist and
be readable: otherwise Ende stops with an error before running anything
(Ende NEXT_RELEASE+):

```console
$ ende run --env-file=.env.local main.ts
error: The environment file '.env.local' given to --env-file was not found.
```

Variables that are already set in the environment keep their values: an env
file doesn't overwrite them.

You can pass multiple `--env-file` flags (e.g.,
`ende run --env-file=.env.one --env-file=.env.two --allow-env <script>`) to load
variables from multiple files.

A UTF-8 byte order mark (BOM) at the start of a `.env` file is ignored, so it
doesn't become part of the first variable's name (Ende 2026.11.10+).

> [!NOTE]
> When multiple declarations for the same environment variable exist within a
> single `.env` file, the first occurrence is applied. However, if the same
> variable is defined across multiple `.env` files (using multiple `--env-file`
> arguments), the value from the last file specified takes precedence. This
> means that the first occurrence found in the last `.env` file listed will be
> applied. Binaries built with `ende compile --env-file` follow the same rules
> (Ende NEXT_RELEASE+).

### What an env file can't set

> [!NOTE] Ende NEXT_RELEASE
>
> Env files can't set Ende's own settings from this release on. Earlier
> releases set every variable in the file.

An env file holds the variables of your program. It can't change how Ende
itself behaves, or how the tools Ende runs behave, so a project's `.env` can't
move Ende's folders, send `ende publish` to another registry or route downloads
through a proxy. Ende skips such a variable and warns once for each one:

```console
Warning ENDE_DIR in /home/me/project/.env is ignored: env files can only set variables for your program, not Ende's own settings or those of the tools it runs. Set it in the shell instead.
```

A skipped variable isn't set at all, so child processes don't get it either:
not the commands of `ende task`, and not the `git` that `ende publish` runs. Set
it in the shell when you need it. `--quiet` hides the warning.

The rule applies wherever Ende reads an env file: `--env-file` on any command,
the reload of env files under `--watch`, and the env files that
[`ende compile --env-file`](/runtime/reference/cli/compile/) embeds in a binary,
which are checked when you compile.

An env file can't set:

- any name that starts with `ENDE_`, `DENO_`, `ENDERT_` or `DENORT_`, except
  the ones listed below;
- any name that starts with `LD_` or `DYLD_` (the dynamic loader), `GIT_` (git)
  or `OTEL_` (OpenTelemetry);
- the folders Ende reads: `HOME`, `USERPROFILE`, `APPDATA`, `LOCALAPPDATA`,
  `XDG_CONFIG_HOME`, `XDG_DATA_HOME` and `XDG_CACHE_HOME`;
- where `ende publish` sends a package and its signature, and the checks it can
  skip: `JSR_URL`, `FULCIO_URL`, `REKOR_URL`,
  `DISABLE_JSR_MANIFEST_VERIFICATION_FOR_TESTING` and `DISABLE_JSR_PROVENANCE`;
- proxies: `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY` and `NO_PROXY`;
- the GitHub Actions values that `ende publish` puts in a provenance statement:
  `ACTIONS_ID_TOKEN_REQUEST_URL`, `ACTIONS_ID_TOKEN_REQUEST_TOKEN`,
  `GITHUB_ACTIONS`, `GITHUB_EVENT_NAME`, `GITHUB_REF`, `GITHUB_REPOSITORY`,
  `GITHUB_REPOSITORY_ID`, `GITHUB_REPOSITORY_OWNER_ID`, `GITHUB_RUN_ATTEMPT`,
  `GITHUB_RUN_ID`, `GITHUB_SERVER_URL`, `GITHUB_SHA`, `GITHUB_WORKFLOW_REF` and
  `RUNNER_ENVIRONMENT`;
- TLS settings: `SSLKEYLOGFILE`, `SSL_CERT_FILE` and `SSL_CERT_DIR`;
- `PATHEXT` and `DEVELOPER_DIR`, which pick the executable that Windows, or
  Apple's `xcrun`, runs.

Names match in any case, so `http_proxy` is skipped too. Other `GITHUB_` and
`SSL` names, such as `GITHUB_TOKEN`, belong to your program and can be set.

An env file also can't change an Ende setting you made in the shell under the
other spelling. When the shell has `ENDE_HTTP_TIMEOUT` or `DENO_HTTP_TIMEOUT`,
an env file's value for either name is skipped silently, as a variable the
shell already set always is. On Windows, names match in any case here too.
`ENDE_ALLOW_<KIND>` is the exception: Ende reads it under the `ENDE_` name
only, so an env file's `ENDE_ALLOW_READ` applies even when the shell has
`DENO_ALLOW_READ` (Ende NEXT_RELEASE+).

These Ende variables can be set from an env file, and so can their `DENO_`
spellings:

- `ENDE_AUTH_TOKENS`, whose tokens Ende keeps apart and ranks after your own
  (see [the tokens file](/runtime/packages/private_repositories/#the-tokens-file)),
  and `ENDE_PUBLISH_TOKEN`
- `ENDE_ALLOW_<KIND>` (every name that starts with `ENDE_ALLOW_`)
- `ENDE_NO_PROMPT` and `ENDE_NO_UPDATE_CHECK`
- `ENDE_HTTP_TIMEOUT` and `ENDE_JOBS`
- `ENDE_TRACE_PERMISSIONS` and `ENDE_NO_FILTER_FRAMES`
- `ENDE_TEST_SANITIZE_OPS`, `ENDE_TEST_SANITIZE_RESOURCES` and
  `ENDE_SLOW_TEST_TIMEOUT`

`ENDE_LOG` and `ENDE_NO_COLOR` (and their `DENO_` spellings) aren't on the
list: Ende sets up its logging and color before it reads env files, so from an
env file they would do nothing. They get the warning instead. Set them in the
shell.

## [`@ende/dotenv`](/runtime/reference/std/dotenv/)

The `dotenv` package in the Standard Library can be used to load environment
variables from `.env`.

Let's say you have an `.env` file that looks like this:

```sh
GREETING="Hello, world."
```

Import the `load` module to auto-import from the `.env` file and into the
process environment.

```ts
import { load } from "jsr:@ende/dotenv";

const env = await load({
  // optional: choose a specific path (defaults to ".env")
  envPath: ".env.local",
  // optional: also export to the process environment (so Ende.env can read it)
  export: true
});

console.log(env.GREETING);
console.log(Ende.env.get("GREETING"));
```

Run this with `ende run --allow-read --allow-env app.ts`.

Further documentation for `.env` handling can be found in the
[@ende/dotenv](https://jsr.io/@ende/dotenv/doc) documentation.

## Set a variable when running a command

As with other CLI commands, you can set environment variables before running a
command like so:

```shell
MY_VAR="my value" ende run main.ts
```

This can be useful when you want to vary a task based on an environment
variable, and can be helpfully combined with
[`ende task`](/runtime/reference/cli/task/) commands like so:

```jsonc title="ende.json"
{

  ...
  
  "tasks": {
    "build:full": {
      "description": "Build the site with all features",
      "command": "BUILD_TYPE=FULL ende run main.ts"
    },
    "build:light": {
      "description": "Build the site without expensive operations",
      "command": "BUILD_TYPE=LIGHT ende run main.ts"
    }
  }
}
```

> [!NOTE] Variables with spaces
>
> When setting environment variables that contain space characters in a `.env`
> file, ensure you enclose the value in quotes. For example:
>
> ```shell
> MY_VAR="my value with spaces"
> ```

## Special environment variables

The Ende runtime has these special environment variables.

| name                             | description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ENDE_AUTH_TOKENS                 | A semi-colon separated list of bearer tokens and hostnames to use when fetching remote modules from private repositories<br/>(e.g. `abcde12345@ende.sh;54321edcba@github.com`). Child processes inherit it. Tokens can also go in the `auth_tokens` file in Ende's config folder, which keeps them out of the environment, so programs Ende starts that aren't `ende` don't see them (any `ende` reads the file itself); set in the shell, this variable wins over the file for a host both name. Tokens from an env file rank after both, and aren't set under this name. Tokens aren't sent over plain `http`, except to `localhost`, names under it and loopback addresses. A token goes only to the host it names: `*.example.com` covers the subdomains of `example.com`, but not `example.com` itself. See [the tokens file](/runtime/packages/private_repositories/#the-tokens-file) and [Matching hosts](/runtime/packages/private_repositories/#matching-hosts) (Ende NEXT_RELEASE+). |
| ENDE_AUTO_SERVE                  | Set to make `ende run` behave like [`ende serve`](/runtime/reference/cli/serve/) when the entrypoint has `export default { fetch }`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ENDE_TLS_CA_STORE                | Comma-separated list of order dependent certificate stores.<br/>Possible values: `system`, `mozilla`. Defaults to `mozilla`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ENDE_CACHE_DB_MODE               | Where the [Cache API](/runtime/reference/web_platform_apis/#cache-api) keeps its database: `disk` (the default) or `memory`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ENDE_CERT                        | Load certificate authorities from a PEM encoded file. The file can contain more than one certificate, each in its own PEM block. This is the environment variable form of the `--cert` flag.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ENDE_COVERAGE_DIR                | Set the directory for collecting coverage profile data. This option only works for [`ende test` subcommand](/runtime/reference/cli/test/).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ENDE_DIR                         | Set the cache directory. Ende's config folder (the tokens file) and data folder (`localStorage`) don't move with it; see [Config and data locations](/runtime/getting_started/installation/#config-and-data-locations) (Ende NEXT_RELEASE+).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ENDE_EMIT_CACHE_MODE             | Set to `disable` to stop caching transpiled sources. `normal` (the default) caches them.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ENDE_HTTP_TIMEOUT                | Seconds to wait on a server when fetching modules and packages: to connect, and for each piece of data, not the whole download. `0` waits forever. Defaults to 30 seconds to connect and 60 for data. The `--http-timeout` flag takes precedence. It doesn't apply to `fetch()` in your program (Ende NEXT_RELEASE+).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ENDE_INSTALL_ROOT                | Set the installation root for `ende install` and the [install scripts](/runtime/getting_started/installation/). Executables are placed in its `bin` subdirectory, unless the path already ends with `bin` (defaults to `$HOME/.ende`, i.e. executables go to `$HOME/.ende/bin`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ENDE_REPL_HISTORY                | Set REPL history file path History file is disabled when the value is empty <br/>(defaults to `$ENDE_DIR/ende_history.txt`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ENDE_TSC_BIN                     | Path to a TypeScript 7 `tsc` to use with [`--unstable-tsc7`](/runtime/fundamentals/typescript/#type-checking-with-typescript-7) instead of the one built into Ende. A relative path is resolved against the current directory (Ende 2026.11.10+).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ENDE_NO_COLOR                    | Set to a non-empty value to turn off colored output, even with `FORCE_COLOR` set (as `--no-color` does) (Ende NEXT_RELEASE+).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ENDE_NO_PROMPT                   | Set to disable permission prompts on access<br/>(alternative to passing `--no-prompt` on invocation)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ENDE_NO_UPDATE_CHECK             | Set to disable checking if a newer Ende version is available. `0`, `false` and an empty value keep the check on (Ende NEXT_RELEASE+).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ENDE_PATCH_REACT_CVE             | Set to a non-empty value other than `0` to patch known React Server Components vulnerabilities (CVE-2025-55182, CVE-2025-55184) in the affected `react-server-dom-*` builds as they load.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ENDE_PUBLISH_TOKEN               | The API token for [`ende publish`](/runtime/reference/cli/publish/) when neither `--token` nor `--token-file` is given (Ende NEXT_RELEASE+).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ENDE_SERVE_ADDRESS               | Override the address of the first `Ende.serve` call (not in workers): `tcp:<ip>:<port>`, `unix:<path>` or `vsock:<cid>:<port>`<br/>(e.g. `tcp:0.0.0.0:8080`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ENDE_SERVE_AUTOMATIC_COMPRESSION | Set to turn on automatic response body compression in `Ende.serve` by default. `0` and `false` leave it off.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ENDE_USE_CGROUPS                 | Set to take V8's memory limit from the process's cgroup (Linux).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ENDE_USR2_MEMORY_TRIM            | Set to make Ende try to free memory when it receives `SIGUSR2` (Linux only).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ENDE_V8_FLAGS                    | Set V8 command line options                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ENDE_JOBS                        | Number of parallel workers used for the `--parallel` flag with the test subcommand.<br/>Defaults to number of available CPUs.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ENDE_ALLOW_\<KIND\>              | Set when running a binary built with [`ende compile`](/runtime/reference/cli/compile/#narrowing-permissions-on-the-host) to narrow its `--allow-<kind>` list for that host. KIND is `NET`, `READ`, `WRITE`, `ENV`, `RUN`, `SYS`, `FFI` or `IMPORT`. Same syntax as the flag; an empty value means no access. An entry the binary wasn't compiled with is an error.<br/>(e.g. `ENDE_ALLOW_READ=/var/lib/app`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ENDE_AUDIT_PERMISSIONS           | Audit every permission access. Set to a file path to write JSONL, or to the literal value `otel` to emit OpenTelemetry log records via the configured OTel exporter. See [permissions audit](/runtime/reference/permissions/) for the field set.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ENDE_TRACE_PERMISSIONS           | Set to `1` to enable stack traces in permission prompts (disabled by default because collecting traces costs performance)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ENDE_WEBGPU_TRACE                | Path to a directory to output a [WGPU trace](https://github.com/gfx-rs/wgpu/pull/619) to when using the WebGPU API                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ENDE_WEBGPU_BACKEND              | Select the backend WebGPU will use, or a comma separated list of backends in order of preference. Possible values are `vulkan`, `dx12`, `metal`, or `opengl`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| FORCE_COLOR                      | Set to color output even when it isn't a terminal, and even with `NO_COLOR` or `TERM=dumb` set. `--no-color` and `ENDE_NO_COLOR` still turn it off, and `FORCE_COLOR=0` turns color off (Ende NEXT_RELEASE+).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| HTTP_PROXY                       | Proxy address for HTTP requests (module downloads, fetch). Not used for `localhost`, names under it or loopback addresses; see [Proxies](#proxies) (Ende NEXT_RELEASE+).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| HTTPS_PROXY                      | Proxy address for HTTPS requests (module downloads, fetch). Not used for `localhost`, names under it or loopback addresses; see [Proxies](#proxies) (Ende NEXT_RELEASE+).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| NO_COLOR                         | Set to a non-empty value to turn off colored output, unless `FORCE_COLOR` is set                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| NO_PROXY                         | Comma-separated list of hosts which do not use a proxy (module downloads, fetch)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| SSLKEYLOGFILE                    | Write TLS session keys to this file in the NSS key log format, for inspecting encrypted traffic with tools like Wireshark                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

## Proxies

> [!NOTE] Ende NEXT_RELEASE
>
> Proxies from the environment no longer apply to this machine. Earlier
> releases sent requests for `localhost` through them too.

`HTTP_PROXY`, `HTTPS_PROXY` and `ALL_PROXY` send module downloads and `fetch`
requests through a proxy, and `NO_PROXY` lists hosts that skip it. As in
browsers, Ende doesn't use these proxies for requests to this machine:
`localhost`, names under it such as `app.localhost`, and loopback addresses
such as `127.0.0.1`, `[::1]` and `[::ffff:127.0.0.1]`. Those requests go
straight to the local server, so
[auth tokens](/runtime/packages/private_repositories/) for local hosts never
reach the proxy.

A local debugging proxy such as mitmproxy, set through these variables, no
longer sees that traffic. To send a program's requests to this machine through a
proxy, pass the proxy to
[`Ende.createHttpClient`](/api/ende/~/Ende.createHttpClient/), which uses it for
every host not listed in `NO_PROXY`:

```ts
const client = Ende.createHttpClient({
  proxy: { url: "http://localhost:8080" }
});
await fetch("http://localhost:3000/", { client });
```

## Colored output

> [!NOTE] Ende NEXT_RELEASE
>
> `--no-color`, `ENDE_NO_COLOR`, `FORCE_COLOR=0` and the terminal checks below
> are new in this release.

Ende colors its own output only when stdout and stderr are both terminals and
`TERM` isn't `dumb`. In your program, `console.log` follows stdout,
`console.error` follows stderr, and
[`Ende.noColor`](/api/ende/~/Ende.noColor/) is `true` when stdout gets no color.

`--no-color`, `ENDE_NO_COLOR`, `NO_COLOR` and `FORCE_COLOR=0` turn color off.
Any other `FORCE_COLOR` value turns it on, even in a pipe or with `TERM=dumb`,
and wins over `NO_COLOR`, but not over `--no-color` or `ENDE_NO_COLOR`.
See [Color](/runtime/reference/cli/#color) in the CLI reference.
