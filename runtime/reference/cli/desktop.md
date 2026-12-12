---
last_modified: 2026-12-11
title: "ende desktop"
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende desktop"
description: "Build self-contained desktop applications from an Ende project"
---

`ende desktop` compiles an Ende project into a self-contained desktop
application. The output binary bundles your code, the Ende runtime, and a
rendering backend into one redistributable executable per platform.

```sh
ende desktop main.ts
ende desktop --hmr main.ts
ende desktop --output MyApp.app main.ts
```

This page covers the command-line flags. For the full guide (backends,
[`Ende.BrowserWindow`](/api/ende/~/Ende.BrowserWindow/), bindings, auto-update,
DevTools, and distribution) see the [Desktop apps section](/runtime/desktop/).

## Runtime flags

`ende desktop` accepts the same runtime and permission flags as
[`ende run`](/runtime/reference/cli/run/). The permissions you grant at compile
time are baked into the compiled binary:

```sh
ende desktop --allow-read --allow-net main.ts
```

Each executable the app bundles under `desktop.sidecars` needs a run grant of
its own, `--allow-run=sidecar:<name>`, or `"sidecar:<name>"` in
`compile.permissions.run` in `ende.json` with `-P` (Ende NEXT_RELEASE+). See
[Desktop app sidecars](/runtime/reference/permissions/#desktop-app-sidecars).

## Backend

`--backend` selects the rendering engine. It accepts `webview` (the default),
`cef`, or `raw`, and overrides the `desktop.backend` field in `ende.json`. See
[Backends](/runtime/desktop/backends/) for the tradeoffs.

```sh
ende desktop --backend webview main.ts
```

## Build output

`--output` (`-o`) sets the output path; its extension determines the format
(`.app`, `.dmg`, `.AppImage`, and so on):

```sh
ende desktop --output ./dist/MyApp.dmg main.ts
```

An `.msi` upgrades an installed copy only if the `version` in `ende.json` is
higher, so bump it for every MSI release: a rebuild of the same version installs
as a repair. See [Distribution](/runtime/desktop/distribution/#windows).

`--compress` makes the packaged app self-extracting: the payload is compressed
inside the app and unpacked on first launch. It's off by default. `--compress`
alone uses `xz`; `--compress=zstd` is faster to unpack but needs the `zstd` tool
on the user's machine. See
[Compressing the bundle](/runtime/desktop/distribution/#compressing-the-bundle).

Use `--icon` to set the application icon (`.ico` on Windows, `.icns` or `.png`
on macOS), and `--include` / `--exclude` to add or remove files from the
compiled binary. In `ende.json`, set icons with `desktop.app.icons` (see
[Configuration](/runtime/desktop/configuration/#appicons)) and files with the
`include` and `exclude` lists of the `compile` block, which `ende desktop` uses
too (see [Compile config](/runtime/reference/ende_json/#compile-config)).
Files the app must have on disk go in `desktop.resources`, and executables it
runs in `desktop.sidecars` (see
[Configuration](/runtime/desktop/configuration/#resources); Ende NEXT_RELEASE+).

## Cross-compilation

`--target` builds for another platform, and `--all-targets` builds for every
supported platform at once. No platform-specific toolchain is needed on the
host:

```sh
ende desktop --target aarch64-apple-darwin main.ts
ende desktop --all-targets main.ts
```

See [Distribution](/runtime/desktop/distribution/) for the supported target
triples and output formats.

## Development

`--hmr` runs the app with hot module replacement during development. See
[Hot module replacement](/runtime/desktop/hmr/).

```sh
ende desktop --hmr main.ts
```

The `--inspect`, `--inspect-wait`, and `--inspect-brk` flags attach a debugger
to both the Ende runtime and the renderer. `--inspect-renderer` overrides the
CEF renderer's debugger listen address. See
[DevTools](/runtime/desktop/devtools/).

## Configuration

Most settings can live in the `desktop` block of `ende.json` instead of being
passed on every build:

```jsonc title="ende.json"
{
  "desktop": {
    "app": {
      "name": "MyApp",
      "identifier": "com.example.myapp",
      "icons": {
        "macos": "./icons/icon.icns",
        "windows": "./icons/icon.ico",
        "linux": "./icons/icon.png"
      }
    },
    "backend": "cef",
    "output": {
      "macos": "./dist/macos",
      "windows": "./dist/windows",
      "linux": "./dist/linux"
    },
    "release": { "baseUrl": "https://updates.example.com" },
    "errorReporting": { "url": "https://errors.example.com/report" },
    "initialWindow": { "width": 1024, "height": 720 }
  }
}
```

The `output` and `icons` entries used are the ones for the OS of `--target`, or
of the host without it. `initialWindow` sets the window the app starts with
(Ende 2026.11.10+); see
[`initialWindow`](/runtime/desktop/configuration/#initialwindow).

For the full schema, see [Configuration](/runtime/desktop/configuration/).
