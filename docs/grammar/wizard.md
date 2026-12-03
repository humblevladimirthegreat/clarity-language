---
aside: false
outline: false
search: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Inbound links: npm run page-refs -- wizard.md
-->

# Wizard sandbox

This page tests the wizard game's engine. It's for the designer and for fluent testers, so every root and every grammar feature the parser accepts is available. You are a wizard in a small school, with two people to talk to and a few things to handle. Type one Ageben sentence at a time. Call someone before you ask or command them; to act yourself, make yourself the subject.

Each turn ends in one of four ways, and each kind of failure looks different from the others:

| Outcome | What you see |
|---------|--------------|
| It worked | The world changes, or someone answers. The morph gloss of your sentence shows under it. |
| It did not parse (red) | A character asks what you meant, or offers the likely meaning. You can open the parser's own error with one tap. |
| It parsed, but the game cannot do it yet (purple) | The words are fine, and the turn names the part the game cannot read. |
| Someone could not or would not (amber) | Nobody was listening, the thing is not here, or a character refuses. |

| Control | What it does |
|---------|--------------|
| Tap a word | Shows its gloss. |
| **English** | Shows the free translation. |
| **Pretend you have reached** | Sets how far along the lessons you are. Narration switches to Ageben line by line as its grammar is reached, and lines above that level are marked. |
| **Export turn log** | Saves every line you typed, how it parsed, and what happened. |

The log stays in this browser, and nothing is sent anywhere.

<WizardSandbox />
