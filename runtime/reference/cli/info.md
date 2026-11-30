---
last_modified: 2026-11-30
title: "ende info"
oldUrl:
  - /runtime/manual/tools/dependency_inspector/
  - /runtime/manual/tools/info/
  - /runtime/reference/cli/dependency_inspector/
command: info
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende info"
description: "Inspect the dependencies of your project"
---

`ende info` displays information about a module's dependency tree. See
[Modules](/runtime/fundamentals/modules/) for more about how Ende resolves and
caches dependencies.

When you pass a local file, `ende info <file>` automatically discovers a
`ende.json` or `ende.jsonc` configuration file in the current directory or a
parent directory. Use `--config <file>` to specify a different configuration
file, or `--no-config` to disable automatic config discovery.

## Example

```sh
ende info jsr:@ende/http/file-server
local: /home/user/.cache/ende/deps/https/jsr.io/...
type: TypeScript
dependencies: 40 unique
size: 326.42KB

https://jsr.io/@ende/http/1.0.0-rc.5/file_server.ts (24.74KB)
├─┬ https://jsr.io/@ende/path/1.0.1/posix/join.ts (862B)
│ ├── https://jsr.io/@ende/path/1.0.1/_common/assert_path.ts (307B)
│ └─┬ https://jsr.io/@ende/path/1.0.1/posix/normalize.ts (1.31KB)
│   ├─┬ https://jsr.io/@ende/path/1.0.1/_common/normalize.ts (263B)
│   │ └── https://jsr.io/@ende/path/1.0.1/_common/assert_path.ts *
│   ├─┬ https://jsr.io/@ende/path/1.0.1/_common/normalize_string.ts (2.25KB)
│   │ └── https://jsr.io/@ende/path/1.0.1/_common/constants.ts (1.97KB)
│   └─┬ https://jsr.io/@ende/path/1.0.1/posix/_util.ts (391B)
│     └── https://jsr.io/@ende/path/1.0.1/_common/constants.ts *
├── https://jsr.io/@ende/path/1.0.1/posix/normalize.ts *
├─┬ https://jsr.io/@ende/path/1.0.1/extname.ts (906B)
│ ├── https://jsr.io/@ende/path/1.0.1/_os.ts (736B)
│ ├─┬ https://jsr.io/@ende/path/1.0.1/posix/extname.ts (2.28KB)
│ │ ├── https://jsr.io/@ende/path/1.0.1/_common/constants.ts *
│ │ ├── https://jsr.io/@ende/path/1.0.1/_common/assert_path.ts *
│ │ └── https://jsr.io/@ende/path/1.0.1/posix/_util.ts *
│ └─┬ https://jsr.io/@ende/path/1.0.1/windows/extname.ts (2.5KB)
│   ├── https://jsr.io/@ende/path/1.0.1/_common/constants.ts *
│   ├── https://jsr.io/@ende/path/1.0.1/_common/assert_path.ts *
│   └─┬ https://jsr.io/@ende/path/1.0.1/windows/_util.ts (828B)
│     └── https://jsr.io/@ende/path/1.0.1/_common/constants.ts *
├─┬ https://jsr.io/@ende/path/1.0.1/join.ts (926B)
│ ├── https://jsr.io/@ende/path/1.0.1/_os.ts *
│ ├── https://jsr.io/@ende/path/1.0.1/posix/join.ts *
│ └─┬ https://jsr.io/@ende/path/1.0.1/windows/join.ts (2.41KB)
│   ├── https://jsr.io/@ende/path/1.0.1/_common/assert_path.ts *
│   ├── https://jsr.io/@ende/path/1.0.1/windows/_util.ts *
│   └─┬ https://jsr.io/@ende/path/1.0.1/windows/normalize.ts (3.84KB)
│     ├── https://jsr.io/@ende/path/1.0.1/_common/normalize.ts *
│     ├── https://jsr.io/@ende/path/1.0.1/_common/constants.ts *
│     ├── https://jsr.io/@ende/path/1.0.1/_common/normalize_string.ts *
│     └── https://jsr.io/@ende/path/1.0.1/windows/_util.ts *
├─┬ https://jsr.io/@ende/path/1.0.1/relative.ts (1.08KB)
│ ├── https://jsr.io/@ende/path/1.0.1/_os.ts *
│ ├─┬ https://jsr.io/@ende/path/1.0.1/posix/relative.ts (3.25KB)
│ │ ├── https://jsr.io/@ende/path/1.0.1/posix/_util.ts *
│ │ ├─┬ https://jsr.io/@ende/path/1.0.1/posix/resolve.ts (1.84KB)
│ │ │ ├── https://jsr.io/@ende/path/1.0.1/_common/normalize_string.ts *
│ │ │ ├── https://jsr.io/@ende/path/1.0.1/_common/assert_path.ts *
│ │ │ └── https://jsr.io/@ende/path/1.0.1/posix/_util.ts *
│ │ └─┬ https://jsr.io/@ende/path/1.0.1/_common/relative.ts (287B)
│ │   └── https://jsr.io/@ende/path/1.0.1/_common/assert_path.ts *
│ └─┬ https://jsr.io/@ende/path/1.0.1/windows/relative.ts (4.24KB)
│   ├── https://jsr.io/@ende/path/1.0.1/_common/constants.ts *
│   ├─┬ https://jsr.io/@ende/path/1.0.1/windows/resolve.ts (5.02KB)
│   │ ├── https://jsr.io/@ende/path/1.0.1/_common/constants.ts *
│   │ ├── https://jsr.io/@ende/path/1.0.1/_common/normalize_string.ts *
│   │ ├── https://jsr.io/@ende/path/1.0.1/_common/assert_path.ts *
│   │ └── https://jsr.io/@ende/path/1.0.1/windows/_util.ts *
│   └── https://jsr.io/@ende/path/1.0.1/_common/relative.ts *
├─┬ https://jsr.io/@ende/path/1.0.1/resolve.ts (1.02KB)
│ ├── https://jsr.io/@ende/path/1.0.1/_os.ts *
│ ├── https://jsr.io/@ende/path/1.0.1/posix/resolve.ts *
│ └── https://jsr.io/@ende/path/1.0.1/windows/resolve.ts *
├─┬ https://jsr.io/@ende/path/1.0.1/constants.ts (705B)
│ └── https://jsr.io/@ende/path/1.0.1/_os.ts *
├─┬ https://jsr.io/@ende/media-types/1.0.2/content_type.ts (3.09KB)
│ ├─┬ https://jsr.io/@ende/media-types/1.0.2/parse_media_type.ts (3.54KB)
│ │ └── https://jsr.io/@ende/media-types/1.0.2/_util.ts (3.18KB)
│ ├─┬ https://jsr.io/@ende/media-types/1.0.2/get_charset.ts (1.45KB)
│ │ ├── https://jsr.io/@ende/media-types/1.0.2/parse_media_type.ts *
│ │ ├── https://jsr.io/@ende/media-types/1.0.2/_util.ts *
│ │ └─┬ https://jsr.io/@ende/media-types/1.0.2/_db.ts (1.34KB)
│ │   ├── https://jsr.io/@ende/media-types/1.0.2/vendor/db.ts (190.69KB)
│ │   └── https://jsr.io/@ende/media-types/1.0.2/_util.ts *
│ ├─┬ https://jsr.io/@ende/media-types/1.0.2/format_media_type.ts (2.45KB)
│ │ └── https://jsr.io/@ende/media-types/1.0.2/_util.ts *
│ ├── https://jsr.io/@ende/media-types/1.0.2/_db.ts *
│ └─┬ https://jsr.io/@ende/media-types/1.0.2/type_by_extension.ts (1.15KB)
│   └── https://jsr.io/@ende/media-types/1.0.2/_db.ts *
├─┬ https://jsr.io/@ende/http/1.0.0-rc.5/etag.ts (6.46KB)
│ └─┬ https://jsr.io/@ende/encoding/1.0.1/base64.ts (3.18KB)
│   └── https://jsr.io/@ende/encoding/1.0.1/_validate_binary_like.ts (798B)
├── https://jsr.io/@ende/http/1.0.0-rc.5/status.ts (13.39KB)
├── https://jsr.io/@ende/streams/1.0.0-rc.4/byte_slice_stream.ts (2.57KB)
├── https://jsr.io/@ende/cli/1.0.0/parse_args.ts (21.94KB)
├── https://jsr.io/@ende/http/1.0.0-rc.5/ende.json (415B)
├── https://jsr.io/@ende/fmt/1.0.0-rc.1/bytes.ts (5.3KB)
└── https://jsr.io/@ende/net/1.0.0-rc.2/get_network_address.ts (1.68KB)
```

Dependency inspector works with any local or remote ES modules.

## JSON output

Use `--json` to get machine-readable output, useful for tooling and CI:

```sh
ende info --json main.ts
```

## Cache location

With no module, `ende info` shows where Ende keeps its caches and the data that
`localStorage` and the Cache API store. On macOS, by default:

```sh
$ ende info
Ende version: 2026.11.10
ENDE_DIR location: /Users/ende/Library/Caches/ende
Remote modules cache: /Users/ende/Library/Caches/ende/remote
Emitted modules cache: /Users/ende/Library/Caches/ende/gen
Language server registries cache: /Users/ende/Library/Caches/ende/registries
Origin storage: /Users/ende/Library/Application Support/ende/location_data
Web cache storage: /Users/ende/Library/Application Support/ende/location_data/web_cache
```

Origin storage is in Ende's data folder, not the cache folder, so
[`ende clean`](/runtime/reference/cli/clean/) doesn't remove it
(Ende NEXT_RELEASE+).

With `--json`, the same information is a JSON document:

```sh
$ ende info --json
{
  "version": 1,
  "endeVersion": "2026.11.10",
  "endeDir": "/Users/ende/Library/Caches/ende",
  "denoVersion": "2026.11.10",
  "denoDir": "/Users/ende/Library/Caches/ende",
  "modulesCache": "/Users/ende/Library/Caches/ende/remote",
  "typescriptCache": "/Users/ende/Library/Caches/ende/gen",
  "registryCache": "/Users/ende/Library/Caches/ende/registries",
  "originStorage": "/Users/ende/Library/Application Support/ende/location_data",
  "webCacheStorage": "/Users/ende/Library/Application Support/ende/location_data/web_cache"
}
```

`endeVersion` and `endeDir` are new (Ende NEXT_RELEASE+). `denoVersion` and
`denoDir` hold the same values, for tools written for Deno.
