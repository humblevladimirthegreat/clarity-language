---
{
  "epic": "argument-map.md",
  "after": [
    "argument-sides"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "learner"
  ]
}
---
The page where two people argue: `argument-map.md#exchange` and `argument-map.md#targets`, over the lists `src/argument/` gives. With it the smallest version is whole, and the user tries it before anything after it gets a priority (`argument-map.md#later`).

The map emits a node for its inspect card today and nothing for a badge, and a `Badge` (`src/mind-map/types.ts`) does not carry its words, which a target on an evidence, hinge or sake badge needs.

## Definition of Done

- A page of its own, linked from the site's **Tools**, takes two names and lets either person write the next turn. The interpreter, the map and the lists load on this page alone.
- Each turn is drawn by the existing builder and `MindMap.vue`, and the *what the map never does* rules of `docs/meta/mind-map.md` still hold.
- The clauses a hinge holds start open on this page, and the Inspect page's folds do not change.
- A clause and each badge can be chosen as the target, by mouse and by keyboard, and the reply shows as a marker on it. The target changes no reading.
- A reply that is one word, or that uses `darth`, to a part smaller than its sentence says before it is sent that it answers the whole sentence, and offers `zuwen vaorn` or `zuwen vuorn` with the part's own claim. The offered text parses, and `src/argument/` reads it as an answer to that part, with a test on the reason of a because sentence.
- A turn that does not parse is not sent, and the parser's reason is shown.
- The English helper opens beside the box.
- The lists of `argument-map.md#lists` update after each turn. The page says that they hold only claims that match, and an empty list does not read as agreement on nothing.
- A link opens the same exchange, targets included. The exchange is in the part of the address after `#`, and the page sends it nowhere. An exchange too long for a link is saved to a file and opened from one, and the page says when that is.
- Where the link is made, the page says that whoever has it can read the exchange and change it.
- The page says what it is for and what it does not do (it never judges who is right) in a few lines that meet `docs/meta/doc-style.md`.
- `docs/meta/argument-map.md` owns the targets and the link.
- The worked example of `argument-map.md#worked-example` is written, sent by link and answered in a browser at a desktop and a phone width, checked by hand.
- `npm run build` and `npm run verify -- --changed` pass.
