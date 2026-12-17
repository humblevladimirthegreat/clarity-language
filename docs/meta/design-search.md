# Design search

The design search is a helper that measures what the grammar costs a learner and a speaker, and later proposes better slots for its forms. It changes no form and no reading: what it finds reaches the language only as an idea the user decides on. Its command is `npm run design-search`, and its code is `scripts/design-search.ts` with its library in `scripts/lib/design-search/`.

## Cost
<a id="cost"></a>

A design's cost is a list of terms, compared in a fixed order and never summed. No term has a weight, and the report prints no total. `npm run design-search -- --cost` prints the terms for the whole language and for each family (a folder of `src/grammar/`, `familyOf`), the four ranked terms first and in their order, the two reported terms apart.

| Order | Term | Counted from |
|-------|------|--------------|
| 1 | **Exceptions** | each line of [grammar exceptions](grammar-exceptions.md); each trait key where a member row's `traits` differ from its family's; each unpredicted cell: a member of a set row that is written out by hand under its member id, or that the row gives its own `reads.toByMember` |
| 2 | **Rules** | each construction row as written whose status is `allowed` or `unruled`, so a set row that writes out a paradigm counts once; each word rule; each predicate function an allowed row names. A reservation row teaches no rule |
| 3 | **Inventory** | each closed word (a `closed.*` member); each member of every other inventory set ([inventories](grammar-tables.md#inventories): the `overlay.*` sets and the form tables but the `form.*` parts) whose spelling the letter cheat sheets (vowels, consonants) do not already teach |
| 4 | **Speaker cost** | the syllables of each member's spelling (one per vowel letter, one per syllabic `l`), times its job's frequency |
| — | Listener cost (reported) | pairs of members of one set whose spellings are one letter apart (`th` is one letter) |
| — | Singability (reported) | consonant clusters in the members' spellings |

Terms 1 to 3 are the learner's cost and term 4 the speaker's. There is no frequency file yet, so the speaker and listener cost count each form once, and the report says so in its first line. A family line counts the members of each set its rows name, so the family lines need not add up to the whole-language line.

### Not searchable
<a id="not-searchable"></a>

A paradigm's **dimensions** say which exponent marks which value; they are what makes *predicts* countable. They come from the inventories (each member's set and job), the set rows, and the scope traits. A family with no set row, no `traits` on its frame families, and no row that names an inventory set states no dimension: `--cost` marks it *not searchable*, and its cells count under rules and inventory only, so its exceptions term is its lines of the exceptions list.

### Improvement and trade
<a id="verdict"></a>

A candidate is compared with its base term by term, in order, and the first ranked term that differs decides.

- **An improvement** lowers a term and raises none above it. It is ranked by the highest term it lowers, then by how much.
- **A trade** lowers a term by raising one above it, such as a shorter form bought with an exception. It is never ranked among improvements, and is listed apart with both sides shown.
- **Worse** raises a term and lowers none below it; **same** changes no ranked term.
- **The reported terms** rank nothing. A candidate that worsens one says so in its line.

### A candidate
<a id="candidate"></a>

`npm run design-search -- --cost --candidate FILE` scores a candidate against the tree, printing each term before and after and the verdict. The file is JSON, every key but `name` optional:

```json
{
  "name": "swap two join vowels",
  "trade": { "parser.JOIN_SERIES": { "and": "o", "rank/more": "a" } },
  "rows": { "remove": ["some.row.id"], "add": [{ "file": "src/grammar/joins/core.ts", "row": {} }] }
}
```

`trade` respells inventory members by set and job; `rows` removes written rows by id and adds rows to a grammar file. The candidate is counted by the same function as its base, and a set, job, row or file that does not exist fails the run.
