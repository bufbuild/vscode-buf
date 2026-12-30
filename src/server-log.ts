import * as readline from "node:readline";
import type { Readable } from "node:stream";
import type * as vscode from "vscode";

/**
 * Matches the level at the start of a line logged with `--log-format text`,
 * for example "INFO\tstarting LSP server".
 */
const levelPattern = /^(DEBUG|INFO|WARN|ERROR)\t/;

/**
 * Parses a line logged from the lsp server, and logs the parsed line (without
 * level) by calling the logger's method that matches the level.
 */
export function logServerLine(
  line: string,
  logger: Pick<vscode.LogOutputChannel, "debug" | "info" | "warn" | "error">
): void {
  const level = levelPattern.exec(line)?.[1];
  const message = line.replace(levelPattern, "");
  switch (level) {
    case "DEBUG":
      logger.debug(message);
      break;
    case "INFO":
      logger.info(message);
      break;
    case "WARN":
      logger.warn(message);
      break;
    default:
      logger.error(message);
  }
}

/**
 * Calls onLine for each line read from the stream.
 */
export function forEachLine(
  input: Readable,
  onLine: (line: string) => void
): void {
  readline
    .createInterface({ input, crlfDelay: Number.POSITIVE_INFINITY })
    .on("line", onLine);
}
