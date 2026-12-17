# Hand edits outside leaf C11a's files (applied, uncommitted, in its worktree)

The `c13.tsv` cites need these witnesses; `grammar-rows --check` passes with both applied.

## src/grammar/clause/core.ts, row `overlay.ewem.h`

Append to `accept` (backs the summary sentence on `hewem` + `blarl` at relations.md#likeness):

    { text: "zazozon vowurol hewem blarl zadozal vazuvol.", teach: true }

## src/grammar/predication/core.ts, row `sentence.gPackage.B`

Its new cites at social-ties.md#social-relations need a teaching witness there. Replace `accept` and add `differ`:

    accept: [
      { text: "zalazun gorel blazozon.", teach: true },
      { text: "zazozon gorel blebayol.", teach: true },
      "zalazun gorem blazozon.",
      { text: "zazozon gegunum blalazun vowurol.", teach: true },
      // A social tie: the tie root on `/ɡ/` with `-m`, then the person it points to (social-ties.md#social-relations).
      { text: "zalazun gamayam blazozon.", teach: true },
      { text: "zazozon dalazun gegobom blazozon vayebel.", teach: true },
      { text: "zalazun gabolem blazozon.", teach: true },
      "zazozon gawem blalazun.",
    ],
    reject: [],
    differ: [["zalazun gegobom blazozon.", "zazozon gegobom blalazun."]],
