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
