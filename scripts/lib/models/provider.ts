/**
 * The one way to call a model once (docs/meta/model-providers.md): `ModelProvider`, its request and result, and the
 * retry callers wrap a call in. A provider's call sees no tools, settings, MCP or project files.
 */

/** Tokens one call used: `input` counts cache reads and writes too, `cacheRead` and `cacheWrite` being its cached parts. */
export type Tokens = { input: number; cacheRead: number; cacheWrite: number; output: number };

/** One call: `model` is the provider's concrete id; with `schema`, the reply is JSON matching it, in `structured`. */
export type CompleteRequest = { model: string; system: string; prompt: string; schema?: object | undefined };

/**
 * A call's reply. `model` is the concrete id that answered; `cost` is USD, `null` when neither the provider nor a
 * price says; `usage` is the provider's raw usage object, `turns` the turns the provider counted, and `models` every
 * model the call billed, where the provider lists them.
 */
export type CompleteResult = {
  text: string;
  structured?: unknown;
  model: string;
  cost: number | null;
  tokens: Tokens;
  usage?: unknown;
  turns?: number | undefined;
  models?: string[] | undefined;
};

/** A provider: one method, one call. */
export interface ModelProvider {
  complete(request: CompleteRequest): Promise<CompleteResult>;
}

/** Runs `run` up to `tries` times, passing it the attempt's number from 1, and waits longer after each failure. */
export async function withRetry<T>(run: (attempt: number) => Promise<T>, tries = 3): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await run(attempt);
    } catch (error) {
      if (attempt >= tries) throw error;
      await new Promise((r) => setTimeout(r, 5000 * attempt));
    }
  }
}
