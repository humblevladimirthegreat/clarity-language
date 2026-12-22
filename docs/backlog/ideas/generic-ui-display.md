# A display for the generic UI: typed items, user-owned renderers, panels as standing questions

**Status:** IDEA, 2026-12-22. The user asked for a display that renders components from the content of several applications at once in one view, and that gives the person wide latitude over how it looks.  
**Related:** the epic `generic-ui.md` (its manifests, binding, kinds, the gate, and its non-goal *no surface design*); `generic-ui-sources.md` (application events, pooling); `tool-sandbox.md`; [the host](../../meta/interpreter-hosts.md#the-host); replies in [reply.ts](../../../src/interpret/reply.ts); how the knowledge view reads a record by role letter ([view-told.ts](../../../src/interpret/view-told.ts)); [standing](../../meta/interpreter.md#standing); [browser entries](../../meta/code-layout.md#browser-entries); [Ageben Spec's vocabulary](../../meta/ageben-spec.md#vocabulary).

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

The epic's host answers each turn with a list of `Reply` values, each with its Ageben line, its English and its shape. Tests and a CLI read them. Nothing shows a person what several applications hold side by side, keeps that view current, or lets the person act on what they see. If each application drew its own screen, the views would not combine, and each would look the way its author chose, not the way the person wants.

## Sketch

**One rule: applications send typed content, never UI, and the display is the person's.**

1. **Items, not markup.** The adapter already turns a tool result into effects or a blank's values. Every result is normalized into **items**, and each item holds:
   - a concept: the root of the yields line, such as *file*, *message* or *date*;
   - its role-lettered values, each one portable or a handle;
   - the application it came from;
   - its standing: seen live, told, or remembered.

   One root does one job across all manifests, so a *file* from the filesystem server and a *file* from a mail attachment are the same kind of item.
2. **Renderers by concept, never by application.** A component is registered for a concept or a value kind: a file card, a message row, a date chip, a table for an and-list. The matching renderer draws every application's items of that concept. With no match, the fallback shows the reply line, in Ageben and English, and a table of the item's roles, so nothing is unrenderable. A renderer shows each item's standing, so the evidence distinctions the language makes stay visible.
3. **Panels are standing questions.** A panel is a fill question that the host asks again whenever the log changes, and later whenever an application reports an event (`generic-ui-sources.md`). For example: *what files are in this folder?*, or *what did Alazun send me?* Panels over different applications sit side by side because they all hold items.
4. **Every interaction is a sentence.** A button or a drag is a sentence template, such as *send O to E*, with a role filled from the item. Clicking runs the sentence through the same loop and gate as a typed command. As a result:
   - every action the display takes can be audited, and it passes the permissions check;
   - hovering a control shows its sentence;
   - a modifier key runs it as a scenario, which gives a dry-run preview;
   - a drag from one application's panel to another's obeys the handle rule. A portable value travels; a handle that would leave its application makes the turn `beyond`, naming the missing step.
5. **Three layers of customization, all owned by the person:**
   - **theme:** design tokens (colour, type, density, motion) as CSS variables, with presets the person can swap or share;
   - **renderers:** for each concept, pick an installed component or write one; an override can be scoped, for example *messages from this application as a compact list*;
   - **layout:** a file listing the panels, each with its standing question, its renderer and its position.
6. **Isolation.** Item content is data: it is always escaped, and opaque spans are shown as text. An application cannot put code into the display. An application that ships its own UI gets a sandboxed frame in a renderer slot, and it reaches the host only by sending sentences, so the gate still holds.
7. **Where it runs.** The display is a browser entry that talks to the Node host. It reads only replies and items, never a parse tree.

**Worked example.** A layout has two panels: *what files are in my reports folder?* (the filesystem server) and *what did Alazun send me?* (a mail application). Both draw file items with the same card, in the person's theme. The person drags a report card onto Alazun's message row. The display builds *send this file to Alazun*, the gate checks it, and the turn runs. If a mail attachment is a handle the filesystem server cannot take, the reverse drag comes back `beyond` and names the step.

## Open questions

1. **Where does an item's schema come from?**
   - (a) The yields lines of the manifest, read as they are.
   - (b) A fifth part of the binding sidecar that says how each tool result maps to roles.
   - (c) Both: (a) for the concept and roles, (b) for the result fields.

   **Recommendation:** (c), since the yields line already names the concept and the blank, and the result's field names are protocol detail, which belongs in the binding with the rest; **medium**.
2. **Which component technology?**
   - (a) Vue, which the site already builds with through VitePress.
   - (b) Web Components, which any framework can host and a person can write without a build.
   - (c) A small renderer contract (item in, DOM out) that either can implement.

   **Recommendation:** (c) with (b) as its first form, since the person's own renderers should not depend on the site's framework; **low**, unprobed.
3. **Can a layout be written in Ageben?** A layout could be the person's decisions and wishes about the display, logged and read by the interpreter: panels as standing questions, placement as wishes. It must add no form.
   - (a) Yes, as the only form of a layout.
   - (b) Yes, beside a plain file format, with each translatable into the other.
   - (c) No: a plain file.

   **Recommendation:** (b), once a probe shows which placement wishes the grammar already reads; until then (c); **low**.
4. **One panel over several applications.** Pooling one query's results from several applications is left out of the epic and kept in `generic-ui-sources.md`. Until it lands, a panel is one question with one answer path, and content from several applications sits in neighbouring panels. Does the display wait for pooling, or ship without it? **Recommendation:** ship without it; **medium**.
5. **Which application UIs get a frame?** MCP has an extension through which a server ships a UI resource; check its current state before relying on it. Options: (a) allow framed UIs from any server the person installs; (b) allow them only for an application the person names in a grant; (c) none. **Recommendation:** (b), since a frame is the one place an application controls pixels; **low**.

## Non-goals

- **No new forms**, and no surface for the epic's own stories: they still drive the host from tests and a CLI.
- **No language model in the path** from a click to a call: a control's sentence is a template that the person can read, not one a model writes.
