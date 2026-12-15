# The cast, as the videos need it

Condensed from "The Repaxio Character Bible" (Karthik Chandrashekar, draft v1, 27 Nov 2026). Karthik approves every
character appearance. When the bible changes, update this file and `characters/cast.json`.

**Brand line, never changes:** "Nobody gets ghosted." **Campaign line:** "Don't ghost your customers."
India sign-off (optional): "Reply karo. Ghost bhagao."

**The spine of every story:** Maya speaks (leaves a review) → silence (the owner is busy) → Ghosted appears and
collects it → Dadi / Grandma notices → the R appears, drafts the reply in the owner's voice, **the owner taps Reply**,
the R steps back → poof, Ghosted shrinks and vanishes, Maya comes back with a friend.

## Launch order (who may appear)

| When | Who |
|---|---|
| Dec 2026, Rescue Week | **the R and Ghosted** debut. Maya only as texts, no face. |
| **27 Nov 2026 change** | The owner launched **Mimo and Maya early** for the story videos. Dadi and Grandma still wait. |
| Jan–Feb 2027 | Maya gets a face. The Ghost Count goes weekly. |
| Mar–Apr 2027 | Dadi and Grandma ("Dadi Reads", "Grandma Reads"). |
| May–Jun 2027 | Mimo ("Mimo Tries"). |
| Dec 2027, Ghost Hunt Week #2 | Everyone; Mimo says his first word ("Maya."). |

`launched` in `cast.json` mirrors this; the build warns when a script uses someone who hasn't launched.

## The R ("Repaxio"): the helping hand

- **Never changes:** the capital-R shape with the face in the bowl; oversized **white sneakers with teal soles**; the
  wink. 3D finish has **no cap** (the doodle finish may wear a backwards navy cap).
- **Colours:** body emerald → cyan (#10B981 → #0AB7AD → #06B6D4), navy (#0F172A) noodle arms and legs, white gloves.
- **Lines:** "Replied!" (with a thumbs-up). Credo: "Repaxio replies. Repaxio doesn't argue. Repaxio never ghosts."
- **Gesture, the Reply Point:** points at the camera, flips it into a thumbs-up, winks. **Exit, the Step Back:** after
  the reply goes out, a wink and a thumbs-up, then he steps out of frame and leaves the owner the spotlight.
- **Sound:** the Reply Chime, every time a reply goes out.
- **Never:** posts a reply without the owner's OK, argues with a customer, mocks a bad review, pretends to be the owner.
- **Poses (locked, `public/characters/r/`):** `thumbs-up` (the master), `point`, `stride`.
- **Master prompt (FLUX.2 pro, reference `characters/raw/r-master-c.png`):**
  > A cute 3D toy mascot shaped like a chunky capital letter R, the face is in the round bowl of the R: one big open
  > eye and one winking eye, a wide happy open smile with two front teeth, pink cheeks. The R body is smooth matte
  > soft-touch plastic with a gentle gradient from emerald green (#10B981) at the bottom to teal-cyan (#06B6D4) at the
  > top, rich but not neon. Thin dark navy blue (#0F172A) noodle arms with white cartoon gloves. Two short dark navy
  > noodle legs. Oversized chunky sneakers: pure white uppers, thick teal rubber soles, white laces. No hat, no cap.
  > Pose: …

  Ask for front or three-quarter views; a side view stops reading as an R.

## Ghosted: the villain

- **Never changes:** the 1-star review card on his chest (1 gold star, 4 grey); the pink "NO REPLY" sign; the
  fang-and-tongue grin with one eye winking.
- **Colours:** pale lavender body (#EEF0FF) with a soft violet glow (#A5B4FC), purple tongue (#A78BFA), pink sign
  (#FCA5A5). The only cast member who isn't teal.
- **Lines:** "Seen. Ignored. Mine." On the way out, always a long deflating "Nooooo…".
- **Sound:** the Ghost Wobble when he appears; the Deflate when he loses.
- **The Ghost Count:** the number of ghosts around a business equals its unanswered reviews (`{ "ghosts": n }`).
- **Never:** scares children or customers; haunts a business that replied; appears next to a real business's name.
- **Poses (locked, `public/characters/ghosted/`):** `sign` (the master), `shock` (just before he deflates).
- **Master prompt (FLUX.2 pro, reference `characters/masters/ghosted-original.jpg`):**
  > A cute 3D toy cartoon ghost: a little pale lavender (#EEF0FF) sheet ghost with a soft violet glow, a wavy hem, no
  > feet, floating. On his chest a small white review card showing exactly one gold star followed by four grey stars
  > and two grey lines. A cheeky smug grin with one small fang and a purple tongue sticking out, one eye winking. One
  > stubby arm holds up a small pink (#FCA5A5) sign on a stick that reads NO REPLY in bold dark letters. Cheeky
  > troublemaker, not scary. Pose: …

## Mimo the Mime: the owner, the hero (launched 27 Nov 2026)

- **Never changes:** a white face with a black diamond over each eye; beret and black-and-white stripes with a **teal
  shop apron**; white gloves. White sneakers with teal soles. **He never speaks** (one word a year, at Ghost Hunt
  Week; year one is "Maya." — don't use it before then).
- **Arc in every story:** frozen → handed the words → takes action (his thumb taps Reply) → wins → proud.
- **Poses (`public/characters/mimo/`):** `busy-cafe`, `busy-shop`, `frozen`, `wall` (palms on the invisible wall),
  `tap` (thumb on the phone), `proud`. Some poses drift (black soles on `busy-shop`, a skin-tone face on `proud`):
  regenerate from the prompt below when those matter.
- **Prompt (FLUX.2 pro, reference `characters/raw/mimo-proud.png`):**
  > A cute 3D toy mime shopkeeper character named Mimo: lanky, a fully white painted face with a small black diamond
  > shape over each eye, a small red mouth, a black beret, a black-and-white horizontal striped long-sleeve shirt, a
  > teal (#14B8A6) shop apron with a front pocket, white cartoon gloves, black trousers, chunky white sneakers with
  > bright teal rubber soles. Pose: …

## Maya: the customer (launched 27 Nov 2026)

- Same name in both markets. **US:** brown ponytail, navy denim jacket, white tee. **India:** long dark wavy hair,
  teal kurta. Both: jeans, white sneakers, the teal tote with the swinging gold star, her phone.
- **Lines (locked):** "Hello? Anyone there?" and "Fine. Next time, somewhere else."
- **Poses (`public/characters/maya-us/`, `maya-in/`):** `phone`, `sulk`, `wave`.
- **Prompt (FLUX.2 pro, references `characters/masters/maya-us-original.jpg` / `maya-in-original.jpg`):**
  > A cute 3D toy young woman character named Maya: warm open smile, brown hair in a high ponytail, a navy denim jacket
  > over a white tee, light blue rolled jeans, white sneakers, a big teal (#14B8A6) tote bag on her shoulder with a gold
  > (#FBBF24) star keychain hanging from it, a smartphone in one hand. Pose: …
  (India: "a cute 3D toy young Indian woman … long dark wavy hair, small gold earrings, a teal kurta over light blue
  jeans …")

## Not launched yet (keep for later)

- **Dadi Bindu / Grandma Dot, the conscience:** phone at arm's length, the Glasses Drop. Dadi: grey bun, round glasses
  on a chain, maroon saree (#6B1020) with a gold border, teal cardigan (#0F766E); "Beta, reply kiya?". Grandma: white
  curls, pink cat-eye glasses (#DB2777) on a beaded chain, pearls, lavender cardigan (#C4B5FD), teal-soled sneakers;
  "Honey, did you reply?". They roast silence, never people.

The images in `C:\Users\adnan.syed\Downloads\images` (27 Nov) drift from these rules in places (the R's teal sneakers
and cap, Grandma's round brown glasses, Mimo's skin-tone face and black soles). Regenerate from the descriptions
above, using those images only as references, before any of them launch.
