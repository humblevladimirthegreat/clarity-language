/** Cuts a line that a script prints, so one long line does not fill a terminal or a reader's context. */

/** A line longer than this is cut: a failed `assert.match` prints its whole input on one line. */
export const LINE_WIDTH = 200;

/** A line cut to {@link LINE_WIDTH}, saying how much was cut. */
export function clip(line: string): string {
  return clipTo(line, LINE_WIDTH);
}

/** A line cut to `width` characters, saying how much was cut. */
export function clipTo(line: string, width: number): string {
  return line.length <= width ? line : `${line.slice(0, width)}… (+${line.length - width} chars)`;
}
