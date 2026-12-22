# More for the generic UI: drafted manifests, OpenAPI, events, dated inputs and pooling

**Status:** IDEA, 2026-12-21. Left out of the epic `generic-ui.md` when it was written (user, 2026-12-21, on the recommendation): drafted manifests, a second protocol and application events wait until the first applications run. Decided 2026-12-21 (user): when two applications fit one query, the host narrows and then asks; pooling their results waits, and is kept here.  
**Related:** the epic `generic-ui.md`; the display and its schema.org items (`generic-ui-display.md`); `plan-executor.md`, which calls tools through it; [action descriptions](../../meta/interpreter.md#action-descriptions); [standing-orders.ts](../../../src/interpret/standing-orders.ts); [dated channel](../../grammar/intermediate/dated-channel.md#counting-from-now).

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

The epic's host runs an application only once someone has written its manifest by hand, reaches it only over MCP, and hears from it only when the person speaks. A description's date narrows nothing, and a description two applications could answer always costs the person a question.

## Sketch

- **Drafted manifests.** An MCP tool's input schema, an OpenAPI file or a TypeScript signature gives a draft: the call shape's roles and the kind each takes, proposed from parameter names and types. A person picks the roots and writes the needs and gives, and the entry stays proposed until confirmed. A model that drafts one is a separate idea, as in `ageben-agent.md`. Where an API annotates its parameters or results with schema.org types and properties, those propose the concepts and roles, through the mapping the display reads (`generic-ui-display.md`).
- **An OpenAPI adapter,** for web services: a second adapter of the MCP adapter's shape.
- **Application events.** An application's events reach the loop as turns, so a standing order fires on them (*whenever Azozon gives me a file, send it to Alazun*). MCP notifications are among the candidates.
- **A dated input.** A description's channel offset dates the event ([dated channel](../../grammar/intermediate/dated-channel.md#counting-from-now)), so *the file Azozon gave me yesterday* could pass *yesterday* to a query that takes a date, once a yields question can state a date as an input.
- **Pooling (waits, by the user's word).** Run every query that fits and pool the candidates, so *which one?* asks about the file, not the application. It needs three things first: an identity across applications (a key the binding declares, such as a URL or a content hash), a pool missing a source never resolving on its own, and values that pass between applications.

## Open questions

1. **How does a yields question take a date as an input?** (a) A tag as the landmark of a time hinge; (b) a tag inside a channel offset, as the description has it; (c) a number role. Unprobed; no basis to choose yet.
2. **Which events become turns, and with what speaker and channel?** An event the person did not witness is not the person's claim. No options yet.
3. **Do MCP's tool annotations help mark a query?** A read-only hint is among them, and the MCP specification has a client treat them as untrusted. No options yet.
