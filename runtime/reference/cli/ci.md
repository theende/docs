---
last_modified: 2026-11-30
title: "ende ci"
command: ci
openGraphLayout: "/open_graph/cli-commands.jsx"
openGraphTitle: "ende ci"
description: "Reproducible install for CI environments"
---

`ende ci` performs a reproducible install for CI environments. Use it in CI
scripts when you want a single, greppable command that's guaranteed to install
exactly what the lockfile records — no drift, no surprises.

```sh
ende ci
```

## What it does

`ende ci` is roughly equivalent to `ende install --frozen-lockfile`, but with
stricter error handling and clearer failure modes:

1. **Requires a lockfile.** If `ende.lock` is missing or unreadable, `ende ci`
   errors out instead of generating one. This guarantees that two runs of the
   same commit install the same versions.
2. **Locks resolution.** If `ende.json` has been edited without re-running
   `ende install` to refresh the lockfile, the command fails. This catches "I
   bumped a version but forgot to commit the lockfile" mistakes before they
   reach production.

If either check fails, the install does not proceed.

## Extensions and isolate rules

`ende ci` never approves a change to an
[extension](/runtime/fundamentals/extensions/) or an
[`isolate` rule](/runtime/fundamentals/sandboxed_dependencies/) (Ende
NEXT_RELEASE+). Its lockfile is frozen, so it can't record an approval, and it
doesn't take `--yes`. A change it finds is printed, then refused:

```sh
$ ende ci
isolate["./vendor/tool/"] changed:
  grant (ende.json):
    - {"env":["MODE"],"run":["git"]}
    + {"env":["MODE"]}
  (never more than the app)
error: Isolate rule changes need approval, which writes ende.lock, but the lockfile is frozen (--frozen, or lock.frozen in ende.json). Run `ende install --frozen=false` where Ende can ask (stdin and stderr on a terminal), or `ende install --frozen=false --yes` to approve them. No changes were approved.
```

A new extension that `ende.lock` doesn't record yet fails with
`The lockfile is out of date`, like any other missing entry. A declared
`isolate` rule that `ende.lock` has no record of fails too, since the first run
that imports it would record it unreviewed:

```sh
$ ende ci
error: The lockfile has no record of these isolate rules, so the first run that imports them would record them unreviewed:
  isolate["./vendor/csv/"]
Run `ende install --entrypoint <entry>` locally with the entry points that import them (or, for a rule only a computed import() reaches, its sandboxed module), and commit ende.lock. Remove rules nothing imports.
```

Record rules locally with `ende install --entrypoint <entry>`, approve changes
with [`ende install`](/runtime/reference/cli/install/#approving-extensions-and-isolate-rules),
and commit `ende.lock`. Remove rules that nothing imports, or they keep
`ende ci` failing.

An `extensions` or `isolate` field in a workspace member's `ende.json` makes
`ende ci` fail too: only the workspace root's apply.

## When to use it

| Scenario                               | Use                        |
| -------------------------------------- | -------------------------- |
| CI build / test / lint pipeline        | `ende ci`                  |
| Local development (frequent edits)     | `ende install`             |
| Adding or removing a package           | `ende add` / `ende remove` |
| First-time bootstrap (no lockfile yet) | `ende install`             |

The rule of thumb: pick `ende ci` whenever the install must be reproducible and
there is no expectation that the lockfile should change. Pick `ende install`
whenever you're iterating on dependencies.

## Example: GitHub Actions

```yaml title=".github/workflows/test.yml"
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Install Ende
        run: |
          curl -fsSL https://ende.sh/install.sh | sh
          echo "$HOME/.ende/bin" >> "$GITHUB_PATH"
      - run: ende ci
      - run: ende test
      - run: ende lint
      - run: ende fmt --check
```

## Common failure modes

When `ende.lock` is missing, or doesn't match `ende.json`, `ende ci` fails with
`The lockfile is out of date` and prints the changes a fresh install would make.
Run `ende install` locally and commit the resulting `ende.lock`.

## See also

- [`ende install`](/runtime/reference/cli/install/) — everyday install, with
  full flag reference
- [Continuous integration](/runtime/reference/continuous_integration/) — guide
  to running Ende in GitHub Actions and other CI providers
