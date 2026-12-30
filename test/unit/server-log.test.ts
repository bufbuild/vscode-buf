import assert from "node:assert";
import { once } from "node:events";
import { PassThrough } from "node:stream";
import { forEachLine, logServerLine } from "../../src/server-log";

/**
 * Logs the line and returns the level and message that were logged.
 */
function logLine(line: string): string[][] {
  const logged: string[][] = [];
  logServerLine(line, {
    debug: (message) => logged.push(["debug", message]),
    info: (message) => logged.push(["info", message]),
    warn: (message) => logged.push(["warn", message]),
    error: (message) => logged.push(["error", String(message)]),
  });
  return logged;
}

suite("logServerLine", () => {
  for (const level of ["debug", "info", "warn", "error"]) {
    test(`${level} line is logged as ${level} without its level`, () => {
      assert.deepStrictEqual(
        logLine(`${level.toUpperCase()}\tfile updated\t{"version":1}`),
        [[level, 'file updated\t{"version":1}']]
      );
    });
  }

  test("line without a level is logged unchanged as an error", () => {
    assert.deepStrictEqual(logLine("Failure: unexpected EOF"), [
      ["error", "Failure: unexpected EOF"],
    ]);
  });

  test("level that is not at the start of the line is ignored", () => {
    assert.deepStrictEqual(logLine("panic: INFO\tmessage"), [
      ["error", "panic: INFO\tmessage"],
    ]);
  });
});

suite("forEachLine", () => {
  test("joins a line that is split across chunks", async () => {
    const input = new PassThrough();
    const lines: string[] = [];
    forEachLine(input, (line) => lines.push(line));
    input.write("INFO\tstart");
    input.write("ing\nWARN\tslow\n");
    input.end();
    await once(input, "close");
    assert.deepStrictEqual(lines, ["INFO\tstarting", "WARN\tslow"]);
  });
});
