# Book lending: reference system

The pilot's English source for `lending.spec.ab`. Each statement carries the id of its Ageben sentence. Anaxohahan, Anaxageran, Unoxemunan, Araxugowan and Alazun are the system's names, defined in the glossary.

## Glossary

- **G1** Anaxohahan is the library: a house of books.
- **G2** Anaxageran is the loan ledger.
- **G3** In code, Anaxageran is the table <loans>.
- **G4** Unoxemunan is the reminder mailer, the job <send_reminder>.
- **G5** Araxugowan is the payment account service.
- **G6** Alazun is the head librarian.
- **G7** A member is a person.

## Loans

- **L1** Policy forbids the library to lend a member more than five books.
- **L2** Policy requires the library to record every loan in Anaxageran.
- **L3** Alazun requires the library to check a member's ID.
- **L4** By custom, a member returns a book to the library.
- **L5** Policy allows a member to extend a loan once.
- **L6** Policy requires the library to lend a book for fourteen days.
- **L7** A member may extend a loan only if nobody has reserved the book.
- **L8** The library never lends a lost book.
- **L9** No member may see another member's loans.

## Due dates

- **D1** Members usually return books, going by the pattern of past loans.
- **D2** Anaxageran holds 312 loans right now, measured live.
- **D3** Alazun reports that members want to extend their loans.
- **D4** Some book is lost, judging by the clues.
- **D5** So that book is never returned: it follows.
- **D6** If a member extends a loan, the library sends them a reminder.
- **D7** A member pays a late fee if and only if they do not return the book by the due date.
- **D8** The library sends a member a late fee unless the member returns the book.
- **D9** A member must return the book even if they extended the loan.

## Fines

- **F1** The library sends late fees by email, because email is fast.
- **F2** The library cancels late fees for the member's sake.
- **F3** The late fee is over the limit.
- **F4** Anaxageran is up to code.
- **F5** The late fee rises by 5%.
- **F6** The library excludes lost books.
- **F7** The library prioritizes the first late fee.
- **F8** A member pays cash or by card, not both.
- **F9** As of 1 March 2027, the library records late fees.
- **F10** Late fees paid before the change still count.
- **F11** Members used to pay late fees in cash.
- **F12** At 02:00 the library computes late fees.

## Reminders

- **R1** Unoxemunan reminds a member; the member agreed to this reminder.
- **R2** Unoxemunan reminds a member who agreed to reminders in general.
- **R3** Unoxemunan reminds a member, assuming the member is fine with it.
- **R4** A member may turn reminders off: the member's own call.
- **R5** By default Unoxemunan reminds a member; the member may turn it off.
- **R6** Unoxemunan reminds a member only on the due date.
- **R7** When a member's payment fails, Unoxemunan emails the member.
- **R8** Reminder emails are short.
- **R9** For now, Unoxemunan reminds only by email.
- **R10** Unoxemunan reads Anaxageran, then writes the email, then sends it.
- **R11** Reminder emails should be short, so members understand them.
- **R12** Reminders should go out at 09:00.
- **R13** Unoxemunan has not yet reminded the member.
- **R14** Unoxemunan no longer reminds the member.

## Payment

- **P1** A member tries to pay by card; failing that, the member pays cash.
- **P2** Members pay preferably at night, else on weekends.
- **P3** The library takes cash only as a last resort.
- **P4** Araxugowan is meant to take cards; the details are left open.
- **P5** Decided, final: Araxugowan takes cards.
- **P6** Nice to have: members pay by phone through Araxugowan.
- **P7** Spike: try phone payments as a trial run.
- **P8** Members can pay by card.
- **P9** Members cannot pay by phone yet.
- **P10** Write the function <charge_fee>.
- **P11** Members may pay faster by card: find out before building.
- **P12** Assume every member has an email address.
- **P13** Scenario: a member's card fails, and then the member pays cash.
- **P14** When does Araxugowan charge the late fee?
- **P15** Every member pays their own late fees, well established.
