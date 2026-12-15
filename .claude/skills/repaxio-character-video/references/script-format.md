# Script format (`characters/videos/<slug>.json`)

`characters/videos/how-it-works-us.json` is the worked example. Copy it.

```json
{
  "slug": "how-it-works-us",          // output names and the composition ids char-<slug>, char-<slug>-portrait
  "title": "How Repaxio works (US)",
  "captions": true,                   // burned-in captions (an .srt is always written too)
  "tail": 2.2,                        // seconds held after the last line
  "music": { "src": "audio/sample-music.mp3", "volume": 0.07 },   // optional bed, under public/
  "formats": ["portrait"],            // a reel: portrait only (default: both)
  "stage": { "phoneH": 0.56, "phoneTop": 0.19, "punchTop": 0.06, "chipTop": 0.014, "brand": false },  // reel layout
  "voices": { "narrator": "narrator-in" },   // per-video voices: a cast voice name, or a full { id, model, settings }
  "musicPrompt": "Bright, upbeat … 122 BPM …",  "musicVolume": 0.22,   // a bed composed for this video
  "story": { … },                     // what the phone shows (below)
  "lines": [ … ]                      // spoken lines and pauses, in order
}
```

## Lines

```json
{ "voice": "narrator", "say": "Meet {r}Reppaxio. Here's how it {works}works.", "do": { "r": […], "works": {…} } }
{ "voice": "r", "gap": 0.15, "say": "Replied!", "do": { "start": [ … ] } }
{ "wait": 0.8, "do": { "start": [ … ], "end": [ … ] } }
```

- `voice`: a key of `voices` in `characters/cast.json` (`narrator`, `r`, `ghosted`). Default `narrator`.
- `{marker}` in `say` fires on the word right after it. `do` keys are markers, plus `start` and `end`.
- `gap`: silence before the line (default 0.2 s). `volume`: the line's volume (default 1).
- Spell the brand "Reppaxio" when spoken; captions show "Repaxio".

## Actions (one object, or an array of them, per key)

| Action | Example | Notes |
|---|---|---|
| Enter | `{ "actor": "r", "pose": "stride", "enter": "slide-right", "x": 0.84, "y": 0.9, "h": 0.56 }` | `enter`: `pop` `drop` `rise` `slide-left` `slide-right`. `x`, `y` are fractions of the frame (`y` is where the feet are); `h` is the height as a fraction of the frame's shorter side. |
| Change pose | `{ "actor": "r", "pose": "thumbs-up" }` | squashes on the swap |
| Move | `{ "actor": "ghosted", "x": 0.2, "h": 0.4 }` | glides |
| Emote | `{ "actor": "r", "emote": "bounce" }` | `bounce` `wiggle` `flinch` `spin` |
| Exit | `{ "actor": "ghosted", "exit": "deflate" }` | `pop` `deflate` (Ghosted losing) `step-back` (the R's exit) `slide-left` `slide-right` |
| Portrait placement | `"portrait": { "x": 0.5, "y": 0.7, "h": 0.7 }` | on any action with a place; used in the 9:16 render |
| Phone | `{ "phone": "visits", "x": 0.55 }`, `{ "phone": "off" }` | screens: `visits` `notification` `review` `drafted` `replied` `low-star` |
| The owner's tap | `{ "tap": true, "delay": 0.3 }` | on `drafted`: a ring on Post reply, then "Posted" |
| Ghost Count | `{ "ghosts": 9 }`, `{ "ghosts": 0 }` | little ghosts pop in (or deflate) and the "Reviews with no reply" counter follows |
| Chat thread | `{ "phone": "thread" }`, then `{ "bubble": { "from": "us", "text": "Hello? Anyone there?" } }`, `{ "typing": true }` | the phone owner's messages are `us` (right); the header shows `story.threadName` |
| Punch line | `{ "punch": "Day 4. *No reply.*" }`, `{ "punch": null }` | big stamped text for hooks and payoffs; one `*word*` gets the marigold highlight. Reels carry their message here (captions off). |
| Step label | `{ "label": "Step 1 of 3" }`, `{ "label": null }` | top centre |
| Headline | `{ "title": "You approve every reply" }`, `{ "title": null }` | left in landscape, under the phone in portrait. Keep the stage clear for it. |
| End card | `{ "end": { "headline": "Nobody gets ghosted.", "sub": "…", "cta": "Start your free trial", "url": "repaxio.com/us" } }` | stand the R beside it |
| Scene | `{ "scene": "characters/scenes/us-cafe-day.jpg", "sceneY": 0.62 }`, `{ "scene": null }` | story videos: the place behind the cast, cross-faded |
| Camera | `{ "cam": { "zoom": 1.3, "x": 0.63, "y": 0.6, "dur": 1.0 } }` | pushes in on a point of the frame (scene and cast together); `zoom: 1` pulls back |
| Full-frame clip | `{ "clip": "characters/clips/r-walk.mp4" }`, `{ "clip": null }` | from `pnpm characters:animate`; muted |
| Sound | `{ "sfx": "chime" }` | `chime` `wobble` `deflate` `swish` `pop` `tap`. Can sit on any action. |
| Timing | `"delay": 0.3` | seconds after the marker |

Layout that works at 16:9: phone at `x` 0.55, Ghosted on the left (`x` 0.2), the R on the right (`x` 0.84), feet at
`y` 0.9. At 9:16: the phone at the top (automatic), the cast in front of its lower edge (`y` 0.88–0.9, `h` 0.36–0.4).

## Story (the phone's words)

`channel` (`sms` for the US, `whatsapp` for India), `business`, `businessInitials`, `category`, `rating`,
`reviewCount`, `customer`, `customerShort`, `visits` (three `{name, status}`; a status starting "Sends" stays grey),
`request` (the message the customer gets), `reviewLink`, `review`, `draftReply`, `lowStar` (`customer`, `review`,
`note`), `lockTime`, `lockDate`. All invented; match the ad page's sample story for that market.
