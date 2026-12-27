---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "medium",
  "size": null,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "learner"
  ]
}
---
**Design authority:** *none*. Display only: no form, reading or spelling changes.

## Problem

The mind map shows each node's Ageben word in the site's ordinary font, in lowercase. The four vowels are over half the letters of the published roots and tell many roots apart, and `a`, `o`, `e` and `u` are among the lowercase letters most easily taken for each other.

On 2026-12-27 the user compared fonts for Ageben and picked **Alegreya Sans SC, Medium (500)**. It draws lowercase letters as small capitals and a real capital taller. In a blur test on pictures of single letters, its most easily confused pair stayed further apart than in the other fonts compared at a regular weight. No reader has been tested.

## Goals

- The Ageben words in the mind map's nodes are in Alegreya Sans SC Medium.
- Everything else in the map, and on the site, looks as it does today.

## What changes

The font goes on a node's **label**, the Ageben word or phrase (`.label` in `docs/grammar/.vitepress/components/MindMapNode.vue`), for the node kinds `topic`, `clause`, `role` and `detail`. The drawn map and the outline both use that component, on the Inspect page and on the Argument Map page, so all of them get it.

These keep the font they have:

- the English gloss under the word, the role letter, the badges, the links to other nodes, the bracket labels and the buttons
- the root's label, which is the English word *passage*
- the label of an `unparsed` leaf, which is text that may not be Ageben

Three things to watch:

- **Only the font changes.** The text stays lowercase in the page, so copying, searching and a screen reader give what they give today. No `text-transform`.
- **One weight.** A topic node is semibold today. With only Medium loaded, a browser would thicken the letters itself, so the label is set to 500 with `font-synthesis: none`, and the node's background still sets it apart.
- **Digits.** The font's default digits vary in height, and its 0 looks like a small `o`. Its `lnum` feature gives digits of one height.

The font is free under the SIL Open Font License 1.1. The npm package `@fontsource/alegreya-sans-sc` has it; its Latin file for this weight is about 25 KB.

## Definition of Done

- The labels named under *What changes* show in Alegreya Sans SC at weight 500, in the drawn map and in the outline, on both pages. The parts listed as keeping their font keep it.
- The font file is served from the site itself, with no request to another host. Only this weight's upright Latin file ships, and a page fetches it only when it draws a map.
- A label's small capitals are at least as tall as the lowercase `x` of the site's font beside them, at every size of the map's size control.
- No letter is thickened or slanted by the browser, and digits use the font's `lnum` feature. A label with a digit (`dw#3`) and one with a capital in a foreign name were looked at.
- Until the font has loaded, and when it can't, the label shows in the site's font. When it arrives late, the map measures its nodes again: no box overlaps another, no text leaves its box, and the focused node stays in view.
- Copying a label gives the lowercase Ageben text.
- Both pages were looked at in a browser, in light and dark, at desktop and phone width, with a passage that has a topic, a list, a pronoun link and a sentence that does not parse. The handoff or the phase report says what was seen.
- `NOTICE` names the font, its authors and its licence, and the licence text ships with it.
- `docs/meta/mind-map.md` says, under its drawing rules, which text is in this font and why the rest isn't.
- `npm run build` passes.
- `npm run verify -- --changed` passes.
