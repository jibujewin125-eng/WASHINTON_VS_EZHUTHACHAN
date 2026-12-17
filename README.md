# WASHINGTON_VS_EZHUTHACHAN

**Notebook Showdown** — a single-file HTML5 canvas stickman brawler.

Pick a faction, scribble your way through the notebook, and out-write the other side.
No accounts, no tracking beyond a hashed IP for rate limiting.

## Run it

Open `index.html` in a browser — that's it. It's a static site, no build step
and no server needed to play.

To deploy to Cloudflare Pages:

```bash
npm run deploy     # node build.js && wrangler pages deploy public
```

To run the Pages project locally:

```bash
npm run dev        # node build.js && wrangler pages dev public
```

## The ten stages

| Stage | Title | Boss |
|---|---|---|
| 1 | DOODLE 101 | — |
| 2 | MARGIN SKIRMISH | — |
| 3 | INK & PAPER | — |
| 4 | DETENTION RUSH | — |
| 5 | THE PRO MAX | The rival faction's champion |
| 6 | INTRUDER | Rival boss #1 |
| 7 | THE SECOND RIVAL | Rival boss #2 |
| 8 | THE THIRD RIVAL | Rival boss #3 |
| 9 | THE FOURTH RIVAL | Rival boss #4 |
| 10 | THE TRUE FINAL PAGE | The champion returns, empowered |

Stages 1–4 are unchanged from the original game.

## The eight rival bosses

Whichever faction you pick, you fight the *other* faction's four champions.

**Ezhuthachan bosses** (rivals for a Team Washington player):

- **Kala-Lipi, The Ink-Void Archon** — shadow & void calligraphy magic
- **Agni-Veda, The Ember Scribe** — solar & fire scroll magic
- **Vayu-Kavi, The Tempest Weaver** — storm & lightning tablet magic
- **Sila-Muni, The Obsidian Monolith** — earth & emerald-rune crystal magic

**Washington bosses** (rivals for a Team Ezhuthachan player):

- **General Frost-Star, The Winter Sovereign** — ice & blizzard frost-star magic
- **Commander Blood-Moon, The Crimson Tide** — crimson eclipse magic
- **Admiral Volt-Core, The Storm Patriot** — arcane lightning & energy cannon magic
- **Lord Ashen-Crown, The Phantom Marshal** — spectral emerald-flame magic

Boss health climbs a little every stage, and the bosses get steadily harder to stagger:

| Stage | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|
| Boss HP | 3,700 | 5,000 | 6,800 | 9,100 | 12,200 | 18,300 |
| Stagger window | 6.0s | 3.6s | 2.1s | 0.9s | immune | immune |

## Weapon

- **Levels 1–4 build the volley:** 1, 2, 3, then **4 bullets per trigger pull**. The bullets
  leave in a narrow fan, so close targets take the whole volley while distant targets are
  harder to hit with every bullet.
- **Heat is charged per trigger pull, not per bullet.** A four-bullet volley still adds only
  **1 heat**, so the larger volleys do not make the weapon overheat faster.
- **From level 5 the weapon gains +35% damage per level**, compounding, while keeping the
  four-bullet volley: 26 damage per bullet at levels 1–4, then 35.1 → 47.4 → … → 157.4 at
  level 10.
- **Overheat:** after 100 trigger pulls the weapon locks for 4 seconds. The heat gauge under
  your HP bar shows the round count and warns you before the barrel glows.
- **Headshots vent heat.** Every headshot pulls **10 heat** straight back out of the barrel,
  so **ten headshots wipe the gauge completely** — a sharp shooter never overheats. A green
  `-10 HEAT` floats off the target. Bosses can be headshot too, so aiming high keeps the
  barrel cool.
- **Health is fully restored at every stage clear.** Your HP bar refills before the next
  stage starts, and you also regen slowly after 5 seconds without taking a hit.

## Cover

Each stage is littered with stacked book piles, fragile crates, and **steel crates**.

- Paper and books break in a couple of hits — and enemy fire chews through them fast.
- Steel crates are **indestructible for the player** (your shots clang off) but **bosses
  smash them**. MAGIC BOOM also shatters them, and you can jump on top of one to shoot over it.

## Controls

| Action | Desktop | Mobile |
|---|---|---|
| Move | A / D or arrows | left stick |
| Aim | mouse | auto-aim |
| Fire | click | FIRE button |
| Jump | Space / W | JUMP button |
| MAGIC BOOM | Shift | BOOM button |
| Pause | P / Esc | pause button |

**MAGIC BOOM** is a boss-scale spell: one charge per stage, stacked up to four for the fight.
It deals 12% of a boss's max health and is the only stagger tool — later bosses shrug it off.

## Files

```
index.html                the whole game (HTML + CSS + JS, single file)
manifest.json             PWA manifest
build.js                  copies the two static files into public/
package.json              npm run build / dev / deploy
wrangler.toml             Pages project + optional D1 binding
functions/api/stats.js    optional global stats endpoint (OFF by default)
d1/schema.sql             D1 table for those stats (only needed if enabled)
d1/migrations/            schema migrations for existing databases
PLAN.md                   implementation plan for the 10-stage expansion
```

## Stats

**Global stats are off.** Runs are counted on this device only and nothing is
sent to a server. You do not need a database to play or to host the game.

The optional Cloudflare Pages Function in `functions/api/stats.js` is deployed
but disabled: it returns `503 global_stats_disabled` and never touches D1.

If you ever want global stats:

```bash
# 1. create the table (once)
npx wrangler d1 execute meme-game-stats --file=d1/schema.sql

# 2. already-existing databases only: apply the stage-limit migration
npx wrangler d1 execute meme-game-stats --file=d1/migrations/0002_stages_cleared_10.sql
```

Then in `wrangler.toml` set `STATS_ENABLED = "1"` under `[vars]`, redeploy, and
in `index.html` set `STATS_ENDPOINT = "/api/stats"`.

The API accepts `POST /api/stats` with `{ faction, stages_cleared, victory, score }`
(`stages_cleared` 0–10) and returns the aggregate on `GET /api/stats`.
