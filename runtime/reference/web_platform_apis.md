---
last_modified: 2026-12-12
title: "Web Platform APIs"
description: "A guide to the Web Platform APIs available in Ende. Learn about fetch, events, workers, storage, and other web standard APIs, including implementation details and deviations from browser specifications."
oldUrl:
  - /runtime/manual/runtime/navigator_api/
  - /runtime/manual/runtime/web_platform_apis/
  - /runtime/manual/runtime/location_api/
  - /runtime/manual/runtime/web_storage_api/
  - /runtime/manual/runtime/workers/
---

One way Ende simplifies web and cloud development is by using standard Web
Platform APIs (like `fetch`, WebSockets and more) over proprietary APIs. This
means if you've ever built for the browser, you're likely already familiar with
Ende, and if you're learning Ende, you're also investing in your knowledge of
the web.

<a href="/api/web/" class="docs-cta runtime-cta">Explore supported Web APIs</a>

Below we'll highlight some of the standard Web APIs that Ende supports.

To check if a Web Platform API is available in Ende, you can click on
[the interface on MDN](https://developer.mozilla.org/en-US/docs/Web/API#interfaces)
and refer to
[its Browser Compatibility table](https://developer.mozilla.org/en-US/docs/Web/API/AbortController#browser_compatibility).

## fetch

The [`fetch`](/api/web/~/fetch/) API can be used to make HTTP requests. It is
implemented as specified in the
[WHATWG `fetch` spec](https://fetch.spec.whatwg.org/).

### Spec deviations

- The Ende user agent does not have a cookie jar. As such, the `set-cookie`
  header on a response is not processed, or filtered from the visible response
  headers.
- Ende does not follow the same-origin policy, because the Ende user agent
  currently does not have the concept of origins, and it does not have a cookie
  jar. This means Ende does not need to protect against leaking authenticated
  data cross origin. Because of this Ende does not implement the following
  sections of the WHATWG `fetch` specification:
  - Section `3.1. 'Origin' header`.
  - Section `3.2. CORS protocol`.
  - Section `3.5. CORB`.
  - Section `3.6. 'Cross-Origin-Resource-Policy' header`.
  - `Atomic HTTP redirect handling`.
  - The `opaqueredirect` response type.
- A `fetch` with a `redirect` mode of `manual` will return a `basic` response
  rather than an `opaqueredirect` response.
- The specification is vague on how
  [`file:` URLs are to be handled](https://fetch.spec.whatwg.org/#scheme-fetch).
  Firefox is the only mainstream browser that implements fetching `file:` URLs,
  and even then it doesn't work by default. Ende supports fetching local files.
  See the next section for details.
- The `request` and `response` header guards are implemented, but unlike
  browsers do not have any constraints on which header names are allowed.
- The `referrer`, `referrerPolicy`, `mode`, `credentials`, `cache`, `integrity`,
  `keepalive`, and `window` properties and their relevant behaviours in
  `RequestInit` are not implemented. The relevant fields are not present on the
  [`Request`](/api/web/~/Request/) object.
- The `priority` member of `RequestInit` (`"auto"`, `"high"`, or `"low"`) is
  accepted and validated. Following the Fetch standard it is write-only, so it
  is not exposed back as a property on the `Request` object.
- Request body upload streaming is supported (on HTTP/1.1 and HTTP/2). Unlike
  the current fetch proposal, the implementation supports duplex streaming.
- The `set-cookie` header is not concatenated when iterated over in the
  `headers` iterator. This behaviour is in the
  [process of being specified](https://github.com/whatwg/fetch/pull/1346).

### Fetching local files

Ende supports fetching `file:` URLs. This makes it easier to write code that
uses the same code path on a server as local, as well as easier to author code
that runs in several places.

Ende only supports absolute file URLs, this means that `fetch("./some.json")`
will not work. It should be noted though that if [`--location`](#location) is
specified, relative URLs use the `--location` as the base, but a `file:` URL
cannot be passed as the `--location`.

To be able to fetch a resource, relative to the current module, which would work
if the module is local or remote, you should to use `import.meta.url` as the
base. For example:

```js
const response = await fetch(new URL("./config.json", import.meta.url));
const config = await response.json();
```

Notes on fetching local files:

- Permissions are applied to reading resources, so an appropriate `--allow-read`
  permission is needed to be able to read a local file.
- Fetching locally only supports the `GET` method, and will reject the promise
  with any other method.
- A file that does not exist simply rejects the promise with a vague
  `TypeError`. This is to avoid the potential of fingerprinting attacks.
- No headers are set on the response. Therefore it is up to the consumer to
  determine things like the content type or content length.
- Response bodies are streamed from the Rust side, so large files are available
  in chunks, and can be cancelled.

### `.localhost` names

Like browsers, Ende resolves every name under `localhost`, such as
`app.localhost`, the way it resolves `localhost` itself, so it reaches the
loopback address even where the system resolver would send the name to DNS
(Ende 2026.11.10+). This applies to `fetch`, `WebSocket`, QUIC, and Ende's
connect and listen APIs, including `Ende.connect`, `Ende.connectTls`,
`Ende.listen`, `Ende.listenTls`, `Ende.listenDatagram` and sending UDP
datagrams.

`--allow-net` rules match the name you use, so `--allow-net=localhost` doesn't
cover `app.localhost`. Allow the name itself (`--allow-net=app.localhost`) or
`--allow-net=*.localhost`, which covers `localhost` and every name under it.
`--deny-net` IP rules apply to the loopback address the name resolves to, so
`--deny-net=127.0.0.1,[::1]` also blocks `app.localhost`.

These names count as this machine elsewhere too (Ende 2026.12.01+):
`HTTP_PROXY`, `HTTPS_PROXY` and `ALL_PROXY` don't apply to them (see
[Proxies](/runtime/reference/env_variables/#proxies)), and
[auth tokens](/runtime/packages/private_repositories/) for them are sent over
plain `http`, as for `localhost`.

## Structured Clone & Transferable Objects

Ende supports [`structuredClone()`](/api/web/~/structuredClone/) and
[`postMessage()`](/api/web/~/Worker/) for cloning and transferring objects
across contexts (e.g. between the main thread and Web Workers).

### Serializable types

These types can be cloned with `structuredClone()` and sent via `postMessage()`:

| Type                                       | Notes                                                                                        |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Primitives                                 | `string`, `number`, `boolean`, `null`, `undefined`, `bigint`                                 |
| `Array`, `Object`, `Map`, `Set`            | Including nested structures and circular references                                          |
| `Date`, `RegExp`                           |                                                                                              |
| `ArrayBuffer`, `TypedArray`, `DataView`    | Copied by default, or transferred (see below)                                                |
| `Error` types                              | `Error`, `EvalError`, `RangeError`, `ReferenceError`, `SyntaxError`, `TypeError`, `URIError` |
| [`Blob`](/api/web/~/Blob/)                 | Supported                                                                                    |
| [`File`](/api/web/~/File/)                 | Supported                                                                                    |
| [`DOMException`](/api/web/~/DOMException/) |                                                                                              |
| [`CryptoKey`](/api/web/~/CryptoKey/)       |                                                                                              |

### Transferable types

These types can be _transferred_ (not copied) via the `transfer` option in
`structuredClone()` or the `transfer` list in `postMessage()`. After transfer,
the original object becomes unusable:

| Type                                                                                                          | Notes                                    |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| [`ArrayBuffer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer) | Moves the backing memory to the receiver |
| [`MessagePort`](/api/web/~/MessagePort/)                                                                      | Transfers the port to another context    |
| [`ReadableStream`](/api/web/~/ReadableStream/)                                                                | Transfers the stream to another context  |
| [`WritableStream`](/api/web/~/WritableStream/)                                                                | Transfers the stream to another context  |
| [`TransformStream`](/api/web/~/TransformStream/)                                                              | Transfers the stream to another context  |

```ts
// Clone a Blob
const blob = new Blob(["hello"], { type: "text/plain" });
const cloned = structuredClone(blob);
console.log(await cloned.text()); // "hello"

// Transfer an ArrayBuffer through a MessageChannel
const buffer = new ArrayBuffer(1024);
const ch = new MessageChannel();
ch.port1.postMessage(buffer, [buffer]);
// buffer.byteLength is now 0 (transferred)
```

## CustomEvent and EventTarget

The [DOM Event API](/api/web/~/Event/) can be used to dispatch and listen to
events happening in an application. It is implemented as specified in the
[WHATWG DOM spec](https://dom.spec.whatwg.org/#events).

### Spec deviations

- Events do not bubble, because Ende does not have a DOM hierarchy, so there is
  no tree for Events to bubble/capture through.
- `timeStamp` property is always set to `0`.
- `isTrusted` is a getter on `Event.prototype`, not an own property of each
  event as the spec's `[LegacyUnforgeable]` asks. It returns the same value,
  but `Object.hasOwn(event, "isTrusted")` is `false`. An own property on every
  event would make creating events about ten times slower.

## Typings

The TypeScript definitions for the implemented web APIs can be found in the
[`lib.ende.shared_globals.d.ts`](https://github.com/theende/ende/blob/primary/cli/tsc/dts/lib.ende.shared_globals.d.ts)
and
[`lib.ende.window.d.ts`](https://github.com/theende/ende/blob/primary/cli/tsc/dts/lib.ende.window.d.ts)
files.

Definitions that are specific to workers can be found in the
[`lib.ende.worker.d.ts`](https://github.com/theende/ende/blob/primary/cli/tsc/dts/lib.ende.worker.d.ts)
file.

## Location

Ende supports the [`location`](/api/web/~/Location/) global from the web.

### Location flag

There is no "web page" whose URL we can use for a location in an Ende process.
We instead allow users to emulate a document location by specifying one on the
CLI using the `--location` flag. It can be a `http` or `https` URL.

```ts
// ende run --location https://example.com/path main.ts

console.log(location.href);
// "https://example.com/path"
```

You must pass `--location <href>` for this to work. If you don't, `location` is
`undefined`, so reading any of its fields throws.

```ts
// ende run main.ts

console.log(location.href);
// error: Uncaught TypeError: Cannot read properties of undefined (reading 'href')
```

Without the flag, `location` is also writable, so a program or a test can put
its own object in its place:

```ts
// ende run main.ts

globalThis.location = {
  href: "https://example.com/path",
  pathname: "/path"
} as Location;
console.log(location.pathname);
// "/path"
```

Setting `location` or any of its fields will normally cause navigation in
browsers. This is not applicable in Ende, so it will throw in this situation.

```ts
// ende run --location https://example.com/path main.ts

location.pathname = "./foo";
// error: Uncaught NotSupportedError: Cannot set "location.pathname".
```

### Extended usage

On the web, resource resolution (excluding modules) typically uses the value of
`location.href` as the root on which to base any relative URLs. This affects
some web APIs adopted by Ende.

#### Fetch API

```ts
// ende run --location https://api.github.com/ --allow-net main.ts

const response = await fetch("./orgs/theende");
// Fetches "https://api.github.com/orgs/theende".
```

The `fetch()` call above would throw if the `--location` flag was not passed,
since there is no web-analogous location to base it onto.

#### Worker modules

```ts
// ende run --location https://example.com/index.html --allow-net main.ts

const worker = new Worker("./workers/hello.ts", { type: "module" });
// Fetches worker module at "https://example.com/workers/hello.ts".
```

> [!NOTE]
> For the above use cases, it is preferable to pass URLs in full rather than
> relying on `--location`. You can manually base a relative URL using the
> [`URL`](/api/web/~/URL/) constructor if needed.

The `--location` flag is intended for those who have a specific purpose in mind
for emulating a document location and are aware that this will only work at
application-level. However, you may also use it to silence errors from a
dependency which is frivolously accessing the `location` global.

## Web Storage

The [Web Storage API](/api/web/storage/) provides an API for storing string keys
and values. Persisting data works similar to a browser, and each storage holds
up to 10 MiB of keys and values, counted as UTF-8 bytes (Ende NEXT_RELEASE+;
before, the limit counted the database's own pages). A `setItem` that would go
over it throws a `QuotaExceededError`. The global `sessionStorage` object only persists data for the current
execution context, while `localStorage` persists data from execution to
execution.

In a browser, `localStorage` persists data uniquely per origin (effectively the
protocol plus hostname plus port). Ende has a set of rules to determine what is
a unique storage location:

- When using the `--location` flag, the origin for the location is used to
  uniquely store the data. That means a location of `http://example.com/a.ts`
  and `http://example.com/b.ts` and `http://example.com:80/` would all share the
  same storage, but `https://example.com/` would be different.
- If there is no location specifier, but there is a `--config` configuration
  file specified, the absolute path to that configuration file is used. That
  means `ende run --config ende.jsonc a.ts` and
  `ende run --config ende.jsonc b.ts` would share the same storage, but
  `ende run --config tsconfig.json a.ts` would be different.
- If there is no configuration or location specifier, Ende uses the absolute
  path to the main module to determine what storage is shared. The Ende REPL
  generates a "synthetic" main module that is based off the current working
  directory where `ende` is started from. This means that multiple invocations
  of the REPL from the same path will share the persisted `localStorage` data.

> [!NOTE] Ende 2026.12.01
>
> `localStorage` and Cache API data moved out of the cache directory in this
> release.

Ende keeps each origin's `localStorage` and
[Cache API](#cache-api) data in `location_data` inside its data folder, not in
the cache directory (see
[Config and data locations](/runtime/getting_started/installation/#config-and-data-locations)).
`ende info` prints the path as "Origin storage". Ende creates these folders
readable by your user alone (mode `0700` on macOS and Linux), and
[`ende clean`](/runtime/reference/cli/clean/) doesn't remove them.

Earlier releases kept this data in `<ENDE_DIR>/location_data`. Ende moves it
from there once, the next time it runs a program or `ende clean`. If the move
fails, Ende keeps using the old folder and says so, at most once a day, with the
`mv` command that moves it. Until the data is out of the cache directory,
`ende clean` removes nothing.

To set, get and remove items from `localStorage`, you can use the following:

```ts
// Set an item in localStorage
localStorage.setItem("myDemo", "Ende App");

// Read an item from localStorage
const cat = localStorage.getItem("myDemo");

// Remove an item from localStorage
localStorage.removeItem("myDemo");

// Remove all items from localStorage
localStorage.clear();
```

## Web Workers

Ende supports the [`Web Worker API`](/api/web/workers/).

Workers can be used to run code on multiple threads. Each instance of `Worker`
is run on a separate thread, dedicated only to that worker.

Currently Ende supports only `module` type workers; thus it's essential to pass
the `type: "module"` option when creating a new worker.

Use of relative module specifiers in the main worker are only supported with
`--location <href>` passed on the CLI. This is not recommended for portability.
You can instead use the [`URL`](/api/web/~/URL/) constructor and
`import.meta.url` to easily create a specifier for some nearby script. Dedicated
workers, however, have a location and this capability by default.

```ts
// Good
new Worker(import.meta.resolve("./worker.js"), { type: "module" });

// Bad
new Worker(import.meta.resolve("./worker.js"));
new Worker(import.meta.resolve("./worker.js"), { type: "classic" });
new Worker("./worker.js", { type: "module" });
```

As with regular modules, you can use top-level `await` in worker modules.
However, you should be careful to always register the message handler before the
first `await`, since messages can be lost otherwise. This is not a bug in Ende,
it's just an unfortunate interaction of features, and it also happens in all
browsers that support module workers.

```ts
import { delay } from "jsr:@ende/async@^2026.10.15/delay";

// First await: waits for a second, then continues running the module.
await delay(1000);

// The message handler is only set after that 1s delay, so some of the messages
// that reached the worker during that second might have been fired when no
// handler was registered.
self.onmessage = (evt) => {
  console.log(evt.data);
};
```

### Sending messages back to the main thread

Communication goes both ways. The main thread sends data to the worker with
`worker.postMessage()` and listens for replies with `worker.onmessage`. Inside
the worker, `self.onmessage` receives messages and `self.postMessage()` sends
results back:

```ts title="main.ts"
const worker = new Worker(import.meta.resolve("./worker.ts"), {
  type: "module"
});

// Receive results from the worker
worker.onmessage = (evt) => {
  console.log("result from worker:", evt.data);
};

// Send work to the worker
worker.postMessage(41);
```

```ts title="worker.ts"
self.onmessage = (evt) => {
  const result = evt.data + 1;
  // Send the result back to the main thread
  self.postMessage(result);
};
```

Running `ende run --allow-read main.ts` prints `result from worker: 42`.

### Instantiation permissions

Creating a new `Worker` instance is similar to a dynamic import; therefore Ende
requires appropriate permission for this action.

For workers using local modules; `--allow-read` permission is required:

```ts title="main.ts"
new Worker(import.meta.resolve("./worker.ts"), { type: "module" });
```

```ts title="worker.ts"
console.log("hello world");
self.close();
```

```shell
$ ende run main.ts
error: Uncaught (in worker "") Requires read access to "/home/user/project/worker.ts", run again with the --allow-read flag
error: Uncaught (in promise) Error: Unhandled error in child worker.

$ ende run --allow-read main.ts
hello world
```

For workers using remote modules; `--allow-import` permission is required:

```ts title="main.ts"
new Worker("https://example.com/worker.ts", { type: "module" });
```

```ts title="worker.ts"
// This file is hosted at https://example.com/worker.ts
console.log("hello world");
self.close();
```

```shell
$ ende run main.ts
error: Uncaught (in worker "") Requires import access to "example.com:443", run again with the --allow-import flag
error: Uncaught (in promise) Error: Unhandled error in child worker.

$ ende run --allow-import=example.com main.ts
hello world
```

### Using Ende in a worker

```js title="main.js"
const worker = new Worker(import.meta.resolve("./worker.js"), {
  type: "module"
});

worker.postMessage({ filename: "./log.txt" });
```

```js title="worker.js"
self.onmessage = async (e) => {
  const { filename } = e.data;
  const text = await Ende.readTextFile(filename);
  console.log(text);
  self.close();
};
```

```text title="log.txt"
hello world
```

```shell
$ ende run --allow-read main.js
hello world
```

### Specifying worker permissions

> [!CAUTION]
> This is an unstable Ende feature. Learn more about
> [unstable features](/runtime/fundamentals/stability_and_releases/#unstable-apis).

The permissions available for the worker are analogous to the CLI permission
flags, meaning every permission enabled there can be disabled at the level of
the Worker API. You can find a more detailed description of each of the
permission options [here](/runtime/fundamentals/security/).

By default a worker will inherit permissions from the thread it was created in,
however in order to allow users to limit the access of this worker we provide
the `ende.permissions` option in the worker API.

For permissions that support granular access you can pass in a list of the
desired resources the worker will have access to, and for those who only have
the on/off option you can pass true/false respectively:

```ts
const worker = new Worker(import.meta.resolve("./worker.js"), {
  type: "module",
  ende: {
    permissions: {
      net: [
        "ende.sh"
      ],
      read: [
        new URL("./file_1.txt", import.meta.url),
        new URL("./file_2.txt", import.meta.url)
      ],
      write: false
    }
  }
});
```

Granular access permissions receive both absolute and relative routes as
arguments, however take into account that relative routes will be resolved
relative to the file the worker is instantiated in, not the path the worker file
is currently in:

```ts
const worker = new Worker(
  new URL("./worker/worker.js", import.meta.url).href,
  {
    type: "module",
    ende: {
      permissions: {
        read: [
          "/home/user/Documents/ende/worker/file_1.txt",
          "./worker/file_2.txt"
        ]
      }
    }
  }
);
```

Both `ende.permissions` and its children support the option `"inherit"`, which
implies it will borrow its parent permissions:

```ts
// This worker will inherit its parent permissions
const worker = new Worker(import.meta.resolve("./worker.js"), {
  type: "module",
  ende: {
    permissions: "inherit"
  }
});
```

```ts
// This worker will inherit only the net permissions of its parent
const worker = new Worker(import.meta.resolve("./worker.js"), {
  type: "module",
  ende: {
    permissions: {
      env: false,
      hrtime: false,
      net: "inherit",
      ffi: false,
      read: false,
      run: false,
      write: false
    }
  }
});
```

Not specifying the `ende.permissions` option or one of its children will cause
the worker to inherit by default:

```ts
// This worker will inherit its parent permissions
const worker = new Worker(import.meta.resolve("./worker.js"), {
  type: "module"
});
```

```ts
// This worker will inherit all the permissions of its parent BUT net
const worker = new Worker(import.meta.resolve("./worker.js"), {
  type: "module",
  ende: {
    permissions: {
      net: false
    }
  }
});
```

You can disable the permissions of the worker all together by passing `"none"`
to the `ende.permissions` option:

```ts
// This worker will not have any permissions enabled
const worker = new Worker(import.meta.resolve("./worker.js"), {
  type: "module",
  ende: {
    permissions: "none"
  }
});
```

The worker's `import` permission also covers the `http:` and `https:` modules
that its script imports statically (Ende 2026.11.06+). With `import: false`, a
worker can't run a remote module it imports statically, even when the thread
that created it has `--allow-import`. Ende still downloads that module with the
creating thread's permissions; the check stops it from running.

```ts
// worker.js can't run its static imports from https: URLs
const worker = new Worker(import.meta.resolve("./worker.js"), {
  type: "module",
  ende: {
    permissions: {
      import: false
    }
  }
});
```

## OffscreenCanvas

The
[`OffscreenCanvas`](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas)
API is available. `OffscreenCanvas` is a canvas that lives outside any DOM and
can be used anywhere (including Web Workers) for off-thread rendering and image
generation.

### Supported rendering contexts

`OffscreenCanvas#getContext` accepts two of the spec-defined context ids:

- `"bitmaprenderer"`: returns an
  [`ImageBitmapRenderingContext`](https://developer.mozilla.org/en-US/docs/Web/API/ImageBitmapRenderingContext)
  for displaying an `ImageBitmap` produced via `createImageBitmap`.
- `"webgpu"`: returns a
  [`GPUCanvasContext`](https://developer.mozilla.org/en-US/docs/Web/API/GPUCanvasContext)
  for rendering with WebGPU.

Calling `getContext` with `"2d"`, `"webgl"`, or `"webgl2"` returns `null`; these
contexts are not implemented in Ende.

### Example: encoding an image to PNG

Decode an image into an `ImageBitmap`, place it on an `OffscreenCanvas` via the
`bitmaprenderer` context, and write the result to disk:

```ts
const data = await Ende.readFile("./input.jpg");
const bitmap = await createImageBitmap(new Blob([data]));

const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
const ctx = canvas.getContext("bitmaprenderer")!;
ctx.transferFromImageBitmap(bitmap);

const blob = await canvas.convertToBlob({ type: "image/png" });
await Ende.writeFile(
  "./output.png",
  new Uint8Array(await blob.arrayBuffer())
);
```

Typical uses:

- producing thumbnails, format conversions, or social-card images at request
  time without spinning up a headless browser,
- running off-thread image work inside a Web Worker,
- driving WebGPU rendering targets that don't need a window.

## Geometry Interfaces

The [Geometry Interfaces Module Level 1](https://drafts.fxtf.org/geometry/)
types are available as globals. These are the same types you'd find in a
browser:

- [`DOMMatrix`](https://developer.mozilla.org/en-US/docs/Web/API/DOMMatrix) /
  [`DOMMatrixReadOnly`](https://developer.mozilla.org/en-US/docs/Web/API/DOMMatrixReadOnly):
  4×4 transform matrices for 2D and 3D operations.
- [`DOMPoint`](https://developer.mozilla.org/en-US/docs/Web/API/DOMPoint) /
  [`DOMPointReadOnly`](https://developer.mozilla.org/en-US/docs/Web/API/DOMPointReadOnly):
  points in 2D / 3D space.
- [`DOMRect`](https://developer.mozilla.org/en-US/docs/Web/API/DOMRect) /
  [`DOMRectReadOnly`](https://developer.mozilla.org/en-US/docs/Web/API/DOMRectReadOnly):
  axis-aligned rectangles.
- [`DOMQuad`](https://developer.mozilla.org/en-US/docs/Web/API/DOMQuad): a
  quadrilateral defined by four points.

```ts
const m = new DOMMatrix().translateSelf(10, 20).scaleSelf(2);
const p = new DOMPoint(1, 1).matrixTransform(m);
console.log(p.x, p.y); // 12 22
```

These types are useful for graphics work; applying transforms to canvas
drawings, computing layout math, or porting browser code that depends on
geometry types.

## navigator

Ende implements a subset of the
[`navigator`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator)
global. The following properties are available:

- `navigator.userAgent` — always `"Ende/<version>"`
- `navigator.platform` — the underlying OS platform (e.g. `"Linux x86_64"`,
  `"MacIntel"`, `"Win32"`).
- `navigator.hardwareConcurrency` — number of logical CPU cores
- `navigator.userAgentData` — a
  [`NavigatorUAData`](https://developer.mozilla.org/en-US/docs/Web/API/NavigatorUAData)
  object implementing the User-Agent Client Hints API. The low-entropy
  properties `brands`, `mobile`, and `platform` are read synchronously, while
  `getHighEntropyValues(hints)` resolves with additional details such as
  `architecture`, `model`, and `platformVersion`.
- `navigator.locks` — a
  [`LockManager`](https://developer.mozilla.org/en-US/docs/Web/API/LockManager)
  implementing the
  [Web Locks API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API),
  for coordinating access to a named resource with `navigator.locks.request()`
  and `navigator.locks.query()`.

```ts
console.log(navigator.userAgent); // "Ende/2.7.0"
console.log(navigator.platform); // e.g. "Linux x86_64", "MacIntel", "Win32"
console.log(navigator.hardwareConcurrency); // e.g. 8
console.log(navigator.userAgentData.brands); // e.g. [{ brand: "Ende", version: "2" }]
```

## Temporal

The [Temporal API](https://tc39.es/proposal-temporal/docs/) is a modern
date/time library that replaces `Date` for most use cases. It is available as a
global without any flags.

```ts
// Current date/time in local timezone
const now = Temporal.Now.plainDateTimeISO();
console.log(now.toString()); // e.g. "2025-03-12T10:30:00"

// Parse a date
const date = Temporal.PlainDate.from("2025-03-12");
console.log(date.month); // 3

// Timezone-aware
const zonedNow = Temporal.Now.zonedDateTimeISO("America/New_York");
console.log(zonedNow.timeZoneId); // "America/New_York"
```

## CompressionStream and DecompressionStream

Ende supports
[`CompressionStream`](https://developer.mozilla.org/en-US/docs/Web/API/CompressionStream)
and
[`DecompressionStream`](https://developer.mozilla.org/en-US/docs/Web/API/DecompressionStream)
for streaming compression and decompression.

### Supported formats

| Format      | String          | Notes              |
| ----------- | --------------- | ------------------ |
| gzip        | `"gzip"`        | RFC 1952           |
| deflate     | `"deflate"`     | zlib (RFC 1950)    |
| deflate-raw | `"deflate-raw"` | raw DEFLATE (1951) |
| Brotli      | `"brotli"`      | 7                  |

```ts
// Compress with Brotli
const input = new TextEncoder().encode("Hello, Ende!");
const cs = new CompressionStream("brotli");
const writer = cs.writable.getWriter();
writer.write(input);
writer.close();
const compressed = await new Response(cs.readable).arrayBuffer();

// Decompress
const ds = new DecompressionStream("brotli");
const writer2 = ds.writable.getWriter();
writer2.write(new Uint8Array(compressed));
writer2.close();
const result = await new Response(ds.readable).text();
console.log(result); // "Hello, Ende!"
```

## Web Crypto

Ende supports the
[Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
via `crypto.subtle`.

### Feature detection

`SubtleCrypto.supports()` is a static method for synchronously checking whether
a given algorithm and operation combination is available, without running the
operation or catching an error. It takes the operation name, the algorithm, and
an optional third argument, and returns a boolean.

```ts
SubtleCrypto.supports("digest", "SHA3-256"); // true
SubtleCrypto.supports("generateKey", "ChaCha20-Poly1305"); // true
SubtleCrypto.supports("sign", "ML-DSA-65"); // true
```

The operation is one of `"encrypt"`, `"decrypt"`, `"sign"`, `"verify"`,
`"digest"`, `"generateKey"`, `"deriveKey"`, `"deriveBits"`, `"importKey"`,
`"exportKey"`, `"wrapKey"`, `"unwrapKey"`, `"encapsulateKey"`,
`"encapsulateBits"`, `"decapsulateKey"`, `"decapsulateBits"`, or
`"getPublicKey"`.

The optional third argument is interpreted by operation: a length in bits for
`"deriveBits"`, and a related algorithm otherwise, such as the derived-key
algorithm for `"deriveKey"` or the shared-key algorithm for `"encapsulateKey"`
and `"decapsulateKey"`.

```ts
// Will deriveKey produce an AES-GCM key from HKDF?
SubtleCrypto.supports("deriveKey", "HKDF", { name: "AES-GCM", length: 256 });
```

`SubtleCrypto.supports()` is part of the WICG
[Modern Algorithms in the Web Cryptography API](https://wicg.github.io/webcrypto-modern-algos/)
draft.

### SHA-3 hash algorithms

The SHA-3 family of hash algorithms is supported by `crypto.subtle.digest`:

- `SHA3-256`
- `SHA3-384`
- `SHA3-512`

```ts
const data = new TextEncoder().encode("Hello, Ende!");
const hash = await crypto.subtle.digest("SHA3-256", data);
console.log(new Uint8Array(hash));
```

SHA-3 also works as the `hash` of `RSASSA-PKCS1-v1_5`, `RSA-PSS`, `RSA-OAEP`,
`ECDSA`, `HMAC`, `HKDF`, and `PBKDF2` (`RSASSA-PKCS1-v1_5`, `RSA-PSS`, `ECDSA`,
`HKDF`, and `PBKDF2` since Ende NEXT_RELEASE). Pass the algorithm name as the
`hash`:

```ts
const key = await crypto.subtle.generateKey(
  { name: "HMAC", hash: "SHA3-256" },
  true,
  ["sign", "verify"]
);
const signature = await crypto.subtle.sign("HMAC", key, data);
```

JSON Web Keys have no `alg` names for SHA-3 (Ende NEXT_RELEASE+). Exporting an
RSA key with a SHA-3 hash in the `"jwk"` format rejects with a
`NotSupportedError`, so export it as `"spki"` or `"pkcs8"` instead. An `HMAC` key
with a SHA-3 hash exports a JWK without `alg`. Importing a JWK whose `alg` is
one of the non-standard SHA-3 names Deno uses (`RS3-256`, `PS3-384`,
`RSA-OAEP3-512`, `HS3-256`, and so on) rejects with a `DataError`; remove `alg`
and the JWK imports.

### Extendable-output functions

Ende supports the cSHAKE, TurboSHAKE, and KangarooTwelve extendable-output
functions (XOFs). Unlike a fixed-size hash, an XOF can produce a digest of any
length, so `crypto.subtle.digest` requires an `outputLength` option giving the
output size in bits. `outputLength` must be a multiple of 8, and TurboSHAKE and
KangarooTwelve reject `0`. The supported names are:

- `cSHAKE128`, `cSHAKE256`
- `TurboSHAKE128`, `TurboSHAKE256`
- `KT128` (also accepted as `KangarooTwelve`) and `KT256`

There is no `SHAKE128` or `SHAKE256` algorithm: `cSHAKE128` and `cSHAKE256`
without `functionName` or `customization` compute SHAKE128 and SHAKE256.

```ts
const data = new TextEncoder().encode("Hello, Ende!");

// 256-bit (32-byte) SHAKE256 digest.
const digest = await crypto.subtle.digest(
  { name: "cSHAKE256", outputLength: 256 },
  data
);
console.log(new Uint8Array(digest).length); // 32
```

`cSHAKE128` and `cSHAKE256` accept two optional `BufferSource` parameters that
customize the function: `functionName`, a NIST-defined function name, and
`customization`, a caller-defined domain separation string.

```ts
const digest = await crypto.subtle.digest(
  {
    name: "cSHAKE128",
    outputLength: 256,
    customization: new TextEncoder().encode("my-app")
  },
  data
);
```

`TurboSHAKE128` and `TurboSHAKE256` accept an optional `domainSeparation` byte,
which must be in the range `0x01` to `0x7F`:

```ts
const digest = await crypto.subtle.digest(
  { name: "TurboSHAKE256", outputLength: 512, domainSeparation: 0x1f },
  data
);
```

`KT128` and `KT256` are KangarooTwelve XOFs. They accept an optional
`customization` `BufferSource`:

```ts
const digest = await crypto.subtle.digest(
  { name: "KT128", outputLength: 256 },
  data
);
```

### KMAC

`KMAC128` and `KMAC256` are keyed message authentication codes built on cSHAKE.
Generate a key with a `length` in bits, then sign and verify with an
`outputLength` in bits and an optional `customization` `BufferSource`:

```ts
const key = await crypto.subtle.generateKey(
  { name: "KMAC128", length: 128 },
  true,
  ["sign", "verify"]
);

const data = new TextEncoder().encode("Hello, Ende!");
const params = {
  name: "KMAC128",
  outputLength: 256,
  customization: new TextEncoder().encode("Ende")
};
const mac = await crypto.subtle.sign(params, key, data);
const valid = await crypto.subtle.verify(params, key, mac, data);
```

KMAC keys can be imported and exported in the `"raw-secret"` and `"jwk"`
formats; `"raw"` rejects with a `NotSupportedError` (Ende NEXT_RELEASE+). Ende
stores KMAC keys as whole bytes, so a `length` that isn't a multiple of 8
rejects with a `NotSupportedError`, as the draft asks of such implementations.

### Argon2

`Argon2d`, `Argon2i`, and `Argon2id` are password-hashing key-derivation
functions. Import the password as a non-extractable key in the `"raw-secret"`
format with the `deriveBits` usage, then call `deriveBits`. The parameters are
`memory` (memory cost in kibibytes, at least 8 times `parallelism`), `passes`
(iterations), `parallelism` (degree of parallelism), and a `nonce`
`BufferSource` (the salt). `secretValue` and `associatedData` are optional
`BufferSource` values, and `version` is optional too; the only Argon2 version
is 19 (`0x13`), and any other rejects with an `OperationError` (Ende
NEXT_RELEASE+). The output length must be a multiple of 8 and at least 32 bits:

```ts
const password = new TextEncoder().encode("correct horse battery staple");
const key = await crypto.subtle.importKey(
  "raw-secret",
  password,
  "Argon2id",
  false,
  ["deriveBits"]
);

const derived = await crypto.subtle.deriveBits(
  {
    name: "Argon2id",
    memory: 65536,
    passes: 3,
    parallelism: 4,
    nonce: crypto.getRandomValues(new Uint8Array(16))
  },
  key,
  256 // output length in bits
);
```

Since Ende NEXT_RELEASE, importing an Argon2 key in the `"raw"` format rejects
with a `NotSupportedError`, and importing one as extractable rejects with a
`SyntaxError`, as for `HKDF` and `PBKDF2` keys. `deriveKey` can derive an
Argon2 key from another key, such as an `X25519` shared secret.

### ChaCha20-Poly1305

Ende supports the `ChaCha20-Poly1305` authenticated encryption algorithm through
`generateKey`, `encrypt`, and `decrypt`. Keys are always 256 bits:

```ts
const key = await crypto.subtle.generateKey(
  { name: "ChaCha20-Poly1305" },
  true,
  ["encrypt", "decrypt"]
);
```

Each `encrypt` and `decrypt` call takes a 12-byte nonce as `iv`, and optional
`additionalData` that is authenticated but not encrypted. Use a fresh nonce for
every message encrypted under the same key:

```ts
const iv = crypto.getRandomValues(new Uint8Array(12));
const data = new TextEncoder().encode("Hello, Ende!");

const ciphertext = await crypto.subtle.encrypt(
  { name: "ChaCha20-Poly1305", iv },
  key,
  data
);

const plaintext = await crypto.subtle.decrypt(
  { name: "ChaCha20-Poly1305", iv },
  key,
  ciphertext
);
console.log(new TextDecoder().decode(plaintext)); // "Hello, Ende!"
```

The returned ciphertext includes the 16-byte Poly1305 authentication tag.
ChaCha20-Poly1305 keys can be imported and exported in the `"raw-secret"` and
`"jwk"` formats.

### AES-OCB

`AES-OCB` is an authenticated encryption mode for AES keys of 128, 192, or 256
bits. `encrypt` and `decrypt` take a nonce of 6 to 15 bytes as `iv`, optional
`additionalData`, and an optional `tagLength` of 64, 96, or 128 bits (the
default). See [Spec deviations](#spec-deviations-2) for why shorter nonces are
rejected. AES-OCB keys can be imported and exported in the `"raw-secret"` and
`"jwk"` formats; `"raw"` rejects with a `NotSupportedError` (Ende
NEXT_RELEASE+):

```ts
const key = await crypto.subtle.generateKey(
  { name: "AES-OCB", length: 256 },
  true,
  ["encrypt", "decrypt"]
);
const iv = crypto.getRandomValues(new Uint8Array(12));
const ciphertext = await crypto.subtle.encrypt(
  { name: "AES-OCB", iv },
  key,
  new TextEncoder().encode("Hello, Ende!")
);
```

### Ed448

> [!NOTE] Ende NEXT_RELEASE
>
> Ed448 is new in this release.

`Ed448` (RFC 8032) is an EdDSA signature scheme on Curve448, from the WICG
[Secure Curves in the Web Cryptography API](https://wicg.github.io/webcrypto-secure-curves/)
draft. It works like `Ed25519`, and `sign` and `verify` accept an optional
`context`, a `BufferSource` of at most 255 bytes that binds the signature to an
application-specific value. The same `context` must be supplied to both calls,
and both reject a longer one with an `OperationError`:

```ts
const { publicKey, privateKey } = await crypto.subtle.generateKey(
  "Ed448",
  true,
  ["sign", "verify"]
);

const data = new TextEncoder().encode("Hello, Ende!");
const context = new TextEncoder().encode("v1");
const signature = await crypto.subtle.sign(
  { name: "Ed448", context },
  privateKey,
  data
);
const valid = await crypto.subtle.verify(
  { name: "Ed448", context },
  publicKey,
  signature,
  data
);
console.log(valid); // true
```

Ed448 keys can be imported and exported in the `"raw"` (also `"raw-public"`),
`"spki"`, `"pkcs8"`, and `"jwk"` formats. Signatures are 114 bytes.

### Post-quantum cryptography

Ende implements the NIST post-quantum algorithms from the WICG
[Modern Algorithms in the Web Cryptography API](https://wicg.github.io/webcrypto-modern-algos/)
draft: ML-DSA and SLH-DSA signatures, and ML-KEM key encapsulation. TLS
connections use a post-quantum key exchange too; see
[Post-quantum TLS](#post-quantum-tls).

#### ML-DSA signatures

`ML-DSA` (FIPS 204) is a lattice-based digital signature scheme. Three parameter
sets are available, in increasing security level: `ML-DSA-44`, `ML-DSA-65`, and
`ML-DSA-87`. Generate a key pair, then sign with the private key and verify with
the public key:

```ts
const { publicKey, privateKey } = await crypto.subtle.generateKey(
  { name: "ML-DSA-65" },
  true,
  ["sign", "verify"]
);

const data = new TextEncoder().encode("Hello, Ende!");
const signature = await crypto.subtle.sign(
  { name: "ML-DSA-65" },
  privateKey,
  data
);
const valid = await crypto.subtle.verify(
  { name: "ML-DSA-65" },
  publicKey,
  signature,
  data
);
console.log(valid); // true
```

`sign` and `verify` accept an optional `context` (Ende NEXT_RELEASE+), a
`BufferSource` of at most 255 bytes that binds the signature to an
application-specific value. The same `context` must be supplied to both calls,
and both reject a longer one with an `OperationError`:

```ts
const context = new TextEncoder().encode("v1");
const signature = await crypto.subtle.sign(
  { name: "ML-DSA-65", context },
  privateKey,
  data
);
```

ML-DSA keys can be imported and exported in the `"pkcs8"`, `"spki"`, `"jwk"`,
`"raw-public"`, and `"raw-seed"` formats.

#### SLH-DSA signatures

`SLH-DSA` (FIPS 205) is a stateless hash-based signature scheme. All twelve
parameter sets are available, combining a hash family (`SHA2` or `SHAKE`), a
security level (`128`, `192`, or `256`), and a `s` (small signature) or `f`
(fast) tradeoff:

- `SLH-DSA-SHA2-128s`, `SLH-DSA-SHA2-128f`, `SLH-DSA-SHA2-192s`,
  `SLH-DSA-SHA2-192f`, `SLH-DSA-SHA2-256s`, `SLH-DSA-SHA2-256f`
- `SLH-DSA-SHAKE-128s`, `SLH-DSA-SHAKE-128f`, `SLH-DSA-SHAKE-192s`,
  `SLH-DSA-SHAKE-192f`, `SLH-DSA-SHAKE-256s`, `SLH-DSA-SHAKE-256f`

SLH-DSA uses the same `generateKey`, `sign`, and `verify` flow as ML-DSA,
including the optional `context`. `sign` rejects a `context` longer than 255
bytes with an `OperationError`, and `verify` returns `false` for one, as FIPS 205
specifies:

```ts
const { publicKey, privateKey } = await crypto.subtle.generateKey(
  { name: "SLH-DSA-SHAKE-128f" },
  true,
  ["sign", "verify"]
);

const data = new TextEncoder().encode("Hello, Ende!");
const signature = await crypto.subtle.sign(
  { name: "SLH-DSA-SHAKE-128f" },
  privateKey,
  data
);
```

SLH-DSA keys can be imported and exported in the `"pkcs8"`, `"spki"`, `"jwk"`,
`"raw-public"`, and `"raw-private"` formats.

#### ML-KEM key encapsulation

`ML-KEM` (FIPS 203) is a key-encapsulation mechanism: one party encapsulates a
fresh shared secret to a recipient's public key, and the recipient decapsulates
the resulting ciphertext to recover the same secret. The parameter sets are
`ML-KEM-512`, `ML-KEM-768`, and `ML-KEM-1024`.

The recipient generates a key pair and publishes the public (encapsulation) key.
The sender calls `encapsulateKey`, which returns both the `ciphertext` to send
back and a `sharedKey` `CryptoKey` for the algorithm named by its third
argument. The recipient passes the ciphertext to `decapsulateKey` to derive the
same key:

```ts
const { publicKey, privateKey } = await crypto.subtle.generateKey(
  { name: "ML-KEM-768" },
  true,
  ["encapsulateKey", "decapsulateKey"]
);

// Sender: encapsulate a shared AES-GCM key to the recipient's public key.
const { ciphertext, sharedKey } = await crypto.subtle.encapsulateKey(
  { name: "ML-KEM-768" },
  publicKey,
  { name: "AES-GCM", length: 256 },
  false,
  ["encrypt", "decrypt"]
);

// Recipient: decapsulate the ciphertext to recover the same key.
const recovered = await crypto.subtle.decapsulateKey(
  { name: "ML-KEM-768" },
  privateKey,
  ciphertext,
  { name: "AES-GCM", length: 256 },
  false,
  ["encrypt", "decrypt"]
);
```

`encapsulateBits` and `decapsulateBits` are the lower-level variants: they
return the raw shared secret as an `ArrayBuffer` instead of importing it as a
`CryptoKey`.

`crypto.subtle.getPublicKey(privateKey, keyUsages)` returns the public key that
matches a private key, such as the encapsulation key of an ML-KEM decapsulation
key. It works for every asymmetric algorithm, and the private key doesn't need
to be extractable.

#### Post-quantum TLS

TLS connections use the hybrid X25519MLKEM768 key exchange, which combines
X25519 with ML-KEM-768 (Ende 2026.12.12+). When both sides support it, traffic
recorded today stays private even if a future quantum computer breaks X25519.
This covers `fetch`, `WebSocket`, `Ende.connectTls`, `Ende.startTls`,
`Ende.listenTls`, `Ende.serve` with a certificate, and QUIC connections.

Ende offers X25519MLKEM768 first, as Chrome and Firefox do. If the other side
doesn't support it, the handshake falls back to X25519, then to the NIST curves
P-256 and P-384. There is nothing to configure.

### Spec deviations

These behaviors are Ende-specific, and differ from the Web Cryptography API
specifications on purpose:

- `crypto.subtle` is always available. Ende has no insecure contexts, so it
  exists in every program and worker, even with `--location` set to an `http:`
  URL.
- `AES-GCM` rejects 32- and 64-bit tags with an `OperationError` (Ende
  NEXT_RELEASE+). NIST SP 800-38D (section 5.2.1.2 and Appendix C) allows them
  only under limits on message length and key use that a general-purpose API
  can't enforce. Tags of 96 to 128 bits work, with an `iv` of any length from 1
  byte.
- `AES-CTR` rejects data that would repeat a counter block with an
  `OperationError` (Ende NEXT_RELEASE+). With a `length` of _n_ counter bits, a
  call can encrypt or decrypt at most 2<sup>_n_</sup> blocks of 16 bytes; past
  that the counter wraps around and reuses the keystream (NIST SP 800-38A,
  Appendix B).
- `AES-OCB` rejects an `iv` shorter than 6 bytes with an `OperationError`. The
  draft allows 0 to 15 bytes, but shorter nonces enable an attack
  ([IACR ePrint 2023/326](https://eprint.iacr.org/2023/326)), and the `ocb3`
  crate Ende uses refuses them.
- `Ed448` `verify` returns `false` when the public key or the signature's `R` is
  a point of mixed order (Ende NEXT_RELEASE+), as it does for small-order
  points. The Secure Curves draft only rejects small-order points, and
  `Ed25519` follows it there, as the Web Platform Tests require.
- RSA keys can be at most 16384 bits, the limit browsers use (Ende
  NEXT_RELEASE+). `importKey` rejects a larger key with a `DataError`, and
  `generateKey` rejects a larger `modulusLength` with an `OperationError`.
- `importKey` rejects an RSA public key whose public exponent _e_ is 1, even,
  or 2<sup>33</sup> or more with a `DataError` (Ende NEXT_RELEASE+), as it
  already did for private keys.
- `importKey` rejects an RSA private key whose primes differ much in size with a
  `DataError` (Ende NEXT_RELEASE+): the larger prime may be at most half the
  modulus length, rounded up. OpenSSL and `generateKey` always make primes of
  equal size, so this only affects keys built by hand.

## createImageBitmap

Ende supports
[`createImageBitmap()`](https://developer.mozilla.org/en-US/docs/Web/API/createImageBitmap)
for decoding images into `ImageBitmap` objects that can be used with
[`OffscreenCanvas`](#offscreencanvas).

### Supported input formats

| Format | Notes |
| ------ | ----- |
| PNG    |       |
| JPEG   |       |
| BMP    |       |
| GIF    | 7     |
| WebP   | 7     |

```ts
const data = await Ende.readFile("./image.gif");
const bitmap = await createImageBitmap(new Blob([data]));
console.log(bitmap.width, bitmap.height);
```

## File locking

[`Ende.FsFile`](/api/ende/~/Ende.FsFile/) supports advisory file locking to
coordinate access between processes:

- [`lock(exclusive?)`](/api/ende/~/Ende.FsFile/#prototype.lock) — acquires a
  lock. Shared (read) by default; pass `true` for exclusive (write). Blocks if
  an incompatible lock is held.
- [`lockSync(exclusive?)`](/api/ende/~/Ende.FsFile/#prototype.lockSync) —
  synchronous variant of `lock()`.
- [`tryLock(exclusive?)`](/api/ende/~/Ende.FsFile/#prototype.tryLock) —
  non-blocking. Returns `true` if the lock was acquired, `false` otherwise.
- [`tryLockSync(exclusive?)`](/api/ende/~/Ende.FsFile/#prototype.tryLockSync) —
  synchronous variant of `tryLock()`.

```ts
const file = await Ende.open("./data.txt", { read: true, write: true });

const locked = await file.tryLock(true); // exclusive
if (locked) {
  await file.write(new TextEncoder().encode("hello"));
  await file.unlock();
} else {
  console.log("File is locked by another process, skipping.");
}
file.close();
```

## Deviations of other APIs from spec

### Global object

- Without the `--location` flag, `location` is a writable `undefined` rather
  than a `Location` object, so you can set your own. See
  [Location flag](#location-flag).
- The legacy `window.event` and `window.clientInformation` aren't provided. Use
  the event passed to your listener and `navigator` instead.
- `name` only holds the string you assign to it, since there is no browser
  window to name. As in browsers, the value is converted to a string, so
  `name = 1` stores `"1"` (Ende NEXT_RELEASE+). In a worker, `name` is the
  `name` option passed to the `Worker` constructor.
- `isSecureContext` is always `true`: Ende has no insecure contexts, since
  every program runs with the permissions you grant it rather than with the
  trust of a page's origin (Ende NEXT_RELEASE+).
- `crossOriginIsolated` is always `true`, matching what Ende provides:
  `SharedArrayBuffer` and precise timers are always available, without the
  `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy` headers a
  browser page needs. There are no other origins' documents in the process to
  isolate from (Ende NEXT_RELEASE+).
- `origin` is the origin of `location`: with `--location https://example.com`
  it's `"https://example.com"`, and without `--location` it's `"null"`. In a
  worker it's the origin of the worker's script URL, `"null"` for a `file:`
  URL. As in browsers, you can assign another value to it (Ende
  NEXT_RELEASE+).
- `requestAnimationFrame` and `cancelAnimationFrame` aren't provided: there is
  no rendering to synchronize with. Use `setTimeout` instead.
- The global object's prototype can't be changed:
  `Object.setPrototypeOf(globalThis, proto)` throws a `TypeError` unless
  `proto` is already its prototype, as in browsers (Ende NEXT_RELEASE+). The
  prototypes further up its chain, such as `Window.prototype` and
  `EventTarget.prototype`, can still be changed, which browsers don't allow.
- Global functions such as `fetch`, `setTimeout` and `atob` check `this`, as
  in browsers: called on anything other than the global object, `undefined`
  or `null`, they throw a `TypeError`, and `fetch` and `createImageBitmap`
  return a promise rejected with one (Ende NEXT_RELEASE+). So
  `({ fetch }).fetch(url)` fails; pass `fetch.bind(globalThis)` or
  `(input, init) => fetch(input, init)` instead.
- In a worker, as in browsers, the members `WorkerGlobalScope` defines, and
  those every global object has (such as `fetch`, `setTimeout`, `onerror` and
  `performance`), are properties of `WorkerGlobalScope.prototype`, not of the
  global object itself. Only the worker's own members (`postMessage`, `close`,
  `name`, `onmessage` and `onmessageerror`) are own properties, so
  `Object.hasOwn(self, "fetch")` is `false`. In the main program, where the
  global object is a `Window`, they're all own properties (Ende
  NEXT_RELEASE+).
- `onrejectionhandled` is supported next to `onunhandledrejection`, on the main
  global object and in workers (Ende NEXT_RELEASE+).
- Many interfaces, such as `Response`, `Headers`, `ReadableStream`,
  `TextEncoder` and `BroadcastChannel`, are loaded the first time your program
  uses them, which keeps startup fast. Until you assign to one, it's an
  accessor property of the global object rather than the data property browsers
  have: `Object.getOwnPropertyDescriptor(globalThis, "Response")` shows `get`
  and `set` instead of `value` and `writable`. Reading, assigning and deleting
  work as in browsers, and assigning turns it into a data property.

### Cache API

Only the following APIs are implemented:

- [CacheStorage::open()](https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage/open)
- [CacheStorage::has()](https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage/has)
- [CacheStorage::delete()](https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage/delete)
- [CacheStorage::keys()](https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage/keys)

- [Cache::match()](https://developer.mozilla.org/en-US/docs/Web/API/Cache/match)
- [Cache::put()](https://developer.mozilla.org/en-US/docs/Web/API/Cache/put)
- [Cache::delete()](https://developer.mozilla.org/en-US/docs/Web/API/Cache/delete)
- [Cache::keys()](https://developer.mozilla.org/en-US/docs/Web/API/Cache/keys)

A few things that are different compared to browsers:

1. You cannot pass relative paths to the APIs. The request can be an instance of
   Request or URL or a url string.
2. `match()` & `delete()` don't support query options yet.
