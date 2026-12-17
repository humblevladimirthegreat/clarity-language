# Hand edits outside C1's files

## src/grammar/clause/modifiers.ts, row `sentence.npPackage.gPackage`

The `c13.tsv` cite on `compounds.md#one-thing-or-two` ("A property is an adjective after the noun") needs a teaching witness there; the section's prose has the inline code span `zodozel gobulol` (line 171), and `zodozel gobulol` parses with `sentence.npPackage.gPackage` (checked with `parse.mjs --constructions --check-lexicon`). Append one teaching witness to the row's `accept`:

```ts
      accept: [{ text: "zodozel gonumul vowurol.", teach: true }, { text: "zodozel dogozel gonumul vayebel.", teach: true }, "zodozel gadurom vowurol.", "glonumul zodozel vowurol.", { text: "zodozel gobulol", teach: true }],
```

Without it, `grammar-rows --check` fails the row with one `[teach]` finding. The new witness changes the stamp of `clause.md#adjectives-ɡ` (listed in `confirm.txt`).
