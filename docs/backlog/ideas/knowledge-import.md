# Importing knowledge into the store

**Status:** IDEA, 2026-12-22. Split from `knowledge-store.md` when it became an epic (user, 2026-12-22): mass import was its *later* part.  
**Related:** the store and its admission gate (`knowledge-store.md`, sections `#updating` and `#hash`); the English helper ([english-helper.md](../../meta/procedures/english-helper.md)); the realizer and its gloss ([realizer.md](../../meta/realizer.md)); one-shot model calls ([model-providers.md](../../meta/model-providers.md)); the WordNet link ([src/wordnet.ts](../../../src/wordnet.ts)) over the roots in [lexicon-published.csv](../../../data/lexicon-published.csv); the holder seam ([holder](/holder)) and evidentiality ([evidentiality](/evidentiality)).

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

The store's first entries are written by hand or generated from the wizard engine. A domain that needs many facts (places, people, dates) cannot be written by hand, and nothing says how outside data reaches the store without a model's errors becoming facts the solver reasons from.

## Sketch

The agent calls no language model; data preparation may. The model is an untrusted drafter with deterministic checks between it and the store.

- **Templates first.** For a structured source such as Wikidata, the model drafts one clause template per property, a person reviews each, and code fills them. A few hundred reviewed templates cover millions of statements.
- **Prose through gates.** The model splits text into single claims, each tied to its source sentence, and translates them using published roots. A claim is kept only if it parses and the interpreter builds a reading; its numbers, dates and names equal the source's as values; and it has no frame the source did not state. Then an English gloss generated from the parse, with no model, is judged against the source by a second model, in both directions. Last, the store's admission gate.
- **No approximating.** A claim that needs a root the lexicon lacks is refused and tallied by missing concept. The tally says which roots to add next.
- **Held as reported.** An imported claim is said by its source, never asserted, and sits in its own pack. The sidecar records model, prompt version and batch, so a bad batch is withdrawn whole, as the store drops a branch of its proposed layer.
- **Measured.** A hand-checked gold set scored per frame family, a sample audit per batch, and a count against the source each time the agent finds an imported claim wrong.

## Open questions

1. **Saying a claim was translated by a model.** (a) Sidecar only. (b) In Ageben, perhaps through the holder seam. A grammar question for the user. **Recommendation:** none; (a) works meanwhile.

2. **Looking a fact up outside.** The agent's non-goal rules out open-world tasks. Is a Wikidata lookup, as a tool whose result is logged as reported, inside that line? (a) No outside lookups. (b) Facts only, never methods. **Recommendation:** (b), once a real domain needs it.

3. **Imported generalisations.** A model that turns *usually* into *all* changes inference, and no gate catches it reliably. (a) Import facts only. (b) Rules and methods too, each confirmed by a person. **Recommendation:** (a) first.

## Not checked

- Licences: Wikidata is believed public domain and Wikipedia share-alike; whether share-alike would attach to a derived store.
- Cost per admitted claim for a prose import. A small pilot batch would measure it.
