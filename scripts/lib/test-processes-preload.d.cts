// Types of scripts/lib/test-processes-preload.cjs, for the test that imports it.

/** The calls of node:child_process the preload counts. */
export declare const CALLS: readonly string[];

/** A wrapper factory for the calls of node:child_process that logs each to `log`. */
export declare function counter(options: {
  log: string;
  isTestFile?: (path: string) => boolean;
  isOwn?: (frame: { path: string; line: number }) => boolean;
  env?: NodeJS.ProcessEnv;
  argv?: readonly string[];
}): <F extends (...args: never[]) => unknown>(name: string, original: F) => F;

/** The path and line of each frame of `stack` that names a place, innermost first. */
export declare function frames(stack: string): { path: string; line: number }[];

/** The arguments of call `name` with `extra` added to its options' env, an options object put in when there is none. */
export declare function withEnv(name: string, args: readonly unknown[], extra: Record<string, string>): unknown[];

/** The command a call starts: the program's name, or a shell command's first word. */
export declare function commandOf(name: string, args: readonly unknown[]): string;
