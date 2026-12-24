# Unassigned forms: Role compounds, part 1 of 3

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `thwozeduyol`, `thwuzeduyol`, `thwuozeduyol` | *speaking as a teacher*, *speaking as the one teaching*, *not speaking as a teacher* | strong |
| `hwuhowuror`, `hwuthowuror`, `hwuwowuror` | *the same way*, *for the same reason*, *as much* as that walk | strong |
| `hwohowurol` | *the way one usually walks, as usual* | strong |
| `zuwethon`, `zuwethuon` (`zawathon`, `zawathuon`) | *me in my role*, *me as myself, off duty* | strong |
| `ywozebebul` | *A doctor!* (a reaction, not a call) | strong |
| `hwuhowurol`, `hwahowurol` | *the way one walks*, *walking-style* | strong |
| `wwuzeduyol`, `wwozeduyol` + a quality | *in the role of a teacher*, about that one quality | possible |
| `vwuzeduyol`, `vwozeduyol` | *do the teacher's part* | possible |
| `zuwethun`, `zuwethan` (`zawathun`, `zawathan`) | *me as I am this time*, *the usual me* | possible |
| `zuwethoen` (`zawathoen`) | *the me I am becoming* | possible |
| `zayathen` (`zuwethen`) | *us, as this pair* | possible |
| `hwuguguyol`, `hwugabuvur` | *in a cooked state*, *in the state that punch left them in* | possible |
| `hwuxowurol` | *as a result of walking* | possible |
| `hwuwowurol` | *as much as one walks* | possible |
| `hwuyowurol` | *with a remark about walking* | possible |
| `thwuthowurol` | *as a reason to walk* (what the speaker takes the claim to be) | possible |
| `hwuthowurol` | *for a reason to walk* | weak |
| `zuwethaen`, `zuwethaon`, `zuwethuan`, `zuwethuen` | *me under the circumstances*, *me, put on for a purpose*, *the usual me, except now*, *the usual me, except with someone* | weak |
| `guwethen blalazun`, `guwethun` | *myself with Alazun*, *myself this time* | weak |
| `wwuwowuror`, `wwuxowurol` + a quality | *by the amount of that walk*, *as a result of walking* | weak |
| `vwuhowurol` and the other quality parts on `/v/`; the remaining quality parts on `/w/` and `/th/` | no good meaning | none |

**What the group shows.** The three reasons given for leaving these open are only partly true.

- *"These slots take no participant"* (entry 2) was also true of `/h/`, until *acting as* was taught there. On `/h/` the word means the role, not the person: `hwozeduyol` is *as a teacher*. The same step works on `/th/` and `/w/`.
- *"The manner of an event is the ordinary `/h/` word"* (entry 3) is not what the pages show. A verb resumed on `/h/` is *by doing so* (`howuror`, `resume-sense.md`). That is the act itself, not its manner. I found no page with plain `howurol` in a sentence.
- *"A special pronoun is not a label"* (entry 1) is true. But a name isn't one either, and the parser already takes a reach vowel on a name: `zazozothun vowurol.` parses. So does the generic pronoun, `zeyethun`. The row refuses only *I*, *you* and *we*, and only with `-n`: `zuwethur gadamul.` parses today and is glossed as the speaker.

In the examples, a proposed word is rejected by the parser today. I checked each sentence around it with a live word in the same place. The idea file `role-compound-set-reach.md` is about what a set reaches, and touches none of these forms.

## Speaking as

**Forms:** `thwuzeduyol`, `zazozon vowurol thwuzeduyol.` (entry `reserved.roleCompoundSlot`); also `thwozeduyol`, `thwuozeduyol`, `thwezeduyol blalazun`, `thwodebebul`, which differ only in the reach vowel or the part letter

**Today:** Rejected (`roleCompoundSlot`). The reason given is that a stance slot takes no participant.

**Parts:** `/th/` is how the speaker stands toward the claim. On an ordinary root it can say how you are speaking: `thagebem` is *to be clear*. `wo` + `z` + teach is *a teacher* (`zwozeduyol`). On `/h/` that word is already the role an act is done in: `hwozeduyol` is *as a teacher*.

**Meanings considered:**
1. *speaking as a teacher*: the role the claim is made in. The page `tone-marks.md` already teaches the step from `/h/` to `/th/`: `hagebem` is *walks clearly*, and `thagebem` is *to be clear*. So `hwozeduyol` *walks as a teacher* gives `thwozeduyol` *speaking as a teacher*. Nothing speaks against it.
2. *according to a teacher*: the claim comes from one. But a source is a `bl-` word after a channel (`thebam blwozebebul`, *a doctor says*), and unmarked `/th/` is the speaker's own mind.

**Best:** *speaking as a teacher*. Examples:

- `thwozebebul zazozon gadamum.` "Speaking as a doctor: Azozon is burned out."
- `thwuozebebul zazozon gadamum.` "I'm not speaking as a doctor here: Azozon is burned out."
- `thwezeduyol blalazun zalazun gadamul.` "Speaking as Alazun's teacher: Alazun is tired."
- `thwuzayebel zazozon vowurol.` "Speaking as someone who saw it: Azozon walks."

Today there is no short way. You can say *I'm telling you this as myself* with a verb of telling (`zuwen vezuyothuol bawan.`), then the claim in another sentence. The form serves honest claims: it tells the listener which hat you wear, and `thwuo-` is the everyday warning *this is not professional advice*.

**Clashes:** `hwozebebul zazozon gadamum.` says that Azozon, not the speaker, is in the role. One sound apart, but the same pair as `hagebem` and `thagebem`. `thwuzayebel` does not replace `thugem` *I see it*: the first names who you are, the second how you know. The holder form (`theyomalazun`) puts a name inside the word, so the shapes differ. The cluster `thw` is new at the start of a word. `design-decisions.md#pointers-in-a-seam` counts it as a cost in the middle of a word.

**Rating:** strong, because two taught pairs (`hagebem` / `thagebem` and `zwozeduyol` / `hwozeduyol`) meet here and give one answer.

## The same way, reason or amount

**Forms:** `hwuhowuror`, `hwuthowuror`, `hwuwowuror` (*untaught*: entry `reserved.contentPartCompound` lists only the `-l` form, and the parser refuses these for the same reason)

**Today:** Rejected (`roleCompoundSlot`).

**Parts:** After the reach vowel, `h` is *how*, `th` is *the reason*, `w` is *how much*. With `-r` the word means that quality of the walk already mentioned, and it works as a noun today: `dwuhowuror`, `dwuthowuror`, `dwuwowuror`. `/h/` says how the action goes, and the pages already say that manner, reason and extent words sit there (`role-parts.md#content-of-the-event`).

**Meanings considered:**
1. *in the way, for the reason, to the amount of that walk*: English *the same way*, *for the same reason*, *as much*. It follows with no extra step.
2. *by that walk*: but this is `howuror` *by doing so*, which has no part letter.

**Best:** *the same way*, *for the same reason*, *as much*. Examples:

- `zazozon vowurol. zalazun vudurol hwuhowuror.` "Azozon walks. Alazun dances the same way."
- `zazozon vowurol. zalazun veruvol hwuthowuror.` "Azozon walks. Alazun runs for the same reason."
- `zazozon vowurol. zalazun vudurol hwuwowuror.` "Azozon walks. Alazun dances as much."

Today you say `hewem blwuher` *like the way it was done*, `thahum blwuther` *because of the reason for it*, and `hewem blwuwer` *like how much it was*. The new words also name the act, so they can reach past a later sentence, which `blwuher` cannot. After `zazozon vozuyel. zalazun vowurol.` the word `hwuhozuyer` still means *the way Azozon sang*. The live way to say that is the longer `hewem blwuhozuyer`.

**Clashes:** `howuror` is *by doing so*. `hwuzowuror` is *as the one walking*. `hugowur` resumes a manner word that was said (*that way*), while `hwuhowuror` works when no manner was named. A closed word list also reads well: `hwuhowuror hal` would be *only in that way*, as `hwozebebul hal` is *only as a doctor*.

**Rating:** strong, because both halves of the word are taught and English says all three every day.

## As usual

**Forms:** `hwohowurol` (*untaught*: the same kind of word as entry `reserved.contentPartCompound`, with another reach vowel)

**Today:** Rejected (`roleCompoundSlot`).

**Parts:** `dwohowurol` is *someone's usual way of walking* on the page. `/h/` says how the action goes.

**Meanings considered:**
1. *in one's usual way of walking*: the `/h/` form of the word on the page. With the same verb it is English *as usual*.
2. *usually walks*: how often, not how. But that is a restrictor's work (`huam`), and the part letter `h` says manner.

**Best:** *the way one usually does it*. Example: `zazozon vowurol hwohowurol.` "Azozon walks the way Azozon usually walks." Another: `zalazun vezuyol hwohezuyol.` "Alazun talks the way Alazun usually talks." Today the nearest is `hewem blwohowurol` *like someone's usual way of walking*.

**Clashes:** *Whose usual way?* The doer's is the natural reading, and the page's *someone's* leaves it open. `huam` is about times. `zon` *X first, as usual* is a fixed phrase about ranking.

**Rating:** strong, because the page already gives the meaning of the noun, and only the slot is new.

## Me in my role, me off duty

**Forms:** `zuwethon`, `zuwethuon`, `zawathon`, `zawathuon`, `zayathon` and the same on `/d/` and `/b/` (*untaught*: entry `reserved.labelReachStem` lists only `zuwethun`, and the row refuses every reach vowel)

**Today:** Rejected (`labelReachStem`): *a special pronoun is neither an event nor a label*.

**Parts:** `uwe` + `-n` is *I*, `awa` + `-n` is *you*. `tho` is a practiced role. `thuo` is *as themselves, not in that role*, as in `zuwen vezuyothuol bawan.` "I'm telling you this as myself, not in my role." A word that only points at a person can already take these vowels: after *Azozon teaches*, `zwozer` is *Azozon as a teacher* (`role-parts.md#reach`).

**Meanings considered:**
1. *me in my role* and *me as myself, off duty*: the person stays the same, and the vowel says which side of them is meant. This is what `zwozer` does.
2. *someone who practices being the speaker*: what the vowel does on a common noun. It makes little sense of a person who is simply *I*.

**Best:** *me in my role*, *me as myself*. Examples:

- `zuwen dawathon vegowom.` "I trust you in your role."
- `zuwen dawathuon vegowom.` "I trust you as a person, apart from your role."
- `zuwethuon dawan vebal.` "I hear you as myself, off duty."

Today the vowel must go on the verb (`vezuyothuol`), and there it covers only the act of the one in `/z/`. There is no short way to put it on *you*. The form serves fair judgment: a complaint about someone's work need not be a complaint about them.

**Clashes:** With a named role, `hwozeduyol` is clearer, since `zuwethon` does not say which role. `zuwethol` with `-l` is an ordinary word built on *microphone*, so the ending alone separates them, as it does for `zuwen` and `zuwel`. The page `label-seams.md#reach-vowels` says plainly that these pronouns take no reach, so the rule would have to change.

**Rating:** strong, because the page's own gloss of `thuo` is *as myself*, and `zwozer` shows the pattern on a word that points at a person.

## A doctor!

**Forms:** `ywozebebul`, `ywozebebum` (*untaught*: the row `roleCompoundSlot` lists them as refused)

**Today:** Rejected. Under `/y/` a role compound takes only `-n` or `-r`, which call someone.

**Parts:** Under `/y/`, `-n` calls and `-l` reacts: `yagayun` calls the guard over, and `yagayul` is *Guard!* shouted as an alarm. `wo` + `z` + the root of *pill* is *a doctor*, the one who treats (`ywozebebun` calls one).

**Meanings considered:**
1. *A doctor!*: a shout at seeing one, or at finding that someone is one. It is the taught pair with a longer word.
2. *Get a doctor!*: a request. But a request takes `yol`, and `yagayul` asks for nothing.

**Best:** *A doctor!* Example: `ywozebebul. yol zawan vezohul.` "A doctor! Stop." Today only a plain root can do this, as `yagayul` does, and *doctor* is a role compound.

**Clashes:** `ywozebebun` calls the doctor. Only the ending differs, as in the taught pair.

**Rating:** strong, because the pair `yagayun` / `yagayul` is taught and this is the same step.

## The way one walks

**Forms:** `hwuhowurol`, `zazozon vowurol hwuhowurol.` (entry `reserved.contentPartCompound`); also `hwahowurol`

**Today:** Rejected (`roleCompoundSlot`). The advice is to use `howurol`.

**Parts:** `dwuhowurol` is *a way of walking*, and `dwahowurol` *a walking style*. `/h/` says how the action goes, as `hadurom` *hastily* does.

**Meanings considered:**
1. *in a way of walking, the way one walks*: the thing the noun names, used as a manner. Nobody has to be walking.
2. *while walking* or *by walking*: this is the plain act on `/h/`, `howurol`.

**Best:** *the way one walks*. Example: `zazozon vozuyel hwuhezuyol.` "Azozon sings the way one talks." With reach `a`: `zazozon vudurol hwahowurol.` "Azozon dances in a walking style." Today you say `hewem blezuyol` *like talking*, which leaves open what the likeness is in.

**Clashes:** `hezuyol` puts talk itself in the singing, and `hwuhezuyol` only its manner. `hwuzezuyol` is *as one who tells*: one letter away, with a part letter that names a person. The entry's own sentence, *walks in a way of walking*, says nothing, because the verb and the stem are the same act. That comes from the sentence and not from the form.

**Rating:** strong, because it is the page's noun moved to the manner slot, and it says something `howurol` does not.

## As a teacher, about one quality

**Forms:** `wwuzeduyol`, `zazozon vowurol wwuzeduyol.` (entry `reserved.roleCompoundSlot`); also `wwozeduyol`, `wwuozeduyol`, `wwodebebul`

**Today:** Rejected (`roleCompoundSlot`). In the entry's sentence `/w/` also has nothing after it to describe, so that sentence would stay wrong.

**Parts:** `/w/` is a detail on the next describing word: `welazem gonumul` is *very angry*. `hwozeduyol` is *as a teacher*. `hal` and `wal` show what moving from `/h/` to `/w/` does: the first limits the whole sentence, the second only the next label.

**Meanings considered:**
1. *angry in the role of a teacher*: *as a teacher*, held to one quality.
2. *angry for a teacher*, measured against teachers: English uses nearly the same words, and `/w/` is where degrees go. No page has this meaning for any form.
3. *as angry as a teacher*: this is taken by `wewem blwozeduyol gonumul`.

**Best:** *in the role of a teacher*. Example: `zalazun wwozeduyol gugowul wwozozuyel gonumul gal.` "Alazun is quiet as a teacher and angry as a singer." Today one quality can be limited with `hwozeduyol` over the whole sentence, but two qualities with two roles need two sentences. The form serves bias awareness: the label stays with the role, not with the person.

**Clashes:** `wozeduyol` with one `w` reads as an ordinary word, though the lexicon has no such root. In speech the doubled `w` is hard to hear. The design notes already count a word opening on `ww` as a cost (`design-decisions.md#pointer-and-number-letters`).

**Rating:** possible, because `hal` / `wal` points to the first meaning, but *for a teacher* is a real second guess and `ww` is hard to say.

## Doing the teacher's part

**Forms:** `vwuzeduyol`, `zazozon vwuzeduyol.` (entry `reserved.roleCompoundSlot`); also `vwozeduyol`, `vwodebebul`

**Today:** Rejected (`roleCompoundSlot`). The advice is to use the verb itself.

**Parts:** `/v/` is what happens. A person word made into a verb is what that person does: `zagayul` *a guard*, `vagayul` *to guard*. `zwozeduyol` is *a teacher*.

**Meanings considered:**
1. *do the teacher's part, fill the role*: the act is being in that place.
2. *teach*: undoing the compound. It is what a listener gets first from `vwuzeduyol`, and `veduyol` already says it.
3. *treat someone as a teacher*, when there is a `/d/` word: possible in English, but nothing in the parts says *treat*.

**Best:** *do the teacher's part*. Example: `zahelan vwozeduyol hanurul.` "Ahelan fills in as the teacher at night." The other part letters are clearer, since there the act is not the stem: `zuwen vwodebebul.` "I'll be the patient." Today you say `gwozeduyol` (*is a teacher*), `gwaozeduyol` (*is playing the teacher*) or `veduyothol` (*teaches as a practice*).

**Clashes:** `veduyothol` is very near in meaning. The difference is that `vwozeduyol` promises the role, and not that any teaching gets done. With `u` even that is thin: *does the part of the one teaching this time* is almost *teaches*. The cluster `vw` is new and hard to say.

**Rating:** possible, because English *to doctor* and *to parent* lead there, but *teach* is a close rival, above all with `u`.

## Me this time, the usual me

**Forms:** `zuwethun`, `zuwethun gelazem.`, `zuwethun vowurol.` (entry `reserved.labelReachStem`); also `zuwethan`, `zawathun`, `zawathan`, `zayathun`

**Today:** Rejected (`labelReachStem`).

**Parts:** `thu` is this episode (`gonumuthul` *angry this time*), and `tha` is a type across scenes (`gonumuthal` *an angry type*). `uwen` is *I*.

**Meanings considered:**
1. *me as I am this time*, *me as I generally am*: one side of the person, as `zwozer` picks one side.
2. *the one speaking just now*: the label *speaker* holds for this turn only. This is how a reach works on a common noun: `zuwethul` is *something serving as a microphone*. But `uwen` already changes hands each turn, so the vowel would add nothing.

**Best:** *me as I am this time*, *the usual me*. Examples: `zuwethun gonumul.` "The me of right now is angry." `zuwethan gugowul.` "The usual me is quiet." Today you put the vowel on the quality: `zuwen gonumuthul.` "I'm angry this time." The new form is a second way, and it differs a little: it says that the feeling belongs to a moment of you, not to all of you. That is a known help in stepping back from a feeling.

**Clashes:** On a name the parser takes the same vowel today, and the noun rule would make `zazozothun` *someone acting as Azozon this time*. A learner who starts there expects *someone acting as me*. The two would need one stated rule: on a word that points at one person, reach picks a side of them. `zuwethum` ends one letter away and is a word built on *performance*. Sake words such as `thawetham` never sit in `/z/`, `/d/` or `/b/`, so `zawathan` meets none of them.

**Rating:** possible, because the first meaning is natural, but the noun rule gives a second one that must be ruled out.

## The me I am becoming

**Forms:** `zuwethoen`, `zawathoen` (*untaught*, refused by the same row)

**Today:** Rejected (`labelReachStem`).

**Parts:** `thoe` is moving toward the role: `gwoezeduyol` is *is becoming a teacher*. `uwen` is *I*.

**Meanings considered:**
1. *the me I am becoming*: the person seen in the direction they are moving.
2. *someone becoming the speaker*, *next to talk*: the noun rule again. It is odd, but not impossible in a meeting.

**Best:** *the me I am becoming*. Example: `zuwen dawathoen vayebel.` "I see the you that you are becoming." Today there is no short way. It serves encouragement and authentic choice.

**Clashes:** The parser takes `dazozothoen` on a name with no taught meaning. `zawathon` *you in your role* is one vowel away.

**Rating:** possible, because *becoming* is taught for this pair, but the listener has to add *what* you are becoming.

## Us, as this pair

**Forms:** `zayathen`, `zuwethen`, `zawathen` (*untaught*, refused by the same row)

**Today:** Rejected (`labelReachStem`).

**Parts:** `the` is true in one relationship: `gulayethem blalazun` is *a stranger to Alazun*. `ayan` is *you and I together*.

**Meanings considered:**
1. *us in this relationship*: `ayan` already holds the two people, so the pair is clear.
2. *me as I am with someone*: for `zuwethen` the other person is not named. A noun takes no `bl-` word, so `zuwethen blalazun` would break that rule.

**Best:** *us, as this pair*. Example: `zayathen gugowul.` "The two of us together are quiet." Today you say `zayan gugowuthel.` with the vowel on the quality.

**Clashes:** `zayatham` with `-m` is live and means *co-participation, as a type*. The ending and one vowel separate them.

**Rating:** possible for *we*. For *I* and *you* alone it is weaker, since the other person cannot be named.

## In the state it left them

**Forms:** `hwuguguyol`, `hwugabuvur` (*untaught*: the row's rule covers them, and it lists only `hwuhowurol`)

**Today:** Rejected (`roleCompoundSlot`).

**Parts:** The part letter `g` is *the state it leaves its participant in*: `dwuguguyol` is *how cooked it is*. `/h/` already holds state words (`role-parts.md#content-of-the-event`).

**Meanings considered:**
1. *in the state that the act leaves*: English *walks home beaten*, *served cooked*.
2. *so as to leave it cooked*, the result of this act: English *cook it through*. The stem would then be the result and not something earlier.

**Best:** *in the state the act leaves*. Example: `zazozon dalazun vabuvul. zalazun vowurol hwugabuvur.` "Azozon punches Alazun. Alazun walks in the state the punch left them in." Today you say `al blwuger` *in the state it left them in*, or `hwudabuvur` *as the one punched*.

**Clashes:** `hwudabuvur` has the part letter `d` in place of `g`. It is near in meaning, but it names the part played, not the state. With `-l` and two people in the sentence it is open whose state is meant.

**Rating:** possible, because with `-r` the meaning is plain, but with `-l` the result reading competes.

## As a result of walking

**Forms:** `hwuxowurol`, `hwuxowuror` (*untaught*, refused by the same rule)

**Today:** Rejected (`roleCompoundSlot`).

**Parts:** The part letter `x` is *what followed from it*: `dwuxowurol` is *what comes of walking*. On `/h/` a role compound reads *as* (`hwozeduyol` *as a teacher*).

**Meanings considered:**
1. *as what comes of walking*: this event is the result.
2. *with what comes of walking*: this event brings those results along. It turns cause and result around.

**Best:** *as a result of walking*. Example: `zazozon vowurol. zazozor gadamul hwuxowuror.` "Azozon walks. Azozon is tired as a result." Today you say `thahum blowuror` *because of that walk*, or open the next sentence with `xahom` *therefore*.

**Clashes:** `thahum` explains why the claim holds, and this word only places the event as the outcome. The second meaning points the other way, so the rule must be stated.

**Rating:** possible, because *as* leads to the first meaning, but the rival reverses it.

## As much as one walks

**Forms:** `hwuwowurol` (*untaught*, refused by the same rule)

**Today:** Rejected (`roleCompoundSlot`).

**Parts:** `dwuwowurol` is *the amount of walking*. `/h/` holds extent words.

**Meanings considered:**
1. *to the amount that walking takes*, *as much as one walks*.
2. *by a certain amount of walking*, as a measure: *lives two walks away*. Nothing in the word gives a number, so this is far off.

**Best:** *as much as one walks*. Example: `zazozon vudurol hwuwowurol.` "Azozon dances as much as people walk." Today: `hewem blwuwowurol`.

**Clashes:** None found. I checked `hwuhowurol` (manner), `haburom` (*sort of*) and `howurol`.

**Rating:** possible, because the parts are clear but *the amount of walking in general* is a vague measure. The `-r` form above is the useful one.

## With a remark about walking

**Forms:** `hwuyowurol`, `hwuyowuror` (*untaught*, refused by the same rule)

**Today:** Rejected (`roleCompoundSlot`).

**Parts:** `dwuyowurol` is *a remark about walking*. A thing that goes along with the act can sit on `/h/`: `zazozon vezohul halamal.` puts a laugh with the stopping.

**Meanings considered:**
1. *with a remark about walking*: the remark goes along with the act.
2. *as a remark about walking*: the act itself is the remark, as in a silent protest.

**Best:** *with a remark about walking*. Example: `zazozon vezohul hwuyowurol.` "Azozon stops, with a remark about walking." Today you need two sentences.

**Clashes:** None found. The second meaning follows the *as* of `hwozeduyol`, so it is a true rival.

**Rating:** possible, because both meanings make sense and only the main verb chooses between them.

## As a reason to walk

**Forms:** `thwuthowurol` (*untaught*: the rule of entry `reserved.roleCompoundSlot` covers it)

**Today:** Rejected (`roleCompoundSlot`).

**Parts:** `dwuthowurol` is *a reason to walk*. `/th/` is how the speaker takes the claim.

**Meanings considered:**
1. *I take this as a reason to walk*: the claim counts for the speaker as a reason.
2. *because there is a reason to walk*: the claim is explained by one. `/th/` also holds *because* (`thahum`), so this is a rival.

**Best:** *as a reason to walk*. Example: `zerulal vezohul thwuthowurol.` "The rain has stopped, which I take as a reason to walk." Today you say `xahom` *therefore* and a second sentence, which claims that the walk follows. The new word only offers the reason and leaves the choice open.

**Clashes:** `thahum blowurol` *because of walking* points the other way.

**Rating:** possible, because it fits *speaking as* above, but *because* is a close second guess in this slot.

## For a reason to walk

**Forms:** `hwuthowurol` (*untaught*, refused by the rule of entry `reserved.contentPartCompound`)

**Today:** Rejected (`roleCompoundSlot`).

**Parts:** `dwuthowurol` is *a reason to walk*. `/h/` says how the action goes.

**Meanings considered:**
1. *for a reason that one walks for*: *runs for a walker's reasons*, such as fresh air.
2. *having a reason to walk*: *gets up with a reason to walk*.

**Best:** *for a reason to walk*. Example: `zazozon veruvol hwuthowurol.` "Azozon runs for the reasons one walks." Today: `thahum blwuthowurol`.

**Clashes:** None found, but reasons usually sit on `/th/`.

**Rating:** weak, because a general *reason to walk* seldom explains another act. With `-r`, *for the same reason*, the word is strong (see above).

## Me, with the other vowel pairs

**Forms:** `zuwethaen`, `zuwethaon`, `zuwethuan`, `zuwethuen` (*untaught*, refused by the row `reserved.labelReachStem`)

**Today:** Rejected (`labelReachStem`).

**Parts:** `thae` is *the situation, not the person*. `thao` is *using the role for a purpose*. `thua` is *a type, except this time*. `thue` is *a type, except with this person*.

**Meanings considered:**
1. *me under the circumstances*, *me put on for a purpose*, *the usual me, which this is not*, *the usual me, except with someone*.
2. For `thae`, *not me, but the situation*. The label on the word is *me*, so the pair would take away the very person the word names.

**Best:** The first set. Example: `zuwethuan gonumul.` "I'm angry, which is not the usual me." Today `zuwen gonumuthael.` "I'm angry, but it's the situation" is clearer.

**Clashes:** `zuwethuan` can be heard as *the me who is there every time but now*, which cannot be the one who is angry now.

**Rating:** weak, because these pairs qualify a quality, and a person is not one.

## Being myself

**Forms:** `guwethen`, `guwethun`, `huwethun` (*untaught*, refused by the row `reserved.labelReachStem`)

**Today:** Rejected (`labelReachStem`). The words without reach, `guwen` and `huwen`, parse, but no page gives them a meaning.

**Parts:** On `/ɡ/`, `the` takes its other person in a `bl-` word (`gwezeduyol blalazun` *a teacher to Alazun*). A name on `/ɡ/` puts a thing under that name (`zebahel gazozon` *the bed is an Azozon*).

**Meanings considered:**
1. *is myself with Alazun*, *is myself this time*: the English idiom *I'm not myself today*.
2. *is mine* or *goes by my name*: what a name on `/ɡ/` does.

**Best:** *myself with Alazun*. Example: `zuwen guwethen blalazun.` "With Alazun, I am myself." Today there is no short way.

**Clashes:** *X is me* takes `gorel` (`zagayul gorel bluwen.` *the guard is me*), so `zazozon guwethun.` would look like a wrong way to say that.

**Rating:** weak, because it rests on an English idiom and on `guwen`, which has no meaning yet.

## Amount and result, about one quality

**Forms:** `wwuwowuror`, `wwuxowurol` (*untaught*: the rule of entry `reserved.roleCompoundSlot` covers them)

**Today:** Rejected (`roleCompoundSlot`).

**Parts:** `/w/` is a detail on the next describing word. The part letter `w` is *how much*, and `x` is *what followed*.

**Meanings considered:**
1. *tired by the amount of that walk*, *tired as a result of walking*.
2. *very*, for `wwuwowuror`: a degree word is what one expects on `/w/`.

**Best:** The first pair. Example: `zazozon wwuxowurol gadamul vudurol.` "Azozon, tired from walking, dances." Today you need two sentences, since `thahum blowurol` would explain the dancing.

**Clashes:** `welazer` *that degree* resumes a degree word, and it is the simple way to say *that tired*.

**Rating:** weak, because the amount of a walk and the degree of a quality have no common scale, and `ww` is hard to say.

## The other quality parts on the verb, degree and stance letters

**Forms:** `vwuhowurol`, `vwuguguyol`, `vwuthowurol`, `vwuwowurol`, `vwuyowurol`, `vwuxowurol`; `wwuhowurol`, `wwuguguyol`, `wwuthowurol`, `wwuyowurol`; `thwuhowurol`, `thwuguguyol`, `thwuwowurol`, `thwuyowurol`, `thwuxowurol` (*untaught*: the rule of entry `reserved.roleCompoundSlot` covers them)

**Today:** Rejected (`roleCompoundSlot`).

**Parts:** Each names a way, state, reason, amount, remark or result of walking or cooking.

**Meanings considered:**
1. On `/v/`, *be a way of walking*. But a way, an amount or a reason is not something that happens. *Is a way of walking* is already `gwuhowurol`.
2. On `/w/`, *angry in a walking way*. A manner belongs to an act, not to a quality.
3. On `/th/`, *as a remark about walking*. This is the nearest to a meaning, but the topic letter does that work (`xowurol` *about walking*).

**Best:** no good meaning.

**Clashes:** Not checked further, since no meaning is proposed.

**Rating:** none, because a quality of an act is neither an act, nor a degree, nor a stance of the speaker.
