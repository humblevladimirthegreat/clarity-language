# Differences a rule of settling covers

## joins.md#unspecified-member-r-phrase, rule 5 (two forms a page calls the same)

- Quote: "Closed `gal` after an adjective row (`zodozel gonumul gelazem gal vowurol.` = the angry and big dog walks) = the same claim as the bare row, the qualities taken as one list"
- Forms (both parse): `zodozel gonumul gelazem gal vowurol.`, `zodozel gonumul gelazem vowurol.`
- Engine now: the closed row reads as one adjective `unit:gCoord` list `gal(gonumul, gelazem)` on `zodozel`; the bare row as two `slot:adj` details. A `same` pair on `sentence.gCoordPart.gJoinClose` fails `grammar-rows --check` ("read differently").
- Change: row `sentence.gCoordPart.gJoinClose` gets `same: [["zodozel gonumul gelazem gal vowurol.", "zodozel gonumul gelazem vowurol."]]`, a cite on the quote, and the teaching witness `zodozel gonumul gelazem gal vowurol.`; the reader reads a closed `-l` `/ɡ/` list on a noun as its members' details (or the comparison treats them alike) until the check passes; the page stays.
