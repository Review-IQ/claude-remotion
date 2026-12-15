# Guide videos

Narrated tutorials for Repaxio's user guides (Automations, Commerce Connect and Selling in chat), built from the real app screens in
demo mode: a title card, screens with a camera that pans and zooms to what the narration is talking about, numbered
highlights timed to the words, burned-in captions, and a closing card. Voice: ElevenLabs Rachel.

| What | Where |
| --- | --- |
| Narration and highlights (edit these) | `guides/automations.json`, `guides/commerce-connect.json`, `guides/selling-in-chat.json` |
| Composition | `src/guides/` (`GuideVideo.tsx`, `components/`, `camera.ts`); in Studio under **Compositions → Guides** |
| Screen capture | `tools/guide-capture/` (re-uses Review-BE's `docs/user-guides/tools/screenshots`) |
| Build and render | `scripts/guides/build.ts`, `scripts/guides/render.ts` |
| Generated, not committed | `public/guides/<guide>/screens`, `audio`, `manifests` |
| Output | `out/guides/<guide>/<slug>.mp4`, `.png` (thumbnail), `.srt` (captions) |

## After the app changes

1. **Run the app in demo mode** from a Review-BE checkout (a detached worktree is safest), on port 5190:

   ```sh
   git -C C:\myStuff\Review\Review-BE worktree add --detach C:\myStuff\Review\Review-BE-video origin/<branch>
   cmd /c mklink /J C:\myStuff\Review\Review-BE-video\client\node_modules C:\myStuff\Review\Review-BE\client\node_modules
   cd C:\myStuff\Review\Review-BE-video\client
   node node_modules/vite/bin/vite.js --mode demo --port 5190 --strictPort --host 127.0.0.1
   ```

   `node_modules` is shared through the junction, and so is Vite's dependency cache (`node_modules/.vite`). If other
   worktrees run Vite at the same time, give this one its own `cacheDir` (a local `vite.*.config.ts` that merges
   `cacheDir` into `vite.config.ts`, passed with `--config`) so it doesn't rewrite theirs. The config can live outside
   the checkout, for example in a temp folder (it imports the checkout's `vite.config.ts` by its absolute path and
   returns `{ ...base(env), cacheDir }`). If port 5190 is taken by another session, use another port and set
   `SHOTS_ORIGIN` (for example `http://127.0.0.1:5191`) for the capture.

2. **Capture the screens** (Puppeteer from any folder where `npm install puppeteer` ran):

   ```sh
   PUPPETEER_DIR=C:/path/with/puppeteer pnpm guides:capture --review-be C:/myStuff/Review/Review-BE-video automations
   PUPPETEER_DIR=C:/path/with/puppeteer pnpm guides:capture --review-be C:/myStuff/Review/Review-BE-video commerce-connect
   PUPPETEER_DIR=C:/path/with/puppeteer pnpm guides:capture --review-be C:/myStuff/Review/Review-BE-video selling-in-chat
   ```

   **Selling in chat** takes its screens from three of Review-BE's scripts: `whatsapp-selling.mjs` (India),
   `text-to-buy.mjs` (the US; it switches the demo to the US business itself, so one client started without
   `VITE_DEMO_SELLING` serves both) and `automations.mjs`'s `selling` target (the India **Send products** step and its
   Results tiles). Name single targets as `script:target`, for example `whatsapp-selling:card text-to-buy:picker`.
   It needs a Review-BE checkout with the S6 screenshot scripts (`feat/selling-us-text-to-buy` or later).

   This copies Review-BE's own screenshot scripts to a temp folder and patches them there: no pointers are drawn, every
   pointer's box is recorded in a JSON next to the PNG, along with every visible text and its box, and the pictures are
   taken at 3× for sharp zooms. A line starting with `!` means a screen changed: fix the script or the narration.
   Targets named `x-…` (in `extras-automations.mjs`) are screens the written guide doesn't have: the wizard on the
   Appointment reminders template, the builder and results on the Win-back sample, and the filtered Templates tab.

3. **Build** the narration and manifests:

   ```sh
   pnpm guides:build --dry-run          # no ElevenLabs calls: checks every highlight resolves, estimated timings
   pnpm guides:build                    # speaks what changed; everything else comes from the cache
   pnpm guides:build --guide automations --only 04-builder
   ```

   Each scene's narration is cached by a hash of its text and voice settings, so only edited scenes cost ElevenLabs
   characters. The first 16 videos (Automations and Commerce Connect) were about 23,000 characters; the nine Selling in
   chat videos about 10,000. `ELEVENLABS_API_KEY` comes from `.env`.

4. **Check, then render:**

   ```sh
   pnpm guides:render --qa C:/temp/guide-qa      # a still just after every highlight, to look through
   pnpm guides:render                            # all MP4s + thumbnails; or --guide/--only
   pnpm guides:render --portrait --only 01-overview   # 1080×1920 variant (same manifest, tall frame)
   pnpm guides:render --thumbs-only              # only the thumbnails (title card, no captions)
   ```

   Renders are stills plus audio, so they run with 8 workers (`RENDER_CONCURRENCY`); a 2-minute video takes about
   5 minutes. Each MP4's audio is normalised to -16 LUFS.

## Writing narration

Each scene in `guides/<guide>.json` is a title card, a screen or a closing card. A screen scene names a captured
screen and says its narration with `{markers}` where the highlights should appear:

```json
{
  "screen": "xw-1-locations",
  "label": "Step 1 of 7 · Locations",
  "say": "First, choose where it runs. {1} All locations includes branches you add later. {4 click} Then select Continue."
}
```

- `{2}` is the guide's numbered pointer 2 on that screen. `{name}` is a region from the scene's or the guide's
  `regions`: `[x, y, w, h]` in the screen's CSS pixels, or `{ "t": "On-screen text" }` (add `"card": true` for the card
  it sits in, `"grow"`, `"x": [left, right]`, `"nth"`).
- `{1+2}` draws one box round both; `{1 2}` draws two. `{full}` pulls back to the whole screen.
- `click` adds a cursor click, `nobox` moves the camera without a box, `wide` / `close` zoom less or more,
  `in:name` frames `name` while boxing the target.
- Box numbers are counted per scene in the order they appear.

Locked conventions (see `.claude/skills/repaxio-video-studio`): write the spoken name as **Reppaxio** (captions show
Repaxio via `captionFixups`); plain, warm, short sentences from the owner's side; describe only what the screen shows;
no review-gating or reward-for-review wording, don't lead with "AI-native", no promises the product doesn't keep. The
demo's "Review request" sample routes by rating, so the videos use the Appointment reminders and Win-back samples
instead, and skip the Commerce Connect builder card that shows the review routing.
