// The environment in which a hook a test starts finds no `unbash`, the shell parser's package: node resolves every other name as it does.
const loader =
  'import { registerHooks } from "node:module";' +
  'registerHooks({ resolve(name, context, next) { if (name === "unbash") throw new Error("Cannot find module \'unbash\'"); return next(name, context); } });';

export const WITHOUT_PARSER = { NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(loader)}` };
