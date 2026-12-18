// Grammar audit counts: per family rows, statuses, exceptions, predicates, verdicts, decisions, page sizes, trait fields,
// and structurally duplicated row shapes across families, for the grammar audit. The cost report (cost.ts) reads its
// rules term from `familyRuleCounts`. Run the audit report:
// npx --no-install tsx scripts/lib/design-search/count-rows.ts
import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { GRAMMAR_FILES } from "../../../src/grammar/index.js";
import { expandRows } from "../../../src/grammar/expand.js";
import { familyOf } from "../../../src/grammar/render-reserved.js";
import { PREDICATE_FNS } from "../../../src/interpret/predicate-fns.js";
import type { ConstructionRow, GrammarFile, Slot } from "../../../src/grammar/types.js";

/** A family's rules as written: its construction rows that teach one (`allowed`, `unruled`; a set row once), its word rules, and the predicate functions those rows name. */
export type RuleCounts = { rows: number; wordRules: number; predicates: Set<string> };

/** The rules term's parts by family (`familyOf`), from the rows as written, so a set row that writes out a paradigm counts once. */
export function familyRuleCounts(files: readonly GrammarFile[] = GRAMMAR_FILES): Map<string, RuleCounts> {
  const out = new Map<string, RuleCounts>();
  for (const file of files) {
    const fam = familyOf(file);
    const r = out.get(fam) ?? { rows: 0, wordRules: 0, predicates: new Set<string>() };
    out.set(fam, r);
    for (const row of file.constructions ?? []) {
      if (row.status !== "allowed" && row.status !== "unruled") continue;
      r.rows++;
      if (row.predicate) r.predicates.add(row.predicate);
    }
    r.wordRules += file.wordRules?.length ?? 0;
  }
  return out;
}

/** The grammar audit report, as text. */
export function auditReport(): string {
  const root = new URL("../../../", import.meta.url).pathname;
  const pages = new Map<string, { words: number; h3: number; level: string }>();
  for (const level of ["beginner", "intermediate", "advanced"]) {
    for (const f of readdirSync(`${root}docs/grammar/${level}`)) {
      if (!f.endsWith(".md")) continue;
      const text = readFileSync(`${root}docs/grammar/${level}/${f}`, "utf8");
      pages.set(f.replace(/\.md$/, ""), { words: text.split(/\s+/).filter(Boolean).length, h3: (text.match(/^### /gm) ?? []).length, level });
    }
  }

  // D-ids by owning page
  const dd = readFileSync(`${root}docs/meta/design-decisions.md`, "utf8");
  const dByPage = new Map<string, Set<string>>();
  for (const line of dd.split("\n")) {
    const m = /^\| (D-\d+) \|/.exec(line);
    if (!m) continue;
    const cells = line.split("|").map((c) => c.trim());
    const owning = cells[cells.length - 2] ?? "";
    for (const p of owning.match(/[a-z0-9-]+(?=\.md)/g) ?? []) {
      if (!dByPage.has(p)) dByPage.set(p, new Set());
      dByPage.get(p)!.add(m[1]!);
    }
  }

  const fams = new Map<string, Record<string, number>>();
  const famPages = new Map<string, Set<string>>();
  const famPreds = new Map<string, Set<string>>();
  const famDecisions = new Map<string, Set<string>>();
  const inc = (fam: string, key: string, by = 1) => {
    if (!fams.has(fam)) fams.set(fam, {});
    const r = fams.get(fam)!;
    r[key] = (r[key] ?? 0) + by;
  };
  const traitUse: Record<string, number> = {};
  const traitFams: Record<string, Set<string>> = {};
  const trait = (fam: string, key: string, by = 1) => {
    traitUse[key] = (traitUse[key] ?? 0) + by;
    (traitFams[key] ??= new Set()).add(fam);
  };
  const valueUse: Record<string, Record<string, number>> = {};
  const val = (key: string, v: string) => {
    valueUse[key] ??= {};
    valueUse[key]![v] = (valueUse[key]![v] ?? 0) + 1;
  };

  const allRows: { fam: string; row: ConstructionRow }[] = [];
  for (const file of GRAMMAR_FILES) {
    const fam = familyOf(file);
    inc(fam, "files");
    if (!famPages.has(fam)) famPages.set(fam, new Set());
    for (const p of file.prose?.judged ?? []) famPages.get(fam)!.add(p.replace(/\.md$/, "").replace(/^.*\//, ""));
    inc(fam, "pending", file.prose?.pending.length ?? 0);
    inc(fam, "noise", file.prose?.noise.length ?? 0);
    const written = file.constructions ?? [];
    inc(fam, "written", written.length);
    inc(fam, "setRows", written.filter((r) => r.eachMember).length);
    const rows = expandRows(written);
    for (const row of rows) {
      allRows.push({ fam, row });
      inc(fam, "rows");
      inc(fam, `st_${row.status}`);
      const msg = (row as { message?: string }).message;
      if (row.status === "allowed" && (row.rejection || msg)) inc(fam, "allowedWithRejection");
      if (row.status === "allowed" && !row.rejection && !msg) inc(fam, "pureAllowed");
      if (row.reads) inc(fam, "withReads");
      if (row.summary) inc(fam, "summaries");
      inc(fam, "witnesses", row.accept.length + row.reject.length + (row.same?.length ?? 0) + (row.differ?.length ?? 0));
      inc(fam, `shape_${row.shape}`);
      if (row.predicate) {
        inc(fam, "predRows");
        if (!famPreds.has(fam)) famPreds.set(fam, new Set());
        famPreds.get(fam)!.add(row.predicate);
      }
      const st = row as unknown as { decision?: string };
      if (st.decision) {
        if (!famDecisions.has(fam)) famDecisions.set(fam, new Set());
        famDecisions.get(fam)!.add(st.decision.replace(/^.*#/, "").toUpperCase());
      }
      if (row.partner?.except) inc(fam, "partnerExcept", row.partner.except.length);
      // traits
      if (row.at) { trait(fam, "at"); for (const p of row.at) val("at", p); }
      if (row.notAt) trait(fam, "notAt");
      if (row.atOnly) trait(fam, "atOnly");
      if (row.partner) { trait(fam, "partner"); val("partner.side/need/adj", `${row.partner.side}/${row.partner.need}/${row.partner.adjacent}`); }
      if (row.partner?.scope) { trait(fam, "partner.scope"); val("partner.scope", row.partner.scope); }
      if (row.partner?.agree) trait(fam, "partner.agree");
      if (row.partner?.skip) trait(fam, "partner.skip");
      if (row.count) { trait(fam, "count"); val("count.scope", row.count.scope); if (row.count.key) val("count.key", row.count.key); }
      if (row.dependsOn) { trait(fam, "dependsOn"); val("dependsOn", row.dependsOn); }
      if (row.bind) { trait(fam, "bind"); val("bind", `${row.bind.kind}${row.bind.state ? "/" + row.bind.state : ""}`); }
      if (row.onFailure) trait(fam, "onFailure");
      if (row.whenAct) trait(fam, "whenAct");
      if (row.reads) trait(fam, "reads");
      if (row.reads?.reach) { trait(fam, "reads.reach"); val("reads.reach", String(row.reads.reach)); }
      if (row.reads?.family) { trait(fam, "reads.family"); val("reads.family", String(row.reads.family)); }
      if (row.reads?.attaches) { trait(fam, "reads.attaches"); val("reads.attaches", row.reads.attaches); }
      if (row.compare) trait(fam, "compare");
      if (row.prefer) trait(fam, "prefer");
      if (row.solve) trait(fam, "solve");
      if (row.placement) { trait(fam, "placement"); val("placement.scope", row.placement.scope); }
      if ((row as { wordShape?: unknown }).wordShape) trait(fam, "wordShape");
      if ((row as { noWord?: true }).noWord) trait(fam, "noWord");
      if ((row as { noSpelling?: true }).noSpelling) trait(fam, "noSpelling");
      if (row.slots?.some((s) => s.job)) trait(fam, "slot.job");
      if (row.slots?.some((s) => s.unit)) trait(fam, "slot.unit");
    }
    for (const wr of file.wordRules ?? []) {
      inc(fam, "wordRules");
      inc(fam, `wr_${wr.status ?? "none"}`);
      inc(fam, "wrExceptions", wr.exceptions?.length ?? 0);
      for (const e of wr.exceptions ?? []) inc(fam, `wrEx_${e.status}`);
    }
    inc(fam, "pairExceptions", file.pairExceptions?.length ?? 0);
    for (const fr of file.families ?? []) {
      inc(fam, "frameFamilies");
      trait(fam, "family rows");
      trait(fam, "family.forms (reach)", fr.forms.length);
      for (const f of fr.forms) val("family.forms.reach", String(f.reach));
      if (fr.wrap) { trait(fam, "family.wrap"); for (const w of fr.wrap) val("family.wrap.kind", w.kind); }
      if (fr.composesWith) { trait(fam, "family.composesWith"); val("family.composesWith.len", String(fr.composesWith.length)); }
      if (fr.members) trait(fam, "family.members", fr.members.length);
      for (const m of fr.members ?? []) {
        if (m.wrap) trait(fam, "member.wrap");
        if (m.composesWith) trait(fam, "member.composesWith");
        if (m.cases) trait(fam, "member.cases", m.cases.length);
        if (m.escapes) trait(fam, "member.escapes");
      }
      if (fr.textCites) trait(fam, "family.textCites");
      if (fr.boundaryCells) trait(fam, "family.boundaryCells", fr.boundaryCells.length);
      if (fr.carrySlot) trait(fam, "family.carrySlot");
      if (fr.shortReply) trait(fam, "family.shortReply");
      for (const [key, value] of Object.entries(fr.traits)) val(`family.traits.${key}`, JSON.stringify(value));
    }
  }

  // predicate fns: which families use each
  const predFamilies = new Map<string, Set<string>>();
  for (const [fam, s] of famPreds) for (const p of s) { if (!predFamilies.has(p)) predFamilies.set(p, new Set()); predFamilies.get(p)!.add(fam); }

  const out: string[] = [];
  out.push("FAMILY TABLE");
  out.push(["fam", "files", "written", "setRows", "rows", "allowed", "unruled", "open", "closed", "allowedRej", "wordRules", "wrEx_open", "wrEx_closed", "partnerExcept", "pairExc", "predRows", "predFns", "pending", "noise", "Dpages", "Drows", "pages", "words", "h3", "missingPages"].join("\t"));
  for (const [fam, r] of [...fams].sort()) {
    const ps = [...(famPages.get(fam) ?? [])];
    const words = ps.reduce((a, p) => a + (pages.get(p)?.words ?? 0), 0);
    const h3 = ps.reduce((a, p) => a + (pages.get(p)?.h3 ?? 0), 0);
    const ds = new Set<string>();
    for (const p of ps) for (const d of dByPage.get(p) ?? []) ds.add(d);
    for (const d of famDecisions.get(fam) ?? []) if (/^D-\d+$/.test(d)) ds.add(d); // union: D-ids owning a page or named by a closed row
    out.push([fam, r["files"], r["written"] ?? 0, r["setRows"] ?? 0, r["rows"] ?? 0, r["st_allowed"] ?? 0, r["st_unruled"] ?? 0, r["st_open"] ?? 0, r["st_closed"] ?? 0, r["allowedWithRejection"] ?? 0, r["wordRules"] ?? 0, r["wrEx_open"] ?? 0, r["wrEx_closed"] ?? 0, r["partnerExcept"] ?? 0, r["pairExceptions"] ?? 0, r["predRows"] ?? 0, famPreds.get(fam)?.size ?? 0, r["pending"] ?? 0, r["noise"] ?? 0, ds.size, famDecisions.get(fam)?.size ?? 0, ps.length, words, h3, ps.filter((p) => !pages.has(p)).join(",")].join("\t"));
  }
  out.push("\nSHAPES per family");
  for (const [fam, r] of [...fams].sort()) out.push(`${fam}\t${Object.entries(r).filter(([k]) => k.startsWith("shape_")).map(([k, v]) => `${k.slice(6)}=${v}`).join(" ")}`);
  out.push("\nTRAITS");
  for (const [k, v] of Object.entries(traitUse).sort((a, b) => b[1] - a[1])) out.push(`${k}\t${v}\tfams=${traitFams[k]!.size}`);
  out.push("\nVALUES");
  for (const [k, m] of Object.entries(valueUse)) out.push(`${k}: ${Object.entries(m).sort((a, b) => b[1] - a[1]).map(([a, b]) => `${a}=${b}`).join(", ")}`);
  out.push("\nPREDICATE FNS: total keys " + Object.keys(PREDICATE_FNS).length);
  const stays: Record<string, number> = {};
  for (const e of Object.values(PREDICATE_FNS)) stays[(e as { stays: string }).stays] = (stays[(e as { stays: string }).stays] ?? 0) + 1;
  out.push(JSON.stringify(stays));
  for (const [p, s] of [...predFamilies].sort((a, b) => b[1].size - a[1].size)) if (s.size > 1) out.push(`${p}\t${[...s].join(",")}`);
  const predRowCount = new Map<string, number>();
  for (const { row } of allRows) if (row.predicate) predRowCount.set(row.predicate, (predRowCount.get(row.predicate) ?? 0) + 1);
  out.push("top predicates by row count: " + [...predRowCount].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([a, b]) => `${a}=${b}`).join(", "));

  // duplicate shapes
  const slotSig = (s: Slot | undefined): string => {
    if (!s) return "-";
    const o: Record<string, unknown> = {};
    for (const k of Object.keys(s).sort()) o[k] = (s as Record<string, unknown>)[k];
    return JSON.stringify(o);
  };
  const slotKeys = (s: Slot | undefined) => (s ? Object.keys(s).sort().join("+") : "-");
  const skeleton = (r: ConstructionRow) => {
    const p = r.partner;
    return [
      r.shape,
      r.status === "allowed" || r.status === "unruled" ? "accept" : "reserve",
      p ? `partner(${p.side},${p.need},${p.adjacent ? "adj" : "far"},${p.scope ?? "-"},host:${(r.slots ?? []).map(slotKeys).join("|")},partner:${slotKeys(p.slot)}${p.except ? ",except" : ""}${p.skip ? ",skip" : ""}${p.agree ? ",agree=" + p.agree : ""}${p.amount ? ",amount" : ""})` : "",
      r.count ? `count(${r.count.scope},${r.count.key ?? "-"},max=${r.count.max ?? "-"},min=${r.count.min ?? "-"},slot:${slotKeys(r.count.slot)}${r.count.when ? ",when" : ""})` : "",
      r.at ? `at(${r.at.join(",")})` : "",
      r.bind ? `bind(${r.bind.kind}/${r.bind.state ?? "-"})` : "",
      r.dependsOn ? `dependsOn(${r.dependsOn})` : "",
    ].filter(Boolean).join(" ");
  };
  const groups = new Map<string, { fam: string; id: string }[]>();
  for (const { fam, row } of allRows) {
    if (row.eachMember) continue;
    if (!row.partner && !row.count && !row.at && !row.bind && !row.dependsOn) continue;
    const k = skeleton(row);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push({ fam, id: row.id });
  }
  out.push("\nDUPLICATE SKELETONS (>=2 families)");
  for (const [k, list] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
    const fs = new Set(list.map((x) => x.fam));
    if (fs.size < 2 && list.length < 4) continue;
    out.push(`${list.length} rows / ${fs.size} fams :: ${k}\n    fams: ${[...fs].join(",")}\n    ids: ${list.slice(0, 8).map((x) => x.id).join(", ")}`);
  }
  // partner slot exact duplicates: same partner slot content (the rule's 'what must/may not follow') in different families
  const pslot = new Map<string, { fam: string; id: string }[]>();
  for (const { fam, row } of allRows) {
    if (!row.partner) continue;
    const k = `${row.partner.side}/${row.partner.need}/${row.partner.adjacent} ${slotSig(row.partner.slot)}`;
    if (!pslot.has(k)) pslot.set(k, []);
    pslot.get(k)!.push({ fam, id: row.id });
  }
  out.push("\nSAME PARTNER SLOT (>=2 rows)");
  for (const [k, list] of [...pslot].sort((a, b) => b[1].length - a[1].length)) if (list.length >= 2) out.push(`${list.length} / ${new Set(list.map((x) => x.fam)).size} fams :: ${k}\n    ${list.slice(0, 8).map((x) => `${x.fam}:${x.id}`).join(", ")}`);
  // same host slot content across rows (the same word class ruled in many families)
  const hslot = new Map<string, { fam: string; id: string; shape: string }[]>();
  for (const { fam, row } of allRows) {
    if (row.eachMember) continue;
    const s = row.slots?.[0];
    if (!s) continue;
    const k = slotSig(s);
    if (!hslot.has(k)) hslot.set(k, []);
    hslot.get(k)!.push({ fam, id: row.id, shape: row.shape });
  }
  out.push("\nSAME FIRST SLOT in >=3 families");
  for (const [k, list] of [...hslot].sort((a, b) => b[1].length - a[1].length)) {
    const fs = new Set(list.map((x) => x.fam));
    if (fs.size >= 3) out.push(`${list.length} rows / ${fs.size} fams :: ${k}\n    ${list.slice(0, 8).map((x) => `${x.fam}:${x.id}(${x.shape})`).join(", ")}`);
  }
  // rejection ids shared by several rows
  const rej = new Map<string, { fam: string; id: string }[]>();
  for (const { fam, row } of allRows) if (row.rejection) { if (!rej.has(row.rejection)) rej.set(row.rejection, []); rej.get(row.rejection)!.push({ fam, id: row.id }); }
  out.push("\nREJECTION IDS on >=3 rows");
  for (const [k, list] of [...rej].sort((a, b) => b[1].length - a[1].length)) if (list.length >= 3) out.push(`${k}: ${list.length} rows, ${new Set(list.map((x) => x.fam)).size} fams (${list.slice(0, 5).map((x) => x.id).join(", ")})`);
  out.push(`\nTOTAL rows ${allRows.length}; pages known ${pages.size}; pages judged by any family ${new Set([...famPages.values()].flatMap((s) => [...s])).size}`);
  const judged = new Set([...famPages.values()].flatMap((s) => [...s]));
  out.push("unjudged pages: " + [...pages.keys()].filter((p) => !judged.has(p)).join(", "));
  out.push("\nEXTRA per family: pureAllowed withReads summaries witnesses");
  for (const [fam, r] of [...fams].sort()) out.push(`${fam}\t${r["pureAllowed"] ?? 0}\t${r["withReads"] ?? 0}\t${r["summaries"] ?? 0}\t${r["witnesses"] ?? 0}`);
  // id-word clusters: camelCase words in non-member row ids, spread across families
  const STOP = new Set(["sentence", "reserved", "reading", "word", "token", "scope", "resolve", "number", "numeric", "the", "a", "of", "b", "g", "h", "w", "x", "z", "d", "v", "y", "th"]);
  const stems = new Map<string, Map<string, string[]>>();
  for (const { fam, row } of allRows) {
    for (const w of new Set(row.id.split(/[.]/).flatMap((p) => p.split(/(?=[A-Z])/)).map((w) => w.toLowerCase().replace(/s$/, "")))) {
      if (w.length < 3 || STOP.has(w)) continue;
      if (!stems.has(w)) stems.set(w, new Map());
      const m = stems.get(w)!;
      if (!m.has(fam)) m.set(fam, []);
      m.get(fam)!.push(row.id);
    }
  }
  out.push("\nID WORDS in >=3 families");
  for (const [w, m] of [...stems].filter(([, m]) => m.size >= 3).sort((a, b) => b[1].size - a[1].size)) {
    const n = [...m.values()].reduce((a, l) => a + l.length, 0);
    out.push(`${w}: ${m.size} fams, ${n} rows :: ${[...m].map(([f, l]) => `${f}(${l.slice(0, 2).join(",")})`).join(" ")}`);
  }
  // twins: X and reserved.X
  const ids = new Set(allRows.map((r) => r.row.id));
  const twins = [...ids].filter((id) => id.includes("reserved.") && ids.has(id.replace("reserved.", "")));
  out.push(`\nTWINS X / reserved.X: ${twins.length} :: ${twins.join(", ")}`);
  // rows reading a signed amount (offset sign)
  const signRows = allRows.filter(({ row }) => JSON.stringify(row).includes('"sign":["'));
  out.push(`\nSIGN rows: ${signRows.length} / ${new Set(signRows.map((r) => r.fam)).size} fams :: ${signRows.map((r) => `${r.fam}:${r.row.id}`).join(", ")}`);
  return out.join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) console.log(auditReport());
