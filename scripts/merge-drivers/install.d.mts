// Types for install.mjs, which the npm `prepare` script runs with plain `node`.
export interface MergeDriver {
  name: string;
  description: string;
  script: string;
  command: string;
}
export const DRIVERS: MergeDriver[];
export function installDrivers(cwd: string): string[] | null;
