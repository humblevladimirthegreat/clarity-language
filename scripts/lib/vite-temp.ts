/**
 * True for the temp bundle Vite writes beside a config or a data loader (`config.ts.timestamp-….mjs`) and deletes once
 * it is loaded: a killed build leaves it behind, and git ignores it. A tool that lists the source files leaves it out,
 * since a site build running at the same time writes one.
 */
export const isViteTemp = (file: string): boolean => /\.timestamp-.*\.mjs$/.test(file);
