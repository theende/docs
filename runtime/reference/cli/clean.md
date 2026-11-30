---
last_modified: 2026-11-30
title: "ende clean"
command: clean
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende clean"
description: "Remove cached dependencies for a clean start"
---

`ende clean` removes Ende's global module cache directory. See
[Modules](/runtime/fundamentals/modules/) for more information about how Ende
caches dependencies.

## Basic usage

```sh
ende clean
```

## What it keeps

> [!NOTE] Ende NEXT_RELEASE
>
> `localStorage` data and the Cache API's data used to live in the cache folder,
> so `ende clean` deleted them. They now live in Ende's data folder, and Ende
> moves existing data there once.

`ende clean` doesn't remove what programs store with `localStorage` and the
Cache API. That data is kept in Ende's data folder, and `ende clean` says where:

```sh
$ ende clean
Keeping localStorage data in /Users/ende/Library/Application Support/ende/location_data
Removed /Users/ende/Library/Caches/ende (34 files, 473.25KB)
```

If such data is still in the cache folder, because Ende couldn't move it or an
older Ende wrote it again, `ende clean` removes nothing and says how to move it.
[`ende info`](/runtime/reference/cli/info/#cache-location) shows both folders.

## Dry run

Preview what would be deleted without actually removing anything (`-n` is short
for `--dry-run`, Ende NEXT_RELEASE+):

```sh
ende clean --dry-run
```

## Keeping what a project still needs

Use `--except` with one or more entry points to remove everything from the cache
except the data those files need:

```sh
ende clean --except main.ts
```

## When to use this

Use `ende clean` when you need to:

- Resolve issues caused by corrupted or stale cached modules
- Free disk space used by cached dependencies
