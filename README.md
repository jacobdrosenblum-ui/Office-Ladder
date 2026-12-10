# Office Ladder

A 2D pixel-art office game. You're an unpaid intern trying to climb the corporate ladder to CEO,
one floor at a time. It looks like Earthbound and plays like it, with dark office humor, sudden
Hotline Miami violence, and a Catherine-style tower climb on Ladder Day.

**Playable now:** Prologue (the interview) and Chapter 1: Intern, through Ladder Day.
The opening scene of Chapter 2 is in too.

## Play it

Open `index.html` in a browser (Chrome works best). Sound is on by default.

| File | What it is |
|---|---|
| `index.html` | **Debug build.** Has a debug menu on the start screen to jump to any scene. |
| `official/index.html` | **Official build.** No debug menu. This is the one to share. |

Each build is a single self-contained file: code, pixel art and music are all inside it.

## Controls

- **Arrows / WASD:** move. Hold **X** or **Shift** to run.
- **Z / Enter / Space:** talk, continue, choose.
- **Saving:** nap on the cot in the office (top right) to save in this browser.

**Ladder Day climb**
- Walk into anything one block high to climb it.
- Face a cabinet, hold **Z + ↓** to pull its drawer out, **Z + ↑** to push it in.
  Out once: safe. Out twice: breaks when you step off. Out three times: breaks fast.
- **Archive boxes** (Round 2+): push and pull them the same way. They need something directly
  under them, so pulling one out from below drops everything above it.
- **Cheap desks** (Round 2+): hold you once, then crumble when you step off.
- At a ledge, **↓** lets you hang. While hanging: **← →** shimmy, **↑** climb, **↓** let go.
- **X:** undo (5 coffees per round). **R:** reset the floor.

## Building

Edit `index.html` (the debug build is the source of truth), then rebuild the official one:

```
python3 build_official.py
```

## Checking the climb

The climb has a solver that uses the game's own rules. After changing floors or climb rules,
check that every floor can still be beaten:

```
python3 tools/extract_engine.py
node tools/check_floors.js
```

To generate new candidate floors for Rounds 2 and 3:

```
node tools/gen_floors.js 1 120    # Round 2 candidates, search for 120 seconds
node tools/gen_floors.js 2 120    # Round 3 candidates
```

## Story so far

- **The company:** a holding group of branding, marketing and events agencies, run by **Sammie**.
  Floor 18 is where all three teams sit.
- **Chapter 1, Intern:** your first week, ending in Ladder Day: three rounds of climbing a tower
  of office furniture while the other interns fall into the shredder.
- **Chapter 2, Marketing Associate:** opens in Sammie's office. A merger is coming.
