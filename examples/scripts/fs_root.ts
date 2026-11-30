/**
 * @title Keeping file access inside a directory
 * @difficulty intermediate
 * @tags cli
 * @run --unstable-fs -R=./ -W=./ <url>
 * @resource {/runtime/reference/permissions/#roots} Doc: Roots
 * @resource {/runtime/reference/cli/unstable_flags/#--unstable-fs} Doc: --unstable-fs
 * @group File System
 *
 * <strong>Warning: This is an unstable API that is subject to change or removal at any time.</strong><br/>`Ende.openRoot` opens a directory as a root. File names passed to the
 * root are resolved inside that directory and can't leave it, so you can take
 * names from untrusted input, such as an upload form, and still touch only
 * files under the root.
 */

// Open a directory as a root. Roots are read-only unless you pass
// `write: true`. `await using` closes the root at the end of the scope.
await Ende.mkdir("./uploads", { recursive: true });
await using uploads = await Ende.openRoot("./uploads", { write: true });

// Names are relative to the root. Subdirectories and `..` work as long as the
// name stays inside.
await uploads.mkdir("reports", { recursive: true });
await uploads.writeTextFile("reports/today.txt", "All good.");
console.log(await uploads.readTextFile("reports/../reports/today.txt"));

// A name that climbs out with `..`, an absolute path, or a symlink that points
// outside the root throws `Ende.errors.PathEscape`.
for (const name of ["../secret.txt", "/etc/passwd"]) {
  try {
    await uploads.readTextFile(name);
  } catch (error) {
    if (!(error instanceof Ende.errors.PathEscape)) throw error;
    console.log(`Refused: ${error.message}`);
  }
}

// A root never grants more than the program already has. Every call is still
// checked against `--allow-*` and `--deny-*` where it really lands, so a
// `--deny-write=./uploads/private` rule holds under the root too.
