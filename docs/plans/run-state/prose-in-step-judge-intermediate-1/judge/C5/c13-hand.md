# Edits outside C5's files

## src/grammar/speech/tone.ts, row `sentenceEndMark`

The `c13.tsv` cites put it on `sentence-linkers.md#past-a-period`, which shows none of its teaching witnesses. Add one of that section's examples to `accept`, after `{ text: "zazozon vayebel derl zalazun vowurol.", teach: true }`:

    { text: "yel zodozel vowurol. zogozel veruvol.", teach: true }

(It parses; the row's witnesses change, so confirm `tone-marks.md#showing-your-tone`.)

## src/grammar/topic.ts, row `topicUnbound`

The `c13.tsv` cite puts it on `sentence-linkers.md#sentence-linkers`, which comes before the topic pronoun. Add to its `noTeaching` object:

    "sentence-linkers.md#sentence-linkers": "sentence-linkers.md#sentence-linkers states which linkers clear the topic, before the topic pronoun is taught (topic.md#topic-pronoun), so no sentence there can show the pronoun this row checks; its witnesses stand in #topic-pronoun and #topic-return.",
