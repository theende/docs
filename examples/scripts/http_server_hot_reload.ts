/**
 * @title HTTP server: Hot reload
 * @difficulty beginner
 * @tags cli
 * @run -N --watch-hmr <url>
 * @resource {https://docs.ende.sh/runtime/run/hmr/} Doc: Hot module replacement
 * @resource {/examples/http_server} Example: HTTP Server: Hello world
 * @group Network
 *
 * Restarting a server by hand after every edit gets old fast. With the
 * `--watch-hmr` flag, a program can replace its changed modules while it
 * runs, and keep its state.
 */

// The previous copy of this module leaves the count in `data`, see below.
let requests: number = import.meta.hot?.data.requests ?? 0;

function handler(_req: Request): Response {
  return new Response(`Hello, World! (${++requests})\n`);
}

const server = Ende.serve(handler);

// `import.meta.hot` only exists when hot module replacement is on.
if (import.meta.hot) {
  // Run this module again when it changes, instead of restarting the process.
  import.meta.hot.accept();
  // Before that, hand over the count and free the port for the new copy.
  import.meta.hot.dispose(async (data) => {
    data.requests = requests;
    await server.shutdown();
  });
}

// Run it with the `--watch-hmr` flag:
//
//   ende run --watch-hmr -N server.ts
//   HMR Process started.
//   Listening on http://0.0.0.0:8000/
//
// Edit the response text and save. The next request returns the new text, and
// the count goes on:
//
//   HMR Replaced changed module file:///.../server.ts
//
// Without the `accept()` call, the process restarts on every change. That is
// also what the simpler `--watch` flag does, which works with ende serve,
// ende test, and most other subcommands.
