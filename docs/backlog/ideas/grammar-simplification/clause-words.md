# Grammar audit: clause core, word shape, predication, roles, compounds, phonology

Scope: clause, no-subject, left-bound-adjectives, very-and-slightly, longer-chains, word-endings, proper-names, place-name-roots, predication, label-seams, label-reach, roles, viewpoint, role-parts, compounds, compound-families, conversation-length, root-tails, tail-suffixes, phonology, phonotactics, letter-names, singability. Read via agent summaries, plus `docs/meta/design-decisions.md` (By design table, *Role reach at the front* to *Closed-root endings*), with a few parse checks.

## Main findings

1. **This cluster already has one strong general principle, and the pages do not lean on it:** a *letter keeps its job wherever it appears*. Role letters `z d b` come back as part consonants in role compounds (roles#the-extra-b-party table), `h g th w y x v` come back as quality parts (role-parts#content-of-the-event), endings `l m n r` come back as tail consonants (root-tails), and `l` in `gl-` / `bl-` marks binding to a neighbour. Most of the per-construction detail below follows from it.
2. **The four vowels already form one scale, but each page teaches it separately.** In every graded series in the cluster, `a` > `o` > `e` > `u` runs from widest to narrowest: label reach (`tha` type > `tho` role > `the` pair > `thu` episode), conversation-length bid (`a` open > `o` few minutes > `e` one slot > `u` passing), ability (`xa` can > `xo` not for now > `xe` not yet > `xu` never), and the middle vowel of a root (`a` your size > `o` > `e` hand-size > `u` not measurable). Each page teaches its own four vowels from scratch. Pitch runs the other way (`a` low → `u` high), so *higher pitch = narrower* also holds everywhere.
3. **There is one confirmed doc/parser mismatch.** proper-names#multipart-names teaches a family-first name as `golowon zalon`, but the parser rejects it ("a plain /ɡ/ word … has no reading; use gl-"). `glolowon zalon vowurol.` parses. The page should teach `glolowon zalon`.

## 1. Simplification candidates

| # | Current state | Proposal | Learner gains | Cost / risk | Conf. |
|---|---|---|---|---|---|
| S1 | **Attachment is taught one rule per letter.** `/ɡ/` after its noun (clause#adjectives); `gl-` describes the next noun (left-bound-adjectives); a plain `/ɡ/` before every noun has no reading; a `/ɡ/` right after the verb has no reading (predication#property, D-33); `/w/` goes right before the next `/ɡ/`, `/h/` or `/th/` word and is rejected before a noun or verb (clause#extra-detail); a `bl-` word goes right after its host (clause#extra-nouns, D-22, D-51); `/h/` and `/th/` go anywhere. | Teach one **attachment trait** with four values: *binds left* (`/ɡ/`, `bl-`), *binds right* (`gl-`, `/w/`), *free* (`/h/`, `/th/`, plain `/b/`), *head* (`z d v`). Add one principle: *a binder with no suitable neighbour on its side has no reading.* | Four "no reading" near-misses then follow from the trait and stop being separate rules: plain `/ɡ/` first, `/ɡ/` after the verb, `/w/` before a noun, `bl-` with no host. The `l` letter then means *bound by position* in both `gl-` and `bl-`. | Doc change only; no grammar change and no distinction lost. D-33 and D-51 still give the reasons. | high |
| S2 | **Label reach is spelled two ways.** On ordinary roots it is root + `th` + vowel or pair (label-seams). On role words it is the same vowels and the same six pairs right after `w`, with no `th` (roles#one-time-or-a-practice, role-parts#reach-across-scenes). D-40 and the *Role reach at the front* decision admit that it is "taught in two places". | Keep both spellings. Teach reach **once** as a *reach slot* trait: the slot is the `w` front on words that have one and the `th` seam everywhere else. role-parts#reach-across-scenes then only points back and lists what differs (reach is required on role words, D-40). | The ten vowel and pair meanings (four single, six stacked) are taught once instead of twice. | None to the grammar. Do not move role reach behind `th`: D-40 needs reach to be required, and *Role reach at the front* needs ability to sit after the stem. | high |
| S3 | **The a>o>e>u scale is taught four times** (finding 2). | State the **extent scale** once in phonology#vowels, next to the opposite pairs and pitch: `a` widest/most, `o`, `e`, `u` narrowest/none. Each page then gives only what its four values are. | The vowels in four series become predictable before the learner meets them. That is one mnemonic instead of four. | Two vowel systems follow other logic and must be marked as exceptions: stacked pairs (`u` first = *everything but*, D-stacked-reach-readings) and the pointer vowels in role-parts (`dwuyer` latest, `dwuyar` the one before, `dwuyor` this turn, `dwuyur` whatever was said). Root-tail *job* vowels (`u` = works against) partly match `u` = negation/undo. | med |
| S4 | **Mid-word `th` has three readings, chosen by the root's class** (compound-families#which-family): sake root + vowel gives a sake word; any root + vowel or pair gives label reach; a direction root + root gives a viewpoint lateral, and direction + `th` + `e` gives the landmark's own front. phonotactics#phonotactics still calls `th` only a "stance seam (sake + stance vowel)", which is out of date. | Teach `th` as one seam meaning: **"framing of the root on its left"** (how far a label holds, whose facing it is measured from, the speaker's stance). What follows the seam (a vowel or a root) picks the variant. Fix the phonotactics line. | The learner learns one seam meaning, not three families. | Two lexical exceptions stay. After a sake root, root-like letters are the feeling tail and never a lateral (D-36 blocks `-n` on sake words for this reason). Direction roots take only `e` as reach. | med |
| S5 | **Mid-word `x` has many readings:** compound (root x root), hyphenated name, conversation bid (name + `x` + vowel + `-n` in a greeting or call), ability (verb or adjective + `x` + vowel), hook prefix, numeric prefix, hooked join, plus `x-` at the start of a word and plural `-x` at the end. compound-families#which-family needs an ordered "first fit wins" procedure, and conversation-length adds "in a clause body this shape is not a word". | Merge the **bid** into **ability's** shape and meaning. Both are `x` + an extent vowel (S3): the bid says how much talk I can give, ability says how much can. Teach "`x` + one vowel = capacity grade". On a greeting or call name it grades the talk; on a verb or adjective it grades the act. | Rule (1) of the three `x` rows goes, and the bid's "not a word in a clause" special case becomes "a name has no ability". | The meanings differ: departure readings (`SELFxun` leaving now), "lesser bid sets the limit", and no `a` reading on departure. This only reframes them and changes no form. | low |
| S6 | **Hosting has an exception by slot.** D-22: a `bl-` word after `/z/`, `/d/` or `/v/` has no host. But pair reach `the` on a verb hosts its party (`zazozon venumuthel blalazun.` parses), while on a noun `the` "stands alone" (label-seams; role-parts: on `z/d/b` the party is unstated, so say it on `/ɡ/`). | State hosting as a trait: **a word hosts `bl-` iff it is relational** (a relation root, pair reach `the`/`thue`, direction + `th` + `e`, `gorel`/`gorem`) **and it is not a noun.** The verb case is then predicted, and only the noun case needs a stated reason. | One rule replaces three separate statements (D-22, label-seams, role-parts). | None; the noun ban stays (it keeps `bl-` from attaching to the wrong neighbour; see D-51). | high |
| S7 | **Ending grades `-l`/`-m` mean different things** on different word types. On content roots they mean concrete vs abstract sense (word-endings). On identity they mean stand-behind vs open match (`gorel`/`gorem`, label-reach#the-same). On act words, firm vs offered (singability#voice-and-certainty). D-closed-root-endings says closed roots define their own grade. | Name two **ending traits**: *sense ending* (open-class roots: `-l` concrete, `-m` abstract) and *grade ending* (closed or grammar roots: `-l` committed, `-m` open, `-r` the family's own or resume). Tag each closed root once. | `gorem` = "basically the same" is then predicted, not a lone fact. The learner learns two rules, not one per closed root. | It does not fit everything: `/y/` + `-n` calls and `/y/` + `-l`/`-m` gives a reaction (proper-names; D-closed-root-endings). `-n` on `/y/` stays an exception. | med |
| S8 | **Countries and traditions** use a fixed four-ending scheme (proper-names#countries-and-traditions): `-n` the whole, `-m` its people's, `-l` flag or symbol, `-ln` a namesake. The page says "a nationality is no special case", yet `-l` = flag and `-m` = of its people is a special meaning template. | Reframe it as a lexicon fact: a country root's *published* concrete sense is its symbol and its abstract sense is belonging to its people. Teach it as a lexicon class, not as a grammar rule. | One fewer grammar rule; word-endings stays complete. | None. | med |
| S9 | **Role pointers have skip lists:** the `h` pointer skips a restrictor, a time hinge and a say word on `/h/`; the `th` pointer skips channel, MAY, notional and holder; the `g` pointer reads `/d/`'s state, else `/z/`'s; there is no `a` reach on `g`/`w` pointers (role-parts#content-of-the-event). | Add a **layer** trait: *event* (manner, state, reason, extent) vs *frame* (restrictors, time hinges, say words, channels, MAY, notional, holder) vs *act*. One principle: **a quality pointer reads only event-layer words of its letter.** | Both skip lists follow from the trait. The same trait also predicts word-reach's owner rules (speaker / holder) and what a box lets in. | The `g`-pointer fallback (`/d/` else `/z/`) and "no `a` on `g`/`w`" remain exceptions. | med |
| S10 | **`waburom`** (`/w/`, sort of) is used on label-reach#how-firmly-a-kind-holds and parses as a `/w/` degree word before an adjective (`zazozon waburom gonumul.`). very-and-slightly says there are "five fixed words" and sends *kind of angry* to `wamezem`/`wadowem`. | List `waburom` with the degree words on very-and-slightly, or state that it is the hedge member of the degree series (the `/w/` twin of `haburom`). | The degree series becomes one closed list. | None. | high |
| S11 | **Predicate position** is stated per page: several bare `/ɡ/` words → the last is the predicate (predication#property); a kind word then a quality → the quality is the predicate (predication#kind-role); `gul`/`hual` go after the kind word (label-reach). | One rule: **in a verbless clause the last `/ɡ/` word is the predicate, and the earlier ones describe the noun.** `gul` is a `/ɡ/` word that binds left (S1). | Removes the duplicate statements and the order list. | `hual` is `/h/` yet has a fixed place after the kind word, while `/h/` is otherwise free (clause#adverbs). Either say that a time restrictor in a verbless clause follows the predicate, or let it move freely. Check whether `zazozon hual godozel.` reads the same. | med |
| S12 | **Word edges are listed differently on three pages:** phonology#word-edges (`-l -m -n -r`), phonotactics (adds `-x`, stand-in `-rl`/`-rm`), singability (adds `-ln`, `-rth`, plus a list of five mid-word exceptions: `mx`, `rx`, `mx` after a number, place-name clusters, syllabic `l`; code `'` in phonotactics). | One table of edges and permitted mid-word codas, kept on phonotactics; the other pages link to it. | No grammar change; it removes three partial lists. | None. Each mid-word exception has its D-id (D-51, D-56, D-57, *Hooked joins*). | high |
| S13 | **Three compound spellings for two meanings in one word:** `x` (left root bare), the dictionary word (left root keeps `-l`/`-m` as the join), and the tail suffix (bare tail; any tail consonant but `l m r`). | Teach the dictionary word and the tail suffix as **listed, read-only** (the learner looks them up and never builds them), so the only productive rule is `x`. compounds#words-you-look-up already does this in part. | Production then has one rule. | None. Do not merge spellings: a dictionary word means the familiar kind and an `x` word the literal pairing (compounds), a real distinction. | med |
| S14 | **Repeated within a page:** root-tails says twice that country names have no tail. place-name-roots and proper-names#countries both re-teach the country spelling. | Remove the repeat; one page owns the spelling. | It cuts some text. | None. | high |

Checked and kept: no-subject is clean (no exceptions). Identity's hostless `gorel` (= the same one) next to "a bare `gorem` is not a sentence" is a small asymmetry; the cheap fix is to give a hostless `gorem` the reading *basically the same one*, but that is a new form, so it is left as an open decision (low).

## 2. Trait tagging

Columns: **Attach** (S1), **Reach** (word-reach sizes), **Order** (whether it takes part in *earlier covers later*), **Layer** (S9, new), **Owner**, **Host** (`bl-`), **Ending** (S7), **Slot** (S2).

| Feature | Attach | Reach | Order | Layer | Owner | Hosts `bl-` | Ending | Other |
|---|---|---|---|---|---|---|---|---|
| `/z/` `/d/` noun | head | phrase | first mention takes part; name and `-r` do not | event | holder | no | sense | `-n`/`-ln`/`-x` |
| `/b/` plain | free | phrase | as noun | event | holder | no | sense | one recipient per verb |
| `bl-` | binds left (host) | phrase | — | event | holder | — | sense | syllabic `l` before `r` |
| `/v/` | head | clause | — | event | holder | only with pair reach | sense | `-n` named event |
| `/ɡ/` | binds left | word | — | event | holder | if relational | sense | last one in a verbless clause = predicate |
| `gl-` | binds right | word | — | event | holder | if relational | sense | must have a noun after it |
| `/w/` degree | binds right (`ɡ h th`) | word | — | event | holder | no | sense | `-n` named scale |
| `/h/` adverb | free | clause | never | event | holder | if relational | sense | `-n` named standard |
| `/h/` restrictor (`hual`) | free (but see S11) | clause | yes | frame | holder | — | grade | |
| `/th/` stance | free | clause | yes | frame | speaker or holder | if relational | grade | stays in its clause |
| `/y/` call | sentence start | turn | own rule | act | speaker | no (D-43) | `-n` calls | |
| label reach (`th` + V) | inside the word | word | — | event | holder | `the`, `thue` | — | extent scale (S3) |
| role word (`w` + V + part) | as its role letter | phrase | as noun | event | holder | `e` on `/ɡ/`, `/h/` | sense; `-r` = this instance | reach required (D-40) |
| role/quality pointer | as its role letter | reads back | — | event only (S9) | — | no | grade (pointer vowels) | |
| viewpoint lateral | as its role letter | word | — | event | holder | `th` + `e`: required | on the anchor (the last root) | |
| `x` compound | as its role letter | phrase | as noun | event | — | if relational | on the last root | head on the right |
| conversation bid | greeting / call | turn | — | act | speaker | no | `-n` | extent scale |
| ability `x` + V | as its letter | word / clause (`oda`) | — | event (`/h/` frame) | holder | no | sense | extent scale |
| identity `gorel`/`gorem` | binds left | word | — | event | holder | yes | grade | hostless `gorel` |

**New dimensions proposed:** *Attach* (left / right / free / head), *Layer* (event / frame / act), *Ending kind* (sense / grade), *Vowel scale* (extent `a>o>e>u` / polarity, where a `u` pair = set aside / pointer recency).

### Rules the traits would predict (could be stated once)

- All the "no reading" placement near-misses: plain `/ɡ/` first, `/ɡ/` after the verb, `/w/` before a noun or verb, `bl-` with no host (Attach + Host).
- That a verb with pair reach hosts `bl-`, and that a lone relation word needs its `bl-` right after it (Host).
- The `h` and `th` pointer skip lists (Layer).
- That the ending applies to the last root: a compound's kind, a lateral's anchor, a role compound's stem (one rule, now stated on three pages).
- That a name brings in no one new, so its place does not matter (Order: only a first-mention noun takes part).
- The vowel meanings of reach, bid, ability and root size (Vowel scale).
- Two-place reach: one reach trait, with the slot at `w` or `th`.
- `/x/` and `/y/` take no role pointer (D-24), and `x` / `th` / `r` / `w` after the role letter start word families (Slot).

### Irreducible exceptions (keep, with reasons)

| Exception | Why it stays |
|---|---|
| A noun with `the` takes no `bl-` party | D-22 / D-51: a noun has no relation to complete; it keeps `bl-` from attaching to the wrong word |
| Reach required on role words, optional elsewhere | D-40 (one act must not imply a trait) |
| Stacked `u` pairs mean *everything but*, not "smaller" | stacked-reach-readings; contour = polarity |
| `/y/` + `-n` calls, `-l`/`-m` react | closed-root endings |
| Sake root + `th`: letters that look like a root are a feeling tail | D-36 |
| Direction roots take only `e` reach, and `th` + `e` requires a landmark | viewpoint#the-landmarks-own-front |
| `g` pointer falls back from `/d/` to `/z/`; no `a` on `g`/`w` pointers | event semantics |
| Number words (`r` after the role letter), code `'`, syllabic `l`, `mx`/`rx` codas | D-51, D-52, D-56, D-57, D-60, *Pointer and number letters* |
| A family name takes no bid; the bid goes on the given name | `x` + vowel on `/ɡ/` is ability (*Multipart names*) |
| A role compound is never a piece of another compound | *Hooked joins* (a third reading of mid-word `x`) |

## 3. Quick wins

1. **Fix `golowon zalon` → `glolowon zalon`** on proper-names#multipart-names (prose line 313 and the summary at line 293). It is a real doc/parser mismatch.
2. **One attachment table** (S1) on clause#role-letters, with each "no reading" near-miss pointing to it, plus the hosting rule (S6) in one line. No grammar change.
3. **List `waburom` with the degree words** (S10). Bring phonotactics' `th` line in line with the three `th` families (S4), and merge the three word-edge lists into one (S12).

## 4. Bold ideas

1. **A vowel-scale trait as a core principle** (S3, S5): phonology teaches that `a o e u` is an extent scale, widest to narrowest (pitch rising as extent narrows), and that a stack with `u` first means set aside / undo. Every later series (reach, bid, ability, root size, and new families) has to fit the scale or be marked as an exception. This also gives a rule for designing new forms. Risk: the pointer vowels (`dwuyar` etc.) do not fit; they would need their own label or a redesign.
2. **Layer as a first-class trait** (event / frame / act): one dimension would predict word-reach's box rules, owner rules, the pointer skip lists, and why intentions and expectations are `/th/` (D-46, D-64, D-76 all argue "it is in a mind → frame"). Pages would then say "frame-layer, clause-reach, holder-owned" instead of explaining it again. It keeps every distinction (bias awareness about others' minds) and makes it more visible.
3. **One seam grammar for `x` and `th`:** `x` = combine (head on the right; the material on the right of the seam picks the variant), `th` = frame the left root (what follows: a vowel or pair = reach, a root = viewpoint or sake). compound-families would shrink from an ordered decision list to two seam meanings plus the stated exceptions in §2. It only reorganizes what is taught; no form changes.

## Not covered

I did not read prose beyond the summaries for letter-names, singability#speech-edges, or the practice sections. I checked grammar-table row counts (clause 30 rows, endings 22, predication 33, roles 31, compounds 4); they show no open rejections, so they gave no complexity signal.
