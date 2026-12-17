# Notebook Showdown — Expansion Plan (IMPLEMENTED)

Single-file game: `index.html`. Backend stats: `functions/stats.js`.
Status: **all four requests implemented and verified in a headless browser (Chromium).**

## 1. More levels (up to 10) + new bosses  ✅
- `FINAL_STAGE` 5 -> **10**.
- Stages 1-4 (idx 0-3): normal enemy stages — enemy roster/HP untouched.
- Stage 5 (idx 4): original champion boss (`THE PRO MAX`).
- Stages 6-9 (idx 5-8): NEW rival bosses, one per stage, picked by the player's faction.
  - Player = Ezhuthachan -> rivals are the WASHINGTON bosses:
    - S6 frost  (General Frost-Star, The Winter Sovereign) — Ice & blizzard frost-star magic
    - S7 blood  (Commander Blood-Moon, The Crimson Tide) — Crimson eclipse magic
    - S8 volt   (Admiral Volt-Core, The Storm Patriot) — Arcane lightning & energy cannon magic
    - S9 ashen  (Lord Ashen-Crown, The Phantom Marshal) — Spectral emerald-flame magic
  - Player = Washington -> rivals are the EZHUTHACHAN bosses:
    - S6 kala   (Kala-Lipi, The Ink-Void Archon) — Shadow & void calligraphy magic
    - S7 agni   (Agni-Veda, The Ember Scribe) — Solar & fire scroll magic
    - S8 vayu   (Vayu-Kavi, The Tempest Weaver) — Storm & lightning tablet magic
    - S9 sila   (Sila-Muni, The Obsidian Monolith) — Earth & emerald-rune crystal magic
- Stage 10 (idx 9): TRUE FINAL PAGE — the original faction leader returns as `PRO MAX — TRUE FORM`.
  Only 4 new bosses exist per faction, so stage 10 is the empowered original finale.
- The supplied `BossArt` module was embedded verbatim in its own `<script>` block ahead of the
  game script. Bosses render via `BossArt.draw` (not `drawFighter`) and their shots use
  `BossArt.shot` as `kind:"magic"` bullets.
- Boss banner shows the full name + the magic flavour line.

### Boss HP scaling (little by little)
`ETYPES.boss.hp = 500`, multiplied by `STAGES[i].bossHp`:
| stage | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|
| boss HP | 3,700 | 5,000 | 6,800 | 9,100 | 12,200 | 18,300 |
| raw TTK (sage) | 11.1s | 12.0s | 13.0s | 13.9s | 15.0s | 17.9s |

### Progressive dizziness immunity (MAGIC BOOM stagger)
`STAGES[i].bossDizzy` scales the stagger window (base 6s):
| stage | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|
| multiplier | 1.00 | 0.60 | 0.35 | 0.15 | 0 (immune) | 0 (immune) |
| stagger | 6.0s | 3.6s | 2.1s | 0.9s | immune | immune |
- Immune bosses show `DIZZY IMMUNE` in the boss bar and take damage without being staggered.
- The boss bar also shows `DIZZY RESISTANT · NN% stagger` for the partial tiers.

## 2. Weapon balance: volley through level 4, then +35% damage  ✅
- **Levels 1–4 add one bullet per trigger pull each:** `volleyCount(level)` returns
  1, 2, 3, 4 and then stays at 4 for levels 5–10.
- **Heat is per trigger pull, not per projectile.** `fire()` increments `player.shots`
  exactly once before creating the fan, so a level 4 volley costs the same 1 heat as a
  level 1 shot. The 100-round overheat is therefore unchanged.
- Bullets use a narrow 0.05 radian fan. A close target can take the full volley, while
  spread over distance prevents every bullet reliably stacking on one far target.
- **Levels 5–10 gain +35% damage per level**, compounding:
  `damageMultiplier(level) = 1.35^max(0, level-4)`.
  Damage per bullet: L1–4 = 26, L5 = 35.1, L6 = 47.4, L7 = 64.0, L8 = 86.4,
  L9 = 116.6, L10 = 157.4.
- Upgrade cards describe the actual upgrade: volley size for levels 2–4, and the damage
  multiplier plus per-bullet damage for levels 5–10.
- Fire rate is fixed per faction (sage 0.19s, general 0.22s); tiers affect volley size
  and damage, not the trigger cadence.

## 3. Weapon overheat: 100 rounds -> 4 second cool off  ✅
- Every fired round increments `player.shots`; at 100 the weapon locks for 4s and the
  counter resets to 0. Firing is fully blocked while locked (mouse and touch).
- New HUD gauge under the HP bar (`#heatHud`): round counter, amber `HEAT HOT` at 70%,
  red `OVERHEATED 3.8s` with a pulse, `role="meter"` + `aria-valuenow`, and a visually
  hidden `aria-live` region announcing overheat and cooldown.
- The mobile FIRE button dims while overheated. MAGIC BOOM still works while overheated.

## 4. More cover + indestructible metal boxes  ✅
- All 10 stages now have denser layouts (5-7 pieces each) with taller **stacked book
  piles** (2-3 spines drawn per pile), fragile crates, and **steel crates**.
- Steel crate rules:
  - Player shots are blocked (`CLANG!`) and deal **zero** damage — never destroyed by the player.
  - Regular enemy shots are blocked too; steel survives.
  - **Boss** shots and boss charges smash it; **MAGIC BOOM** also shatters it, so a lane
    can always be opened. The player can also jump on top of a steel crate to shoot over it.
- Paper/books cover breaks in 2 player hits and is chewed through fast by enemy fire.
- Bosses no longer ignore cover (`pierceCover` now only applies to elites).

## 6. Full health restore on every stage clear  ✅
- `stageClear()` now sets `player.hp = player.maxHp` and clears `hurtT`, so the player
  always starts the next stage at full health. The HP bar is refreshed immediately.
- Feedback: a green `FULL HEALTH!` floating text plus a small heal burst near the player,
  and a `HEALTH FULLY RESTORED` line on the stage-clear upgrade card (or
  `HEALTH FULL - READY FOR THE NEXT PAGE` if the player was already at full health).
- The existing passive regen (8 HP/s after 5s without damage) is untouched, as is the
  final-stage victory path.

## 7. Headshots vent weapon heat  ✅
- Every headshot removes **10 heat** (`HEADSHOT_COOL = 10`) from the barrel:
  `player.shots = max(0, player.shots - 10)`. Ten headshots therefore wipe a full
  100 heat bar, so a player who aims well never trips the overheat lock.
- `ventHeatOnHeadshot(e)` is called from the bullet/enemy collision branch, so it works
  on regular enemies **and** on bosses (the boss head is the top 28% of its hitbox).
- A headshot that lands while the weapon is already overheat-locked also shortens the
  remaining wait by 10% of the 4s lock (0.4s), keeping "heat" a single coherent resource.
- Feedback: a green `-10 HEAT` floating text on every venting headshot. When the gauge
  empties completely there is **no banner and no toast** — only a short quiet chime, so
  the mechanic never spams the screen.
- The heat gauge is driven by `player.shots`, so it drains in real time as the bar
  animates down. The 100-round overheat itself is unchanged when no headshots are landed.

## 5. Flow / copy / backend  ✅
- Welcome note: `10 stages · 8 rival bosses`.
- How-to explains the level 1–4 volley, +35% damage from level 5 onward, per-trigger heat,
  headshot venting, full-health stage clears and the steel crates.
- Win / defeat / share text / result card all use `FINAL_STAGE` (10).
- `functions/api/stats.js`: `stages_cleared` accepts 0..10; `completed` counts `>= 10`.
- Killing a **non-final** boss now shows the stage-clear screen instead of ending the run
  (previously any boss death called `endGame(true)` — that would have ended the run at stage 6).
  Only the stage 10 boss triggers the victory.
- `nextStage()` is guarded so it can never run past stage 10.

## Verification (headless Chromium, 1280x720 and 390x844)
- No console/page errors across all suites.
- Both faction rosters confirmed (Ezhuthachan -> frost/blood/volt/ashen,
  Washington -> kala/agni/vayu/sila).
- Overheat: triggers at 100, blocks fire, clears after 4s, HUD + live region update.
- Steel: player blocked + undamaged, grunt blocked, boss shot destroys, boss contact destroys.
- Boss stage -> stage clear -> next stage -> tier 7 confirmed; final boss -> VICTORY 10/10.
- Stats payload sends `stages_cleared: 10`.
