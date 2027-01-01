/**
 * Plans that deal with something that isn't known, each run in a game where it is so and in one where it isn't
 * (docs/meta/plan-planner.md#world). The plan is made once, from what the store says, and the run finds out. The answers
 * of the planner are in src/plan/planner.test.ts, and its search in src/plan/unknowns.test.ts.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, type Log } from "../interpret/log.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { STORE_SPEAKER } from "../knowledge/pack.js";
import { readPack } from "../knowledge/read-pack.js";
import { formatEnd } from "../plan/format-run.js";
import { makePlan, type PlannerAsking } from "../plan/planner.js";
import { rulesOf } from "../plan/trial-copy.js";
import type { Engine } from "./engine.js";
import { SANDBOX, type ThingSpec } from "./scene.js";
import { goalOf, manifest } from "./test-goals.js";
import { gameOf, hosted, LEAVE, ranIn } from "./test-planned.js";
import { holds, tables } from "./test-walk.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

const { log } = readPack("wizard", tables);
const rules = rulesOf([manifest], tables, readPack("taxonomy", tables).entries);

/** The pack's facts without `out`, and what else is said. */
function store(more: string, out?: string): NonNullable<PlannerAsking["store"]> {
  const own = buildLog([{ speaker: STORE_SPEAKER, at: log.entries.length, text: more }], tables, { window: 0, text: "more" });
  const entries = [...log.entries.filter((e) => e.text !== out), ...own.entries];
  assert.equal(entries.length, log.entries.length + (out === undefined ? 1 : 0));
  return { log: { ...log, entries, readings: entries.flatMap((e) => e.readings) } satisfies Log, application: manifest.application, closed: true };
}
/** The sandbox with one thing otherwise. */
const but = (id: string, change: Partial<ThingSpec>): ThingSpec[] => SANDBOX.things.map((t) => (t.id === id ? { ...t, ...change } : t));

/** What a run comes to in one world: each act, with the tool's word where it refused one; the end; and why it is not done. */
type Comes = { in: () => Engine; acts: string[]; why?: string[] };
type Case = {
  goal: string;
  /** Whether the game itself says that the goal is so. */
  reached: (engine: Engine) => boolean;
  store: ReturnType<typeof store>;
  tools: string[];
  replies?: string[];
  plan: string;
  worlds: Record<string, Comes>;
};

const reaches = (goal: string) => (engine: Engine) => goalOf(goal).every((one) => holds(engine.world, one));
const HEARD = store(ab("zalazun dumewel vohurol thebam."));
const guardHolds = () => gameOf(but("magnifier", { place: { heldBy: "guard" } }));

const CASES: Record<string, Case> = {
  "works wherever the thing is": {
    goal: ab("zuwen dumewel vohurol."),
    reached: reaches("player holds magnifier"),
    store: store(ab("zumewel al bluzahal. zumewel el bledohel thomam."), ab("zumewel el bledohel.")),
    tools: ["carry"],
    plan: ab("yol dumewel velobal."),
    worlds: { "at the table": { in: () => gameOf(), acts: ["take"] }, "not there": { in: () => gameOf(but("magnifier", { place: { room: "hall" } })), acts: ["take"] } },
  },
  [ab("looks first, and has no way where Alazun holds the thing", "Alazun")]: {
    goal: ab("zuwen dumewel vohurol."),
    reached: reaches("player holds magnifier"),
    store: HEARD,
    tools: ["carry"],
    plan: ab("yol dumewel velobal thohem blarl zalazun dumewel vohurol vul."),
    worlds: {
      "he holds it": { in: guardHolds, acts: [], why: [ab("  sentence 1: «zalazun dumewel vohurol vul» was not so, and the plan has no other way", "zalazun dumewel vohurol vul")] },
      "he doesn't": { in: () => gameOf(), acts: ["take"] },
    },
  },
  "looks before each step, and takes none where the goal is so already": {
    goal: ab("zalazun dumewel vohurol."),
    reached: reaches("guard holds magnifier"),
    store: HEARD,
    tools: ["carry", "give"],
    plan: ab("yol dumewel velobal thohem blarl zalazun dumewel vohurol vul. yol xan dumewel vewal balazun thohem blarl zalazun dumewel vohurol vul."),
    worlds: { "he holds it": { in: guardHolds, acts: [] }, "he doesn't": { in: () => gameOf(), acts: ["take", "give"] } },
  },
  "looks where whoever acts is, which a query tells only when it is so": {
    goal: ab("zohel gowobam."),
    reached: reaches("door open"),
    store: store(ab("zuwen al bluzahal thomam."), ab("zuwen al bluzahal.")),
    tools: ["open"],
    plan: ab("yol dohel vohel thohem blarl zawan el bluzahal."),
    worlds: {
      "in the hall": { in: () => gameOf(), acts: ["open"] },
      "in the other room": { in: () => gameOf(undefined, "study"), acts: [], why: [ab("  sentence 1 «dohel vohel thohem blarl»: nobody can tell whether to do it («zawan el bluzahal»)", "dohel vohel thohem blarl", "zawan el bluzahal")] },
    },
  },
  "tries, with a backup": {
    goal: ab("zuwen al blurahal."),
    reached: reaches("player in study"),
    store: store(ab("zohel gowobam thomam."), ab("zohel gowobam gul.")),
    tools: ["open", "go"],
    plan: ab("yol vavobol oel blurahal xen { dohel vohel xan vavobol oel blurahal }."),
    worlds: { "the door is open": { in: () => gameOf(but("door", { state: ["open"] })), acts: ["go"] }, "it is shut": { in: () => gameOf(), acts: ["go: A door is closed.", "open", "go"] } },
  },
  "asks, and goes by the answer": {
    goal: ab("zuwen danal vanam."),
    reached: (engine) => engine.known().some(({ id }) => id === "book"),
    store: store(ab("zalazun danal vanam thomam."), ab("zalazun danal vanam.")),
    tools: ["tell"],
    replies: [ab("zalazun.")],
    plan: ab("yel zar zwel danal vanam. yol d<book> vezuyol bwer."),
    worlds: {
      "he knows": { in: () => gameOf(), acts: ["talk"] },
      "he doesn't": { in: () => gameOf(but("guard", { knows: [] })), acts: [ab("talk: Alazun cannot say.", "Alazun")], why: [ab("  sentence 2 «d<book> vezuyol bwer»: refused: eguyen talk: Alazun cannot say.", "d<book> vezuyol bwer", "eguyen", "Alazun")] },
    },
  },
};

describe("a plan where something isn't known, in every world it leaves open", () => {
  for (const [name, { goal, reached, plan, worlds, replies = [], ...from }] of Object.entries(CASES))
    it(`${name}: the goal is reached, or the run is not done and says why`, async () => {
      const functions = manifest.functions.filter((f) => f.query || from.tools.includes(f.name));
      // Nobody may ask yet, so the first copy knows only what the store says.
      const planned = await makePlan({ goal, session: hosted(gameOf(), [], []), agent: ab("ezuyon"), functions, rules, store: from.store, when: { now: Date.UTC(2026, 11, 26, 17), zone: "UTC" } });
      assert.ok(planned.kind === "searched" && planned.way, JSON.stringify(planned));
      assert.equal(planned.way.plan.text, plan);
      for (const [world, comes] of Object.entries(worlds))
        // An approved run asks what its conditions need in silence too; only the goal itself is then told by nobody.
        for (const policy of [LEAVE, []]) {
          const engine = comes.in();
          const { ending, lines } = await ranIn(engine, plan, rules, { goal, policy, replies });
          const told = `${world}, ${policy.length ? "with leave" : "in silence"}`;
          const acts = lines.flatMap((l, i) => {
            if (l.kind !== "call" || l.query) return [];
            const answer = lines[i + 1]!;
            assert.ok(answer.kind === "answer", told);
            return [answer.ok ? l.call.tool : `${l.call.tool}: ${answer.text}`];
          });
          assert.deepEqual(acts, comes.acts, told);
          assert.ok(ending, told);
          assert.deepEqual([ending.end, reached(engine)], comes.why ? ["not-done", false] : ["done", true], told);
          assert.deepEqual(formatEnd(ending).filter((l) => l.startsWith("  ")), comes.why ?? [], told);
          assert.notEqual(ending.goal!.so, comes.why ? "yes" : "no", told);
        }
    });
});
