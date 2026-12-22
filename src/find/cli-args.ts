/**
 * The `find` CLI's arguments (docs/meta/code-layout.md#script-arguments): every key, flag and example its help
 * shows. scripts/lib/run-bundled.mjs loads this file from the sources for `--help`, so it imports only the helper
 * and the term keys.
 */
import { defineCli } from "../define-cli.mjs";
import { TERM_KEYS } from "./term-keys.ts";

/** A word `--seq` takes: a term (it holds `=`) or `...`, a gap. */
const isSeqWord = (word: string) => word === "..." || (word.includes("=") && !word.startsWith("--"));

export const cli = defineCli({
  summary: `Searches docs examples by parse, not spelling; with --map and the edit flags, rewrites matched words.

Keys (TERM is key=regex[,key!=regex…]; each regex must match a whole value; key!=regex: no value matches):
  role         the word's PoS letter, "" outside a role: z, v, th
  ending       the word ending: l, n, rl
  root         content roots, the roots around mid-word x: azozo, alazu, owuro
  family       word family (an x word also its x family): content, joinMarker, hook
  overlay      sense form of the overlay or host overlay: ubol, ahum, ohem
  overlayKind  kind of that overlay in lexicon-overlays.csv: evidential, may, phasal
  frame        any frame the reader gives the word, in any reading (whole-clause, held in another frame, on one
               adjective, noun or list, a stance list's join), FAMILY and FAMILY/MEMBER: stance, stance/channel, binder
  reach        where the reader put each of those frames: clause (a reading's own, whole-clause), nested (held in
               another frame), list (a list term, a stance list's join), adjective (one adjective), noun (one term),
               word (one other describing word); with frame= in one term, both hold of one frame
  unit         kind of the clause unit the word sits in: np, vp, hook
  job          job of the in-clause hook unit the word sits in, "" outside one: extraNoun, genitive, clause, span
  raw          the spelling as parsed: zazozon, blarl, yel
  series       join-series vowels of a join word: a, ua, uo
  form         hook form, of a hook or the hook in a compound or join: el, ul, oel
  marker       number marker, writing glyph and speech twin both: +, ra, #
  xFamily      mid-word x family: sake, pointer, holder
  reading      how the word is read: ordinary, overlay, restrictor
  scope        reach vowel of an x word, stance vowel of a scope word, reach of a say word: u, o, uo
  answer       answer vowel of a say word: a, o, e
  stance       stance vowel of an x word: a, u, o
  pointer      pointer vowel of an x word: e, o, a
  locus        locus vowels of an x word: e, oe, ua

Several query flags must all match.

Construction IDs are dotted: a head, then parts. Word IDs come from the word alone: word.family.<family>,
word.reading.<reading>, word.ending.<ending>, word.xFamily.<xFamily>, and overlay.<sense form>.<pos>
(overlay.patternStrong.stance). Parse IDs name a rule or a slot: sentence.* (grammar rules), join.<series>,
restrictor.<job>, hook.<form>, number.*, role.*, pointer.*, scope.*, force.*, sake.*, tone.*, resolve.*
(bindings). List them all with --constructions.

Examples:
  node scripts/find.mjs --word role=v,ending=r
  node scripts/find.mjs --seq family=hook,raw=em 'role!=[zdb]' role=b
  node scripts/find.mjs --same-clause --seq 'frame=binder|occasion' ... overlayKind=evidential --count
  node scripts/find.mjs --construction '/^sentence\\.hUnitRule\\./'
  node scripts/find.mjs --values overlayKind
  node scripts/find.mjs --word frame=stance,reach=adjective
  node scripts/find.mjs --over stance/channel --under occasion
  node scripts/find.mjs --diff HEAD~1 --count
  node scripts/find.mjs --from HEAD --count
  node scripts/find.mjs --batch tmp/scratch/queries.tsv --count, where queries.tsv holds
    # label<TAB>flags
    joins\t--word family=joinMarker
    channel\t--same-clause --seq 'frame=binder|occasion' ... overlayKind=evidential
    roots\t--values root
  node scripts/find.mjs --word family=joinMarker,series=e|o --map series=e:o,o:e --write
  node scripts/find.mjs --from HEAD --seq role=z role=v --order 2,1`,
  flags: {
    word: { type: "string", value: "TERM", multiple: true, help: "some word matches TERM" },
    seq: {
      type: "string",
      value: "TERM",
      multiple: true,
      more: isSeqWord,
      check: (word) => isSeqWord(word) || "a term (key=regex) or ...",
      help: "neighboring words match the terms in order; ... matches zero or more words",
    },
    "same-clause": {
      type: "boolean",
      help: "every word of a --seq hit sits in one clause (the innermost Clause node: body clause,\nclause-join member, or dependent; words outside every clause never match)",
    },
    construction: { type: "string", value: "ID", multiple: true, help: "the parse uses construction ID: an exact ID, a prefix*, or a /regex/" },
    over: {
      type: "string",
      value: "F",
      multiple: true,
      help: "with --under G: some reading's frame order (the reader's order, nested readings included) puts\nF over G; F and G are FAMILY or FAMILY/MEMBER as --values frame lists them; highlights both\nwords; one side alone matches any partner; each pair is one more query",
    },
    under: { type: "string", value: "G", multiple: true, help: "the frame under F (see --over); --over F --under G side by side are one pair" },
    unordered: {
      type: "boolean",
      multiple: true,
      help: "some reading has a frame pair no rule orders yet (the reader's unordered, nested readings\nincluded)",
    },
    diff: {
      type: "string",
      value: "REV",
      help: "parse and read the current docs with the parser and reader at commit REV and with the current\nones, and list each example whose frame order differs: - pairs only at REV, + pairs only now;\nother query flags pick the examples (current parse); --count, --json, --all work; REV must be\na13f294c or later (the reader copies scope order)",
    },
    from: {
      type: "string",
      value: "REV",
      help: "match with the parser and reader at commit REV (as --diff loads them), plan --map and the edit\nflags on that parse, and reparse each rewritten span with the current parser; takes --map, the\nedit flags, --write, --tests and --check-ambiguity; with no edit flag, list each example that\nparses at REV and not now, with the current parser's reason (a query is optional and narrows it;\n--count, --json work; deliberately wrong examples are left out); not with --diff or --batch",
    },
    values: {
      type: "string",
      value: "KEY",
      choices: TERM_KEYS,
      help: "count each value KEY takes (by word) over the matching examples, or every example",
    },
    constructions: { type: "boolean", help: "count each construction ID (by example) over the matching examples, or every example" },
    map: { type: "string", value: "field=from:to,…", multiple: true, help: "rewrite those letters on matched words (dry run; a swap is one map)" },
    replace: {
      type: "string",
      value: "TEMPLATE",
      empty: true,
      help: "replace each matched word with TEMPLATE; {raw} {root} {pos} {stem} (after the PoS prefix) {ending} and each\n--map field ({series} {form} …) name the word's parts, after --map; other text is literal; a name the word\nlacks is a review, not a write; '' removes the word with one separator, as --delete does",
    },
    order: {
      type: "string",
      value: "PERM",
      help: "with one --seq: put the hit's terms in this order, 1-based (2,1 swaps two); words a ... gap\nmatched stay in place",
    },
    "insert-before": { type: "string", value: "N:TEXT", multiple: true, help: "write TEXT before the hit's term N (1-based; 1 for a --word query)" },
    "insert-after": { type: "string", value: "N:TEXT", multiple: true, help: "write TEXT after the hit's term N" },
    delete: {
      type: "string",
      value: "N",
      multiple: true,
      check: (value) => /^[1-9]\d*$/.test(value) || "a 1-based term number",
      help: "delete the hit's term N with one separator; --order, the inserts and --delete take one --word\nor --seq query (other query flags still filter)\nA hit that overlaps an earlier hit in the same example, a hit word not placed in the span, or\none that shares its chunk with another word (a fused compound) is a review, not a write\nEdits apply to the original parse; each rewritten example with a free (English) gloss is listed\nunder \"check the free gloss\"; deliberately wrong examples (struck out, reject witnesses,\nreservation rows, and every example on unassigned-reserved.md and design-decisions.md) are\nlisted, never rewritten",
    },
    write: { type: "boolean", help: "patch docs, TSV and non-test source (with --map or an edit flag); a span that does not\nreparse is left" },
    tests: { type: "boolean", help: "with --write, patch *.test.ts too" },
    "check-ambiguity": { type: "boolean", help: "with --write, refuse a patch that gives two trees" },
    batch: {
      type: "string",
      value: "FILE",
      help: "run many queries over one parse: each line of FILE is LABEL<TAB>flags, the flags one run's\nquery flags (--word --seq --same-clause --construction --over --under --unordered --values\n--constructions), split with '…' and \"…\" quoting; blank and # lines skipped; paths, --json,\n--count, --all and --jobs stay on the command line; prints == LABEL and that run's output, or\nLABEL<TAB>N with --count, or one JSON object keyed by label; for more than a few queries use\nthis, never a shell loop over find.mjs",
    },
    jobs: {
      type: "string",
      value: "N",
      check: (value) => /^[1-9]\d*$/.test(value) || "a positive whole number",
      help: "worker threads, capped at the file count (default 1: scan inline); output is the same with any N",
    },
    json: { type: "boolean", help: "print hits as JSON: each word with its key fields, constructions, overlayKind, frame, reach\nand clause; each hit with its clause numbers" },
    count: { type: "boolean", help: "print the number of matching examples (or of values with --values)" },
    all: {
      type: "boolean",
      help: "list every hit; by default a listing prints the count (per file), 10 hits spread over the files,\nand how many more (--json lists every hit; tallies print in full)",
    },
  },
  args: [
    {
      name: "paths",
      variadic: true,
      optional: true,
      help: "files or folders; default the grammar pages; pass src, scripts, a .tsv or\nsrc/spec/fixtures to walk string literals, TSV cells and *.spec.ab sentences (src/retie, src/generated and src/find/fixtures are skipped)",
    },
  ],
  exits: {
    1: "under --write, a rewritten example does not reparse (each one on stderr; the file's other patches are\nwritten)",
    2: "a bad argument (one line on stderr says which), or a --diff / --from commit whose parser cannot be loaded",
  },
});
