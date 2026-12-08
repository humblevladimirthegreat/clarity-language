/**
 * Pushing `main` to `origin`, as a cloud launch, a cloud landing and the runner's merge do
 * (docs/meta/procedures/queues.md). A push of `main` deploys nothing: the site deploys only from a release tag.
 */
import type { GitRun } from "./run-queue-procs.ts";

/**
 * Pushes `main` to `origin` when it is ahead of `origin/main`, since the cloud clones `origin`; git's message when the
 * fetch, the count or the push fails, else null. It never pulls, never rebases `main` and never forces.
 */
export function pushMain(root: string, git: GitRun): string | null {
  const fetched = git(root, "fetch", "origin", "main");
  if (!fetched.ok) return `git fetch origin main failed: ${fetched.out}`;
  const count = git(root, "rev-list", "--count", "origin/main..main");
  if (!count.ok) return `git rev-list --count origin/main..main failed: ${count.out}`;
  if (Number(count.out.trim()) > 0) {
    const pushed = git(root, "push", "origin", "main");
    if (!pushed.ok) return `git push origin main refused: ${pushed.out}`;
  }
  return null;
}
