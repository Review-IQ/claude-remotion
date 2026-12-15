---
name: repaxio-character-video
description: Make Repaxio character videos with the Character Bible cast (the R mascot "Repaxio", Ghosted the villain ghost, Maya, Dadi Bindu / Grandma Dot, Mimo the Mime). The cast is animated on a stage next to a phone that shows the real product flow, with ElevenLabs narration, the Reply Chime sound kit and captions, rendered in Remotion at 16:9 and 9:16. Use it for reviewtec-style "how it works" explainers for the landing pages, "Replied!" product demos, Rescue Week / Ghost Hunt Week reels, Ghost Count posts, and new character poses or masters. Use it whenever someone asks for a video, reel, ad or explainer with the Repaxio characters, the R, Ghosted, "Nobody gets ghosted", the Character Bible or "the mascot", even if they don't say "character video". For research-led stock-footage promos without the cast, use repaxio-video-studio instead.
---

# Repaxio character videos

A character video is the cast on one continuous stage: a warm paper backdrop, the characters as cut-out 3D poses
that Remotion animates (enter, squash, bounce, float, deflate), a phone in the middle that shows the real product
flow as crisp UI, a narrator plus short character lines, the sound kit and burned-in captions. Every word on screen is
drawn by Remotion, never by an AI model.

**The cheap-and-good recipe.** Paid AI is used only for assets: a new pose (≈ $0.03), a voice line (≈ $0.08 per
1,000 characters) and, rarely, an AI clip (≈ $0.29). Motion, phone screens, sound and rendering are free and local.
A typical video costs **$0.05–$0.35** plus one music track from the ElevenLabs plan. See [references/models.md](references/models.md) for the models, the prices
and when to use the premium ones.

## Files

| What | Where |
|---|---|
| The cast: voices, poses, launch state | `characters/cast.json` |
| Video scripts (edit these) | `characters/videos/<slug>.json` (register each in `src/characters/registry.tsx`) |
| Locked poses (transparent PNGs) | `public/characters/<actor>/<pose>.png` |
| Sound kit (Reply Chime, Ghost Wobble, …) | `public/characters/sfx/*.wav`, made by `pnpm characters:sfx` |
| Raw generations and masters | `characters/raw/`, `characters/masters/` |
| Renderer | `src/characters/` (`CharacterVideo.tsx`, `timeline.ts`, `components/`) |
| Output | `out/characters/<slug>.mp4`, `<slug>-portrait.mp4`, `.png` thumbnails, `<slug>.srt` |

## Make a video

1. **Pin down the brief.** Format (below), market (`us` texts from a local number; `in` WhatsApp from the business
   number), length, cast. Read the current claims from the ad pages before writing a word:
   `C:\myStuff\Repaxio\repaxio-landing\src\landing\content.us.ts` and `content.in.ts` (price, trial wording,
   "1★ and 2★ reviews never get an automatic reply"). If a claim isn't there or in the app, don't make it.
2. **Check the cast against the launch order** in [references/character-bible.md](references/character-bible.md).
   Until a character has launched (`launched` in `cast.json`), it doesn't appear. On 27 Nov 2026 the owner launched
   Mimo and Maya early for the story videos, so all five may appear; Dadi and Grandma have not launched. Mimo never
   speaks (his one word a year is saved for Ghost Hunt Week).
3. **Write the storyboard and show it before spending anything.** Present it as a table: line by line, who speaks,
   the words, what moves, which phone screen, which sound. Run it through the action test and the guardrails below.
   Wait for a yes. Everything up to here is free; this is the cost gate.
4. **Write the script**, `characters/videos/<slug>.json`. The format is in
   [references/script-format.md](references/script-format.md). Copy `how-it-works-us.json` as the starting point:
   it is the reference "Replied!" explainer. Add the import to `src/characters/registry.tsx`.
5. **Poses.** Use the locked poses in `cast.json` first. If the story needs a new one (a new gesture or expression),
   make it with the master prompt from the bible reference: `pnpm characters:pose …` (FLUX.2 pro, $0.03), look at it,
   then cut it out with `.venv-tools/Scripts/python -I scripts/characters/cutout.py <raw> public/characters/<actor>/<pose>.png`
   (free). Check the result against the character's "three things that never change" before adding it to `cast.json`.
6. **Dry run and stills.** `pnpm characters:build --video <slug> --dry-run` (no voice, estimated timing), then
   `pnpm characters:render --video <slug> --stills 3,12,25,40`. Look at the PNGs in `out/characters/stills/`, landscape
   and portrait: nothing covering the phone's text, captions clear of the cast, no empty stage for more than a beat.
7. **Voice, music, render.** `pnpm characters:build --video <slug>` (speaks only lines that changed; prints the cost),
   `pnpm characters:music --video <slug>` (a bed composed for this video at its exact length, from `musicPrompt`),
   `pnpm characters:build --video <slug>` again (puts the bed in), then `pnpm characters:render --video <slug>`.
   Rendering takes a few minutes per orientation (`concurrency: 1`). A change that alters the length needs new music.
8. **Report**: the two MP4 paths, the thumbnail, the .srt, the length, what it cost this run, and anything you
   couldn't do or chose differently from the storyboard.

## Formats

| Format | Shape | Cast | Ends with |
|---|---|---|---|
| **Story** (`story-us`, `story-in`), reviewtec-style | 16:9, 60–75 s, a 3D shop scene, the camera pushing in on the owner's phone for the steps | Mimo (the owner, the hero), Maya, Ghosted, the R | Maya back with a friend, the end card, the R's Reply Point and the chime |
| **Replied!** (product demo / how it works) | 16:9 + 9:16, 40–60 s | the R (+ Ghosted as the problem) | the R's Reply Point (point, then thumbs-up) and the Reply Chime |
| **Rescue Week reel** (`rescue-week-us`, `-in`) | 9:16 only, 15–20 s, hook in frame one, `punch` lines instead of captions | the R, Ghosted, Maya's texts in a chat thread | the end card and the chime; India adds "Reply karo. Ghost bhagao!" |
| **Ghost Count** (weekly topical) | 1:1 or 9:16 still or 6–10 s | Ghosted, sometimes the R | "Nobody gets ghosted." |
| **Mimo Tries** (from May–Jun 2027) | 9:16, 10 s, no words | Mimo, the R, Ghosted | the R taps Mimo's shoulder; the chime |

What works on social, with the evidence, is in [references/viral-formats.md](references/viral-formats.md): read it
before writing a reel. The renderer does 16:9 and 9:16 from one script (`portrait` overrides per action). For a square, render the
portrait and crop, or add a preset when one is needed.

## The action test (from the bible) and the guardrails

Every video passes all of these before it's shown to anyone:

- **Energy:** something moves or changes every 1–1.5 s; the hook lands in the first second with movement and sound
  together; never fade out quietly. Idle motion is built in; you supply the beats.
- **Ownership:** the owner is the hero. The R drafts; **the owner's tap posts the reply** (the phone's `tap`), then the
  R steps back. Never show Repaxio posting on its own.
- **One tiny action** at the end (start the free trial, reply to one review today).
- **Proof, not features:** show the result (the ghost count drops to 0, "Replied", the customer's review answered).
- **The world's rule:** ghosts exist only where reviews go unanswered, and a reply always beats a ghost.
- **Product truths:** no review-gating ("only happy customers to Google") or incentives for reviews; don't lead with
  "AI"; no free plan, no "no card needed" unless the signup really says so; no refund or money-back wording, ever.
- **Pronunciation:** write the spoken name as "Reppaxio" (`cast.json` maps captions back to "Repaxio"); on-screen
  text stays "Repaxio".
- **Fiction stays fiction:** sample businesses and customers are invented; never a real business, a real review or a
  real person's name next to the cast.

## Music and voices: one that suits each video

Every video gets its own music and voices chosen for it (the owner's rule: no compromise).

- **Voices** live in `cast.json` `voices`: `narrator` (US, Kristen, speed 1.15), `narrator-in` (Ayesha), `r` (Little
  Dude II), `ghosted` (Nib), `maya-us` (Bridgit), `maya-in` (Tarini). Character voices use `eleven_v3`, so lines can
  carry acting tags (`"[smug] Seen. Ignored. Mine."`); captions drop the tags. A script picks a voice per role with
  `"voices": { "narrator": "narrator-in" }`.
- **Choosing a voice:** Claude can't hear audio. Shortlist from the Voice Library by fit and track record, add them
  to the account, list them in `characters/auditions.json`, run `pnpm characters:audition`, and give the owner
  `out/characters/auditions/index.html` to listen and pick. Never use a voice that imitates a famous character.
- **Music:** every script has a `musicPrompt` (instrumental, 120–130 bpm, the video's mood and market, a mischief dip
  where Ghosted rules, a lift at the rescue, a clean final hit). The renderer dips the bed to 35% under every voice
  line. Music comes out of the ElevenLabs plan's credits; regenerate only when the length changes.

## Story videos (the reviewtec technique)

A `scene` is a 3D toy-diorama picture of the place (`pnpm characters:pose --scene …`, FLUX.2 pro; it returns a
square image, and `sceneY` picks the band a 16:9 frame shows). The cast stands in it at frame fractions, the `cam`
pushes in and pulls out on the scene and the cast together, and when the phone comes up the scene dims behind it.
Write the story on the bible's spine (Mimo busy → Maya's review → silence → Ghosted collects → Maya gives up → the R
steps in → the steps on Mimo's phone → Mimo taps Reply → "Replied!" → Ghosted deflates → Maya back with a friend →
end card). Characters stand big (`h` 0.5–0.6) and the camera does the storytelling: a push-in on whoever speaks.

## Changing the look or the cast

- The stage uses the ad pages' look (`src/characters/theme.ts`: paper, ink, Fraunces, Mukta, marigold only on the
  button). Keep the chrome quiet; the cast is the colour.
- Sounds are locked once approved. `pnpm characters:sfx` never overwrites; `--force` only before approval.
- A new character: generate a master with its bible description (the format of the prompts in
  [references/character-bible.md](references/character-bible.md)), cut it out, add it to `cast.json` with `h` and
  `idle`, and keep it out of `launched` until its launch date.
- Need an environment the stage can't give (a real street, a shop interior)? `pnpm characters:animate` makes a 5 s
  image-to-video clip from a pose ($0.29) and the script shows it full-frame with `{ "clip": … }`. Use sparingly; AI
  clips drift and can't render text.
