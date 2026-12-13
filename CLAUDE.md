# Office Ladder: notes for Claude

Read this before doing anything. It's how the owner works, what the story is, and how the code is laid out.

## Who you're working with

The owner (Jacob) designs the game and writes the story. Claude writes all the code. He is not a programmer and is new to GitHub, so explain things in plain words and never assume he knows git, code, or tooling terms.

## Working rules (follow every time)

1. **Talk first, then build.** For new scenes, quests, mechanics or dialogue, propose the text/design first and wait for approval ("okay go", "do it", "yes"). Then build, then test.
2. **Only change what he mentions.** Don't "improve" other things on the side. If you notice a problem elsewhere, mention it, don't fix it unasked.
3. **Always deliver the debug build** (`index.html`, with the debug menu) unless he asks for the official one. Keep `official/index.html` rebuilt and in sync quietly (`python3 build_official.py`).
4. **Keep his wording.** When he writes lines, use them nearly verbatim. Keep the crude humor, swearing and dark jokes. Never PG-ify.
5. **Flag lore contradictions.** If an idea clashes with established story (below), say so before building, with a suggested fix.
6. **Dialogue style:**
   - Actions go in `*asterisks*` (in code: `say('', 'text')` renders as an action, or `'(He leans in.) Line'` inside a spoken line).
   - Hesitant / stuttering speech ("...s-so... many...") is only for **Maybe, Kevin and Ricky**.
   - NPCs get new lines each day; don't repeat a day's lines on another day.
   - Lore is hinted, never announced. Don't spoon-feed quests or explain jokes.
   - Use the person's word for things; avoid "he" in group reaction lines when the subject is unknown (e.g. Tom's emails).
7. **Visuals must be visible.** If something happens, the camera must show it.
8. **Test before delivering.** Play the change in a headless browser (Playwright + Chrome) and check for errors. For climb changes, run the floor checker (below).
9. **Undecided items — don't change unless asked:** replacing the office music, Sunny's arms build-up.

## The story so far

**Tone:** looks light and nostalgic like Earthbound; dark humor and dark undertones underneath; sudden Hotline Miami-style gore.

**The company:** a holding group of **branding, marketing and events agencies**, run by **Sammie** (the CEO). Floor 18 is where all three teams sit. The player is an unpaid intern climbing toward CEO, one chapter per promotion:
Intern → Marketing Associate → Team Lead → Marketing Manager → Head of Marketing → CEO.

**Prologue:** coffee-shop interview with **Susie** (HR, goes off script), then the hiring call. **Mom** texts and calls, proud, never understands the job.

**Chapter 1, Intern (done):** the first week on Floor 18, side quests, the vote and the Reaper, then six months later, **Ladder Day**.

**Ladder Day:** three rounds climbing towers of office furniture: Probation (tutorial), Performance Review, The Final Rung. Host is **Rico** with a megaphone. Six other interns climb their own towers off-screen: **Maybe, Priya, Jin** (left), **Marco, Chad, Ellie** (right). All of them are being tested, same as the player.
- Fixed cast: 7 interns including the player. Round 2 kills 3, Round 3 kills 2; the player and Maybe are the last ones standing.
- Deaths (fixed): Round 2 — **Ellie** (floor 2, short first-time scene), **Jin** (floor 3), **Chad** (floor 4, rushing, "MOVE!"). Round 3 — **Priya** (floor 1, silent), **Marco** (floor 3, about 60% up, cut off mid-joke: "Hey, after this, do you want to—").
- Deaths are fast (about 2–3 seconds of camera cut, reactions as speech bubbles, no dialogue boxes except Ellie's first beat). Each one: the intern tumbles into the shredder, a blood geyser, red flash, screen shake, and blood rains onto the player's climb.
- Surviving interns climb their own towers and are already waiting at the top landing when the player arrives (no teleporting).
- Each death: the camera cuts to them mid-climb; they step onto an unsteady piece (a drawer pulled out too far), it gives way, they fall into the shredder.
- **Maybe** survives. There is no "help Maybe" choice (it was removed on purpose — don't bring it back).
- Ending: door marked "ASSOCIATE", marching band, "Two associates." The player's shoes are red.

**Chapter 2, Marketing Associate:** opens with a backstory cutscene (player not present) in Sammie's office. Sammie smokes a cigar; **Sebion** (Seb's dad, golf obsessed) sits across. Gross sales are the highest ever, but Sammie says the companies under him waste money, so a **merger** is coming with job cuts. He wants a new yacht for his mistress **Mercedez**. Seb ("Sebastian, floor eighteen") is protected because of his dad. Ends on "Send me the list of floors." The music for this scene is the `boss` track.

**Floor 18 cast (Chapter 1):** Sunny, Rico, Gloria (policies, forms), Seb (headset, "bro", nepo hire), Pam (always on a call, chewing), Jessy (calls HR on everyone), Lucky (Jessy's friend), Wool (looks at people weird), Mitch (conspiracies; fish → acai), Tom (asleep until coffee; now replies "+1" to everything), Hayin (id `yahan`; handles Will's email, Will has none), Happy, Molly (plants, on the other side of the world), Mr. Lim (been here since 2009), Leo (donation jar), Kevin and Ricky (hesitant speech), Maybe.

## How the game is built

- **One self-contained file:** `index.html` (~12 MB) holds all code, pixel art and music (base64 audio). It is the source of truth.
- `official/index.html` is generated from it by `build_official.py` (strips the debug menu and test hooks). Never edit the official file by hand.
- Canvas is 320×192, scaled up. Font for tags is a tiny pixel font (`ptxt`); dialogue uses DotGothic16.
- Sections inside `index.html` are marked with `/* ---------- name ---------- */` comments. Key ones: characters, audio, UI (dialogue/choices/phone), office floor, cast lines, side quests, chapter 1 parts 2–5, Chapter 2 cold open, **NEW Ladder Day climb**, music, input, title.
- The older section `/* ---------- Ladder Day: the climb ---------- */` (`ladderClimbOld`, `LD`, `STG`) is the **previous** climb and is no longer used. The live climb is the **NEW Ladder Day climb** section (`NCL` state, `NCE` engine, `ladderClimb()`).
- Dialogue helpers: `say(speaker, 'text |pause |pause')`, `ask(...)`, `choose(...)`. Saves: `snapSave()/restoreSave()` and `autoSave(phase)`.
- Debug hooks (debug build only): `window.OL` and `window.OLT` (`use`, `talk`, `tp`) for automated play-testing.

## The Ladder Day climb (rules — keep them consistent)

Camera faces the wall like Catherine (behind the intern, wall rises away). Real-time, grid-snapped.
- Walk into anything one block high to climb it; step down one; no jumping.
- **Bolted cabinets** (beige, bolts at the feet): never pushed or pulled as a whole, but they **fall** if whatever is under them is taken away (drawers come down with them).
- **Drawers:** face a cabinet, hold **Z + ↓** to pull the drawer out one more space (max **2**), **Z + ↑** to push it in. Pulling moves you back a step; with nothing behind you, you hang from the edge.
  - Out 1: stable. Out 2: unstable, breaks when you step off (one-way). Anything resting on a drawer falls when it breaks.
- **Archive drawers** (cardboard, "ARCHIVE"): the whole unit pulls out, never its drawers. Each Z + ↓ slides it one space toward you, and every archive lined up directly behind it (same height) comes along like a chain. Whatever was stacked above the emptied space drops. Example: stack A3/A2/A1, pull A1 → A2 and A3 drop; pull A1 again → A2 comes out with it, A3 drops to the ground. **Archives can never be pushed back.** A cabinet behind an archive stops the chain.
  - **Sideways drag:** face an archive, hold **Z + ← / →**: you and that one archive move one space sideways together (no chain). Needs an empty space beside it and floor under you; whatever was on top drops into the gap; it falls if dragged off a ledge. Cabinets and racks never drag. Rico teaches it in the Round 2 intro.
- **Floors must make you cross the wall (Rounds 2–3):** the floor checker fails any floor that can be beaten pulling/dragging only inside a 3-column strip ("STRAIGHT CLIMB"). Routes must zig-zag: build up in one area, cross, continue in another.
- Everything except server racks and floor slabs obeys gravity; a falling piece crushes you.
- Hanging: only off the **front** edge. ← → shimmy, ↑ climb, ↓ let go. No side or back hanging; back walls are solid.
- **Shredder** (Rounds 2–3) rises in real time; you die only when its teeth actually touch your feet (as drawn); caught = restart that floor. It drops back below you on each new floor and speeds up when an intern dies.
- **Reset:** R puts the floor back (no undo; the coffee undo was removed). Rounds 2–3 give **5 resets per climb** (shown bottom right); being killed also uses one. With none left, Rico says "Five strikes. From the top." and the climb restarts from floor 1. On that replay the intern deaths still happen, but short: an off-screen voice line ("My lanyard—"), blood rain and shake, no camera cut.
- **No going back:** once you reach a floor slab you can't step, hang or pull your way back off its front edge. This is invisible (no rail is drawn; Jacob didn't want one). Every floor reached is a checkpoint.
- **Probation only:** a background check detects when you've made the floor impossible; Rico stops you, explains why, and resets for free.
- Walls stay flush unless a gap has a purpose. No pieces that don't serve the route.
- **Wall shape (Rounds 2–3): a flat wall with a big open floor in front** (Jacob's "pyramid" idea). Don't build walls that step back into the depth, and don't make walls thicker: the player pulls archives *outward* onto the open floor and builds a pyramid of steps up to the top. Front row: mostly archives, some cabinets and racks as obstacles; back row: bolted cabinets (they stop archive chains, so the back stays full height for the exit). Open floor: Round 2 six to seven rows, Round 3 eight to eleven rows. Heights: Probation short tutorial (4 floors), Performance Review 5 high (4 floors), The Final Rung 8, 9 and 11 high (3 floors), one continuous wall each. Dead ends are fine; that's what resets are for.
- Shredder rate (`NC_FRATE`, per floor): Round 2 .045 / .045 / .025 / .022; Round 3 .02 / .024 / .012; +.006 per death (+.008 extra for Ellie).
- **Three-player test:** `node tools/player_test.js 2` (or 3) times a pro, an intermediate and an amateur player against the shredder on each floor. Target: the intermediate player survives with at least ~40% to spare, and the amateur survives on a second try. Jacob found the shredder too fast when the intermediate only just made it.
- Floors live in `NC_FLOORS` (Probation) and `NC_ROUNDS` (all three rounds) as layer strings: `C` cabinet, `R` server rack (fixed), `B` archive drawer, `.` empty. (Cheap desks were removed.)

**After any change to climb rules or floors:**
```
python3 tools/extract_engine.py
node tools/check_floors.js      # add a round number (0, 1, 2) to check one round
node tools/player_test.js       # shredder timing for pro / intermediate / amateur
```
Every floor must be solvable from any column you can arrive at.

## Delivering a change

1. Edit `index.html`.
2. `python3 build_official.py`
3. Test (headless browser play-through; floor checker for climb changes).
4. Commit and push to `main` with a plain-language message. He's fine with changes going straight to `main`.
5. Tell him what changed in plain words, and point him to the debug build.
