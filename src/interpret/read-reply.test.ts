/** Reader tests for short replies and replies of `/w/` words alone (fill-ask-jobs.md#short-replies), split from read.test.ts. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parse } from "../parse/index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { verblessClaim } from "../parse/verbless.js";
import { memberJob, memberText } from "../forms/set-jobs.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import type { Ending } from "../parse/types.js";
import { coverage } from "./coverage.js";
import { buildLog } from "./log.js";
import { readParse } from "./read.js";
import { replyPredicates, type ReplyPredicate } from "./read-reply.js";
import { carriedOf } from "./reply-record.js";
import type { Detail, Reading, Term } from "./types.js";
import { CLAIM_ROLES } from "./claim-roles.js";

const tables = loadDefaultTables();
/** The words of the expected texts that are spelled like English, by their ending, so that a trade of the endings moves them too. */
const [hal, gal, gul, vul, al, el] = ["ha", "ga", "gu", "vu", "a", "e"].map((stem) => onEnding(stem, ENDING.concrete));

describe("reader: a reply of /w/ words alone", () => {
  /** The reply's reading (the second sentence), with its parse covered: every word placed once. */
  function reply(text: string): Reading {
    const result = parse(text, tables);
    const readings = readParse(result, { tables });
    const cover = coverage(result, readings);
    assert.deepEqual([cover.missing, cover.doubled], [[], []]);
    return readings.at(-1)!;
  }

  /** Each detail of a reading's claim, through terms and details, as `kind word {sub-details} (frames)`. */
  function details(reading: Reading): string[] {
    const show = (d: Detail): string =>
      [`${d.kind} ${d.words[0]?.raw}`, ...(d.details ?? []).map((s) => `{${show(s)}}`), ...(d.frames ?? []).map((f) => `(${f.words[0]?.raw})`)].join(" ");
    const { claim } = reading;
    const terms = [claim.verb, ...Object.values(claim.roles), ...claim.predicate];
    return [...terms.flatMap((t) => (t && "details" in t ? (t.details ?? []) : [])), ...claim.details].map(show);
  }

  it("fill-ask-jobs.md#short-replies: `wal.` fills a `war` blank where it stood, on the adjective it grades", () => {
    const reading = reply("yel war guzemel zazozon. wal.");
    assert.deepEqual(reading.frames, []);
    assert.deepEqual(details(reading), ["adjective guzemel (wal)"]);
    assert.equal(reading.links.find((l) => l.kind === "answer")?.to, "t:0.0");
  });

  it("fill-ask-jobs.md#short-replies: `welazem.` after a verbless claim grades its predicate adjective", () => {
    const reading = reply("yel zodozel gelazem. welazem.");
    assert.deepEqual(details(reading), ["adjective gelazem {degree welazem}"]);
  });

  it("fill-ask-jobs.md#short-replies: `welazem.` grades the one gradable word of the clause before", () => {
    const reading = reply("zazozon vowurol hadurom. welazem.");
    assert.deepEqual(details(reading), ["adverb hadurom {degree welazem}"]);
  });

  it("fill-ask-jobs.md#short-replies: after a reply, `welazem.` grades the one gradable word of the clause it rebuilt", () => {
    const reading = reply("zazozon vowurol hadurom. zodozel. welazem.");
    assert.deepEqual(details(reading), ["adverb hadurom {degree welazem}"]);
  });

  it("fill-ask-jobs.md#short-replies: after a clause join, `welazem.` grades the one gradable word in whichever member holds it", () => {
    const first = reply("zazozon vowurol hadurom xam zalazun veruvol. welazem.");
    assert.equal(first.claim.verb?.kind === "thing" ? first.claim.verb.head.raw : undefined, "vowurol");
    assert.deepEqual(details(first), ["adverb hadurom {degree welazem}"]);
    const second = reply("zazozon vowurol xam zalazun veruvol hadurom. welazem.");
    assert.equal(second.claim.verb?.kind === "thing" ? second.claim.verb.head.raw : undefined, "veruvol");
    assert.deepEqual(details(second), ["adverb hadurom {degree welazem}"]);
  });

  it("fill-ask-jobs.md#short-replies: `welazem.` after a clause join with a gradable word in two members has no host", () => {
    assert.throws(() => parse("zazozon vowurol hadurom xam zalazun veruvol hadurom. welazem.", tables), /hadurom, hadurom before/);
  });

  it("fill-ask-jobs.md#short-replies: a reply's `/ɡ/` replaces the claim's predicate, which a later `welazem.` grades", () => {
    const reading = reply("zodozel gelazem. guzemel. welazem.");
    assert.deepEqual(details(reading), ["adjective guzemel {degree welazem}"]);
  });

  it("very-and-slightly.md: a degree reply replaces the degree word its host has", () => {
    const reading = reply("zodozer welazem gelazem. wamezem.");
    assert.deepEqual(details(reading), ["adjective gelazem {degree wamezem}"]);
  });

  it("fill-ask-jobs.md#short-replies: the earlier sentence's detail stays as it was said", () => {
    const readings = readParse(parse("zazozon vowurol hadurom. welazem.", tables), { tables });
    assert.deepEqual(details(readings[0]!), ["adverb hadurom"]);
  });

  /** Each frame of a reading, as `key word {details}`. */
  function frames(reading: Reading): string[] {
    return reading.frames.map((f) => [`${f.key} ${f.words[0]?.raw}`, ...(f.details ?? []).map((d) => `{${d.kind} ${d.words[0]?.raw}}`)].join(" "));
  }

  it("fill-ask-jobs.md#short-replies: the `/th/` word a lone `welazem.` grades comes into the reply, graded", () => {
    const readings = readParse(parse("zazozon vowurol thebam. welazem.", tables), { tables });
    assert.deepEqual(frames(readings[1]!), ["overlay:evidential:stance thebam {degree welazem}"]);
    assert.deepEqual(details(readings[1]!), []);
    assert.deepEqual(frames(readings[0]!), ["overlay:evidential:stance thebam"]);
  });

  it("fill-ask-jobs.md#short-replies: a lone `welazem.` grades a MAY word, the one gradable word of a clause with no claim", () => {
    const reading = reply("zazozon vowurol thomam. welazem.");
    assert.deepEqual(frames(reading), ["overlay:may:stance thomam {degree welazem}"]);
  });

  it("fill-ask-jobs.md#short-replies: after a reply, the graded `/th/` word comes from the sentence that said it", () => {
    const reading = reply("zazozon vowurol thebam. zodozel. welazem.");
    assert.deepEqual(frames(reading), ["slot:newMember zodozel", "overlay:evidential:stance thebam {degree welazem}"]);
  });

  it("fill-ask-jobs.md#short-replies: after a verbless claim, `welazem.` grades the predicate, and the MAY word does not carry", () => {
    const reading = reply("yel zodozel gelazem thomam. welazem.");
    assert.deepEqual(frames(reading), ["slot:newMember zodozel"]);
    assert.deepEqual(details(reading), ["adjective gelazem {degree welazem}"]);
  });
});

describe("reader: a short reply rebuilds the clause of the sentence before", () => {
  /** The verb, roles, predicate, details and frames of a reading, as their words. */
  function shape(reading: Reading): string {
    const word = (term: Term | undefined): string => (!term ? "-" : term.kind === "thing" ? term.head.raw : "word" in term ? term.word.raw : term.kind);
    const { claim } = reading;
    const roles = CLAIM_ROLES.filter((r) => claim.roles[r]).map((r) => `${memberText("form.roleLetter", r)}:${word(claim.roles[r])}`);
    const pred = claim.predicate.map((t) => `g:${word(t)}`);
    const details = claim.details.map((d) => `h:${d.words[0]?.raw}`);
    const frames = reading.frames.map((f) => `[${f.words[0]?.raw}]`);
    return [...frames, `v:${word(claim.verb)}`, ...roles, ...pred, ...details].join(" ");
  }
  /** The last sentence's reading of a text, with its parse covered. */
  function last(text: string): Reading {
    const result = parse(text, tables);
    const readings = readParse(result, { tables });
    const cover = coverage(result, readings);
    assert.deepEqual([cover.missing, cover.doubled], [[], []]);
    return readings.at(-1)!;
  }

  const cases: [string, string, string][] = [
    ["a filler goes where the blank is", "yel har zahelan vowurol. hanurul.", "v:vowurol z:zahelan h:hanurul"],
    ["a restrictor fills a restrictor blank", "yel har zahelan vowurol. hal.", `[${hal}] v:vowurol z:zahelan`],
    ["after a yes/no question, the reply states", "yel zahelan vowurol. har.", "[har] v:vowurol z:zahelan"],
    ["a stance word covers the clause; the act word does not carry", "yel zodozel gelazem. thomam.", "[thomam] [zodozel] v:- z:zodozel g:gelazem"],
    ["an /h/ word is added", "zazozon vowurol. hadurom.", "v:vowurol z:zazozon h:hadurom"],
    ["a polar word has no clause and is skipped", "yel zahelan vowurol. yuol. hur.", "[hur] v:vowurol z:zahelan"],
    ["a restrictor replaces the restrictor", "zahelan vowurol hal. har.", "[har] v:vowurol z:zahelan"],
    ["a chain builds on the clause the reply before rebuilt", "zazozon vowurol. hadurom. hanurul.", "v:vowurol z:zazozon h:hanurul h:hadurom"],
    ["a noun in a filled role replaces it, with its binder", "zazozon dodozel vayebel. dogozel.", "[dogozel] v:vayebel z:zazozon d:dogozel"],
    ["a noun in an empty role is added", "zazozon varuyol. balazun.", "v:varuyol z:zazozon b:balazun"],
    ["a /ɡ/ predicate replaces the predicate", "zodozer gelazem. gamezem.", "v:- z:zodozer g:gamezem"],
    ["the reply's own act word applies", "zahelan vowurol. yel hanurul.", "[yel] v:vowurol z:zahelan h:hanurul"],
    ["a lone verb fills a var blank", "yel var zazozon. vowurol.", "v:vowurol z:zazozon"],
    ["a command reply reuses the command before", "yol zazozon vowurol. yol hadurom.", "[yol] v:vowurol z:zazozon h:hadurom"],
    ["a command after a statement is an unsaid act", "zazozon vowurol. yol hadurom.", "[yol] v:- h:hadurom"],
    ["a lone clause join is kept", "zazozon vowurol. xal.", "v:-"],
    ["a lone topic word is kept", "zazozon vowurol. xanar.", "v:-"],
    ["a lone sake word is kept", "zazozon vowurol. thomam thobathumum.", "[thomam] [thobathumum] v:-"],
    ["a subject and an intention adverb with nothing before is a bare *can't*", "zazozon hodaxol.", "[hodaxol] v:- z:zazozon"],
    ["a hook's blank goes with its hook (fill-ask-jobs.md#where)", "yel el blar zazozon vowurol. el blohahal.", `[blohahal] v:vowurol z:zazozon h:${el}`],
    ["a blank a describing word hosts goes with that word (fill-ask-jobs.md#how)", "yel hewem blar zazozon vowurol. hewem blalazun.", "v:vowurol z:zazozon h:hewem"],
  ];
  it("fill-ask-jobs.md#short-replies: each short reply rebuilds the clause before", () => {
    assert.deepEqual(
      cases.map(([name, text]) => [name, shape(last(text))]),
      cases.map(([name, , want]) => [name, want]),
    );
  });

  it("fill-ask-jobs.md#short-replies: a reply of `om` + `bl-` alone takes the place of the one `om` + `bl-` before it", () => {
    /** The users a reading names, each as its noun, hook and user, with the binder frames beside them. */
    const users = (reading: Reading): string[] => {
      const out: string[] = reading.frames.map((f) => `[${f.words[0]?.raw}]`);
      for (const term of Object.values(reading.claim.roles)) {
        const details = term.kind === "thing" ? term.details : term.kind === "list" && term.join ? (term.sharedDetails ?? []) : [];
        const said = term.kind === "thing" ? term.head : term.kind === "list" ? term.join : undefined;
        for (const d of details) if (said && d.kind === "relation") out.push(`${said.raw} ${d.key} ${d.words[0]?.raw} ${d.hosted && "word" in d.hosted ? d.hosted.word.raw : d.hosted?.kind === "thing" ? d.hosted.head.raw : "-"}`);
      }
      return [...out, ...reading.claim.details.map((d) => `claim ${d.key}`)];
    };
    const rows: [string, string, string[]][] = [
      ["it fills the blank of *whose?*", "yel zodozel om blar vowurol. om blazozon.", ["[zodozel]", "zodozel hookJob:genitive om blazozon"]],
      ["it corrects the user", "zodozel om blalazun veruvol. om blazozon.", ["[zodozel]", "zodozel hookJob:genitive om blazozon"]],
      ["the user it replaces takes its binder with it", "zodozel om blogozel veruvol. om blohahal.", ["[zodozel]", "[blohahal]", "zodozel hookJob:genitive om blohahal"]],
      ["a second reply replaces the first", "yel zodozel om blar vowurol. om blazozon. om blalazun.", ["[zodozel]", "zodozel hookJob:genitive om blalazun"]],
      ["it answers for each item of a list after a scale", "yel zodozel zogozel zol hagamum om blar vowurol. om blazozon.", ["zol hookJob:genitive om blazozon"]],
      ["it answers for a noun that joined verbs share", "yel zazozon vowurol vayebel val dodozel om blar. om blahelan.", ["[dodozel]", "dodozel hookJob:genitive om blahelan"]],
      ["a noun put in a list's place takes the list's user", "zodozel zogozel zal om blazozon veruvol. zebezel.", ["[zebezel]", "zebezel hookJob:genitive om blazozon"]],
      ["a later reply keeps the user", "yel zodozel om blar vowurol. om blazozon. hadurom.", ["[zodozel]", "zodozel hookJob:genitive om blazozon", "claim unit:adverb"]],
    ];
    assert.deepEqual(
      rows.map(([name, text]) => [name, users(last(text))]),
      rows.map(([name, , want]) => [name, want]),
    );
    // The noun's binder frame hosts the term the role holds, so a later reply that replaces the noun drops both.
    const reading = last("zodozel om blalazun veruvol. om blazozon.");
    assert.equal(reading.frames[0]!.hosted, reading.claim.roles.subject);
    // The sentence before stays as it was said.
    const [first] = readParse(parse("zodozel om blalazun veruvol. om blazozon.", tables), { tables });
    assert.deepEqual(users(first!), ["[zodozel]", "zodozel hookJob:genitive om blalazun"]);
  });

  const citations: [string, string, string][] = [
    ["a citation after `zar` fills it and carries the verb", "yel zar vowurol. azozon.", "v:vowurol z:azozon"],
    ["a citation after `zar` with a statement word", "yel zar vowurol. yal azozon.", "[yal] v:vowurol z:azozon"],
    ["a citation after `dar` fills `d`, not `z`", "yel zazozon dar vayebel. ogozel.", "[ogozel] v:vayebel z:zazozon d:ogozel"],
    ["a citation after a range blank fills the ends' role (ranges.md#ranges)", "yel zazozon aor zahelan varuyol. yal alazun.", "[yal] v:varuyol z:alazun"],
    ["a citation after `bar` fills `b`", "yel bar zazozon vezuyol. alazun.", "v:vezuyol z:zazozon b:alazun"],
    ["a citation after an adjective blank fills nothing and stays a greeting", "yel gar zodozel. azozon.", "[azozon] v:- z:azozon"],
    ["a citation after a hooked `bl-` blank fills nothing (fill-ask-jobs.md#where)", "yel zodozel om blar vowurol. alazun.", "[alazun] v:- z:alazun"],
    ["a join `-r` in the reply fills the blank as *someone*", "yel zar vowurol. zar.", "[zar] v:vowurol z:list"],
  ];
  it("questions.md#fill-ask: a citation reply fills the blank it answers", () => {
    assert.deepEqual(
      citations.map(([name, text]) => [name, shape(last(text))]),
      citations.map(([name, , want]) => [name, want]),
    );
  });

  it("fill-ask-jobs.md#short-replies: a person pointer keeps the people of the sentence that said it", () => {
    const readings = readParse(parse("zuwen vowurol. hal.", tables), { tables });
    const z = readings[1]!.claim.roles.subject;
    assert.deepEqual([z?.kind, z && readings[1]!.people?.get(z)], ["speaker", readings[0]!.id]);
  });

  it("speech-moves.md#vocative: a *you* a reply carries is whoever it was in the sentence that said it", () => {
    const you = (...turns: [string, string][]) => buildLog(turns.map(([speaker, text], at) => ({ speaker, at, text })), tables).readings.at(-1)!.links.filter((l) => l.kind === "listener").map((l) => l.speakers ?? l.frame?.words[0]?.raw ?? "no one");
    assert.deepEqual(you(["azozon", "yel zawan vowurol."], ["alazun", "vul."]), ["no one"]);
    assert.deepEqual(you(["azozon", "yahelan yel zawan vowurol."], ["alazun", "vul."]), ["yahelan"]);
    assert.deepEqual(you(["alazun", "vozuyel."], ["azozon", "yel zawan vowurol."], ["alazun", "vul."]), [["alazun"]]);
  });

  it("fill-ask-jobs.md#short-replies: a filler stands where its blank stood, with its hook and inside a clause join", () => {
    // A hook's blank goes with its hook: the reply holds one place, its own.
    const place = last("yel el blar zahelan vowurol. el blagayul.");
    assert.deepEqual(place.claim.details.map((d) => [d.key, d.hosted?.kind]), [["hookJob:extraNoun", "thing"]]);
    // A blank in a clause-join member: the join stays, the filler is in that member, and no member holds the question's act.
    const members = (text: string): Reading[] => {
      const clauses = last(text).claim.clauses;
      return clauses?.kind === "list" ? clauses.members.flatMap((m) => (m.kind === "clause" ? [m.reading] : [])) : [];
    };
    for (const text of ["yel zar vowurol xal zogozel vehohel. zazozon.", "zodozel om blalazun vowurol xal zogozel vehohel. om blazozon."]) {
      assert.deepEqual([members(text).length, members(text).flatMap((m) => m.frames.filter((f) => f.key === "edge:force")).length], [2, 0], text);
    }
    const z = members("yel zar vowurol xal zogozel vehohel. zazozon.")[0]!.claim.roles.subject;
    assert.equal(z?.kind === "thing" ? z.head.raw : z?.kind, "zazozon");
  });

  it("fill-ask-jobs.md#short-replies: an added frame covers the carried ones, as a word said first in the clause does", () => {
    const reading = last("yel zodozel gelazem. thomam.");
    assert.deepEqual(
      reading.order.map((o) => [o.over.words[0]?.raw, o.under.words[0]?.raw, o.anchors[0]]),
      [["thomam", "zodozel", "clause.md#which-covers-which"]],
    );
  });

  it("fill-ask-jobs.md#short-replies: a reply's own ability word takes the place of the carried one", () => {
    const reading = readParse(parse("zazozon hodaxol. zazozon hodaxol.", tables), { tables })[1]!;
    assert.deepEqual(
      reading.frames.filter((f) => f.key === "overlay:ability:adverb").map((f) => f.words[0]?.raw),
      ["hodaxol"],
    );
    assert.deepEqual(reading.order, []);
    assert.deepEqual(reading.links.filter((l) => l.kind === "carriedFrame"), []);
  });

  it("fill-ask-jobs.md#short-replies: a verb denial carries, inside the reply's words", () => {
    const readings = readParse(parse("yel zahelan vowurol vul. har.", tables), { tables });
    const reading = readings[1]!;
    const verb = reading.claim.verb;
    assert.equal(verb?.kind === "list" ? verb.join?.raw : undefined, "vul");
    // `har` is the reply's one frame, so it covers the whole claim, the denied verb with it: *sometimes (she doesn't)*.
    assert.deepEqual(reading.frames.map((f) => f.words[0]?.raw), ["har"]);
  });

  it("fill-ask-jobs.md#short-replies: a lone `vul` rebuilds the sentence before and denies its verb", () => {
    /** The last reading's verb as `join(members)`, its subject, and its frames. */
    const denied = (text: string): string => {
      const reading = last(text);
      const verb = reading.claim.verb;
      const word = (term: Term | undefined): string => (term?.kind === "thing" ? term.head.raw : (term?.kind ?? "-"));
      const shown = verb?.kind === "list" ? `${verb.join?.raw}(${verb.members.map(word).join(",")})` : word(verb);
      return [shown, `z:${word(reading.claim.roles.subject)}`, ...reading.frames.map((f) => `[${f.words[0]?.raw}]`)].join(" ");
    };
    assert.equal(denied("zazozon vowurol. vul."), "vul(vowurol) z:zazozon");
    // After a question it answers it, a statement: the act word does not carry.
    assert.equal(denied("yel zazozon vowurol. vul."), "vul(vowurol) z:zazozon");
    // A statement act word leaves it a reply, written on its turn or on the turn's first sentence
    // (word-reach.md#past-the-period: "A reply that opens with any statement word still fills the blank").
    assert.equal(denied("zazozon vowurol. yal vul."), "vul(vowurol) z:zazozon [yal]");
    assert.equal(denied("yal zazozon vowurol. vul."), "vul(vowurol) z:zazozon [yal]");
    // The reply's `vul` replaces the carried one: agreement, never a double denial.
    assert.equal(denied("zazozon vowurol vul. vul."), "vul(vowurol) z:zazozon");
    const twice = readParse(parse("zazozon vowurol vul. vul.", tables), { tables });
    const [said, reply] = [twice[0]!.claim.verb, twice[1]!.claim.verb];
    assert.ok(said?.kind === "list" && reply?.kind === "list" && reply.join !== said.join && reply.members.length === 1 && said.members.length === 1);
    assert.deepEqual(reply.frames?.map((f) => f.words.map((w) => w.raw)), [["vul"]]);
  });

  it("fill-ask-jobs.md#short-replies: a lone `vul` after a verbless claim denies its predicate, a joined one whole", () => {
    /** The last reading's predicate as `join(members)`, by its parts, and its subject. */
    const denied = (text: string): string => {
      const reading = last(text);
      const word = (term: Term | undefined): string => (term?.kind === "thing" ? term.head.raw : (term?.kind ?? "-"));
      const shown = (term: Term | undefined): string => {
        if (term?.kind !== "list") return word(term);
        let tree = "";
        for (const part of term.parts) tree = `${part.join?.raw}(${[...(tree ? [tree] : []), ...part.members.map(word)].join(",")})`;
        return tree;
      };
      return [reading.claim.predicate.map(shown).join(" "), `z:${word(reading.claim.roles.subject)}`, `verb:${word(reading.claim.verb)}`].join(" ");
    };
    assert.equal(denied("zazozon gelazem. vul."), "vul(gelazem) z:zazozon verb:-");
    // A carried `gul` is the one the reply's `vul` replaces (agreement).
    assert.equal(denied("zazozon gelazem gul. vul."), "vul(gelazem) z:zazozon verb:-");
    assert.equal(denied("zazozon gelazem gamahum gal. vul."), `${vul}(${gal}(gelazem,gamahum)) z:zazozon verb:-`);
    // A joined verb is denied whole, as `val vul` writes it.
    const verb = last("zahelan vowurol veruvol val. vul.").claim.verb;
    assert.ok(verb?.kind === "list" && verb.parts.length === 2 && verb.parts[1]!.join?.raw === "vul" && verb.parts[1]!.members.length === 0);
  });

  it("fill-ask-jobs.md#short-replies: a claim with no verb has one predicate, which a lone `vul` denies as the one-sentence denial does", () => {
    const word = (term: Term | undefined): string => (term?.kind === "thing" ? term.head.raw : (term?.kind ?? "-"));
    /** A term as `series+ending(members)` by its parts, so `vul`, `gul` and `blul` all show as `ul`. */
    const shown = (term: Term): string => {
      if (term.kind !== "list") return word(term);
      let tree = "";
      for (const part of term.parts) tree = `${memberText("parser.JOIN_SERIES", memberJob("parser.JOIN_SERIES", part.values!["series"]!))}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", part.values!["ending"] as Ending)}(${[...(tree ? [tree] : []), ...part.members.map(word)].join(",")})`;
      return tree;
    };
    /** A reading's predicates and place landmarks, and the `/ɡ/` words its subject list's members share. */
    const said = (reading: Reading): string => {
      const { claim } = reading;
      const z = claim.roles.subject;
      const shared = z?.kind === "list" ? (z.sharedDetails ?? []).map((d) => `shared:${d.words[0]?.raw}`) : [];
      const places = claim.details.flatMap((d) => (d.kind === "place" && d.hosted ? [`${d.words[0]?.raw}:${shown(d.hosted)}`] : []));
      return [...claim.predicate.map((t) => `g:${shown(t)}`), ...places, ...shared].join(" ");
    };
    const cases: [string, string, ReplyPredicate["kind"], string][] = [
      ["a /ɡ/ word", "zazozon gelazem.", "predicate", "g:ul(gelazem)"],
      ["a /ɡ/ list", "zazozon gelazem gamahum gal.", "predicate", `g:ul(${al}(gelazem,gamahum))`],
      ["an IDENTITY pair", "zalazun gorel blazozon.", "predicate", "g:ul(gorel)"],
      ["an IDENTITY pair, a place on its bl- word", "zalazun gorel blazozon el blohahal.", "predicate", "g:ul(gorel)"],
      ["a shared /ɡ/, moved off the members", "zoledel zagedal zal gerulol.", "shared", "g:ul(gerulol)"],
      ["a shared /ɡ/ before a place: the place", "zoledel zagedal zal gerulol el blohahal.", "place", `${el}:ul(blohahal) shared:gerulol`],
      ["a /ɡ/ word before the subject, whose place stays", "gegobom zazozon el blohahal.", "predicate", `g:ul(gegobom) ${el}:blohahal`],
      ["a place claim, blul on its landmark", "zazozon el blohahal.", "place", `${el}:ul(blohahal)`],
      ["a place claim with a nested landmark", "zazozon el blohahal al blezahol.", "place", `${el}:ul(blohahal)`],
      ["a landmark list, denied whole", "zazozon el blohahal blezahol bal.", "place", `${el}:ul(${al}(${["blohahal", "blezahol"].join(",")}))`],
    ];
    // The parser's kind of claim (`verblessClaim`) names the predicate the reader finds: a place, or a `/ɡ/` word.
    assert.deepEqual(
      cases.map(([name, claim]) => {
        const result = parse(`${claim} vul.`, tables);
        const readings = readParse(result, { tables });
        const parsed = verblessClaim(result.utterances[0]!.bodies[0]!.clause, result.resolve?.shared ?? []);
        return [name, parsed, replyPredicates(readings[0]!.claim).map((p) => p.kind), said(last(`${claim} vul.`))];
      }),
      cases.map(([name, , kind, want]) => [name, kind === "place" ? "place" : "g", [kind], want]),
    );
    // The reply reads as the one-sentence denial: `blul` on the landmark, after a landmark list's join too.
    assert.equal(said(last("zazozon el blohahal. vul.")), said(last("zazozon el blohahal blul.")));
    assert.equal(said(last("zazozon el blohahal blezahol bal. vul.")), said(last("zazozon el blohahal blezahol blal blul.")));
    assert.equal(said(last("zazozon gelazem gamahum gal. vul.")), said(last("zazozon gelazem gamahum gal gul.")));
    assert.equal(said(last("gegobom zazozon el blohahal. vul.")), said(last("gegobom gul zazozon el blohahal.")));
    // A hook right after a `/b/` noun says where that noun is, so the words are a short reply, whose verb `vul` then denies.
    assert.throws(() => parse("zazozon bozerom el blohahal. vul.", tables), /a short reply needs a sentence before it/);
    assert.equal(shape(last("zalazun vowurol. zazozon bozerom el blohahal. vul.")), shape(last("zazozon bozerom el blohahal vowurol vul.")));
    // A denial already on the landmark is the one the reply's replaces (agreement).
    assert.equal(said(last("zazozon el blohahal blul. vul.")), `${el}:ul(blohahal)`);
  });

  it("fill-ask-jobs.md#short-replies: a reply never reaches past a quote", () => {
    // Inside a quote, a short reply at its start has no sentence before it: the quote's words stay unread, and the reply
    // takes nothing from the sentence before the quote.
    const inside = readParse(parse("zazozon vowurol. zalazun d[hal.] varuyol.", tables), { tables });
    const quote = inside[1]!.claim.roles.object;
    assert.deepEqual([quote?.kind, quote?.kind === "quote" && quote.readings, inside[1]!.unread.map((u) => u.reason)], ["quote", [], ["quoteParse"]]);
    // After a sentence that holds a quote, a reply adds to that sentence, not to the quoted words.
    assert.equal(shape(last("zalazun d[zazozon vozuyel] varuyol. hal.")), `[${hal}] [d[zazozon vozuyel]] v:varuyol z:zalazun d:d[zazozon vozuyel]`);
  });

  it("fill-ask-jobs.md#short-replies: a lone `vul` with no sentence before keeps its reading", () => {
    const { verb, roles } = last("vul.").claim;
    assert.deepEqual([verb?.kind === "list" && verb.join?.raw, verb?.kind === "list" && verb.members, roles], ["vul", [], {}]);
  });

  /** Each unit of a text's last reply, as the record has it: its words, how they went in, and what they went into. */
  const units = (text: string): string[] =>
    carriedOf(last(text))!.said.units.map(({ words, how, into }) => [words, into].map((side) => side.map((word) => word.raw).join(" ")).join(` ${how} `));

  it("fill-ask-jobs.md#short-replies: the record names where each unit of a reply went", () => {
    const records: [string, string[]][] = [
      // Filled: a blank's answer, an asked `/w/` restrictor, two blanks at once, a citation.
      ["yel bar zahelan vowurol. bazozon.", ["bazozon filled bar"]],
      ["yel war guzemel zazozon. wal.", ["wal filled war"]],
      ["yel zar dar vayebel. zazozon dodozel.", ["zazozon filled zar", "dodozel filled dar"]],
      ["yel dar zahelan vayebel. azozon.", ["azozon filled dar"]],
      // Replaced: a predicate, an `om` + `bl-` pair, a degree word.
      ["zodozer gelazem. gamezem.", ["gamezem replaced gelazem"]],
      ["zodozel om blalazun veruvol. om blazozon.", ["om blazozon replaced om blalazun"]],
      ["zodozer welazem gelazem. wamezem.", ["wamezem replaced welazem"]],
      // Added: first in the clause, on a carried word, on the verb.
      ["zazozon vowurol. hadurom.", ["hadurom added "]],
      ["zodozel guzemel vowurol. welazem.", ["welazem added guzemel"]],
      ["zazozon vowurol. vul.", ["vul added vowurol"]],
      // A lone `vul` the splice puts in: a predicate, a place's landmark, a denial already said.
      ["zodozer gelazem. vul.", ["vul added gelazem"]],
      ["zazozon el blohahal. vul.", ["vul added blohahal"]],
      ["zodozer gelazem gul. vul.", [`vul replaced ${gul}`]],
    ];
    assert.deepEqual(records.map(([text]) => [text, units(text)]), records);
  });

  it("fill-ask-jobs.md#short-replies: the record keeps the reply's reading as said, with nothing of the sentence before", () => {
    const said = (text: string): string => shape(carriedOf(last(text))!.said.reading);
    assert.equal(said("zazozon el blohahal. vul."), "v:list");
    assert.equal(said("zodozel guzemel vowurol. welazem."), "v:- h:welazem");
    assert.equal(said("yel zar vowurol xal zogozel vehohel. zazozon."), "v:- z:zazozon");
    assert.equal(carriedOf(last("zazozon vowurol. zalazun vowurol.")), undefined);
  });
});

describe("reader: a reply of /th/ words after its speaker's own *no* (fill-ask-jobs.md#short-replies)", () => {
  /** The last reading of a text: its frames, its claim's verb, predicate and place, and its order, each as text; a denial prints as `not(…)`. */
  const last = (text: string): { frames: string; claim: string; order: string; no: string } => {
    const result = parse(text, tables);
    const readings = readParse(result, { tables });
    const cover = coverage(result, readings);
    assert.deepEqual([cover.missing, cover.doubled], [[], []], text);
    const reading = readings.at(-1)!;
    const show = (term: Term | undefined): string => (term?.kind === "list" ? `${term.values["series"] === SERIES.not ? "not" : "list"}(${term.members.map(show).join(" ")})` : term?.kind === "thing" ? term.head.raw : (term?.kind ?? ""));
    const { claim } = reading;
    const name = (f: { words: { raw: string }[]; key: string }): string => f.words[0]?.raw ?? f.key;
    const no = carriedOf(reading)?.no;
    return {
      frames: reading.frames.map(name).join(" "),
      claim: [claim.verb, ...claim.predicate, ...claim.details.map((d) => d.hosted)].flatMap((t) => (t ? [show(t)] : [])).join(" "),
      order: reading.order.map((o) => `${name(o.over)} > ${name(o.under)}`).join(", "),
      no: !no ? "" : no.denial ? "denied" : "asserted",
    };
  };

  it("says the sentence before denied, on its verb or its one predicate, under the reply's words", () => {
    const cases: [text: string, frames: string, claim: string, order: string][] = [
      ["yel zazozon vowurol. yuol tholezem.", "tholezem", "not(vowurol)", "tholezem > joinSeries:not"],
      ["yel zazozon vowurol. yuol. tholezem.", "tholezem", "not(vowurol)", "tholezem > joinSeries:not"],
      ["yel zazozon vowurol. yuol thebam.", "thebam", "not(vowurol)", "thebam > joinSeries:not"],
      ["yel zazozon gelazem. yuol tholezem.", "tholezem", "not(gelazem)", "tholezem > joinSeries:not"],
      ["yel zazozon el blohahal. yuol tholezem.", "tholezem", "not(blohahal)", "tholezem > joinSeries:not"],
      ["yel zazozon vowurol hal. yuol tholezem.", "tholezem hal", "not(vowurol)", "tholezem > hal, tholezem > joinSeries:not, joinSeries:not > hal"],
    ];
    for (const [text, frames, claim, order] of cases) assert.deepEqual(last(text), { frames, claim, order, no: "denied" }, text);
  });

  it("takes a denial back, and a later reply builds on what it left", () => {
    assert.deepEqual(last("yel zazozon vowurol vul. yuol tholezem."), { frames: "tholezem", claim: "vowurol", order: "", no: "asserted" });
    assert.equal(last("yel zazozon vowurol. yuol tholezem. hadurom.").claim, "not(vowurol)");
    assert.equal(last("yel zazozon vowurol. yuol tholezem. vul.").claim, "not(vowurol)");
  });

  it("leaves *not yet*, any reply with another word, one after a *yes*, and one after a blank as they are said", () => {
    for (const text of ["yel zazozon vowurol. yuol thelom.", "yel zazozon vowurol. yuol tholezem hanurul.", "yel zazozon vowurol. yaol tholezem.", "yel zazozon vowurol. tholezem.", "yel zar vowurol. yuol tholezem.", "yel zazozon vowurol. yuol hanurul."]) {
      assert.deepEqual([last(text).claim.split(" ")[0], last(text).no], ["vowurol", ""], text);
    }
  });

  it("takes a bare *no* of the same speaker only", () => {
    const verb = (...turns: [string, string][]): string | undefined => buildLog(turns.map(([speaker, text], at) => ({ speaker, at, text })), tables).readings.at(-1)!.claim.verb?.kind;
    assert.equal(verb(["a", "yel zazozon vowurol."], ["b", "yuol."], ["b", "tholezem."]), "list");
    assert.equal(verb(["a", "yel zazozon vowurol."], ["b", "yuol."], ["a", "tholezem."]), "thing");
  });

  it("no part of the denial counts as said by the sentence before", () => {
    const reading = readParse(parse("yel zazozon vowurol. yuol tholezem.", tables), { tables }).at(-1)!;
    const { verb } = reading.claim;
    assert.ok(verb?.kind === "list" && !carriedOf(reading)!.parts.has(verb) && carriedOf(reading)!.parts.has(verb.members[0]!));
  });
});
