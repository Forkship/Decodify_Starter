# Journey of Mimo Tuktuki Khadok — Season One: Operation Meat

## Current continuous Part II contract — 30 December 2026

The authorized campaign is **five Part I chapters followed by one continuous Part II duo runner and a three-phase Lady Don battle of wits**. There are no player-facing Chapters 6–10. A chronological 24-second actual-game montage and reunion lead into the 510-second rooftop/neighbourhood/market/avenue/harbour/rain/night chase, including a 55-second fictional helicopter encounter. Skeleton Tanisha’s shield rescue leads to a cooperative finale and shared meal. Echo Meow, Pounce/Sprint, Slide Punch and Vanish retain their real earned controls. Current implementation and four complete normal-time native-input runs are documented in [PART_02_REPORT.md](PART_02_REPORT.md).

Earlier specifications and verification records below are historical where they conflict with this owner-authorized structure.


## Creative contract
Two cats, one absurdly important meal. Mimo starts in a fictional neighborhood street, reaches a fifth-floor home, obtains legendary meat in a comedic kitchen encounter, and reunites with Tuktuki. They escape toward a fantasy rooftop skyline, descend via impossible cartoon cloud/cushion platforms, reach a fictional street, board a stationary fantasy bus at its stop and arrive at a brick courtyard followed by a lakeside epilogue. Exactly 10 campaign levels, 1–5 solo, 6–10 duo, one authored ending. Future endings are explicitly out of scope, but record choice flags separately from completion. All hazardous-looking sequences are fantastical game-only challenges, not realistic rooftop routes or traffic stunts. No animal cruelty, graphic harm, realistic private access or security layouts. Use consented stylized character likenesses and fictionalize addresses, signage and layouts.

## Character bible
- Mimo: second original cat collage, orange tabby, green collar/bell when appropriate; confident, impatient comic lead. Base move/jump/interact. Unlock Echo Meow after level 1 (activates glowing cartoon switches); Pounce after level 2 (short controlled dash, optional alternate paths, cooldown); Scent Sense after level 4 (highlights authored clues). No real-world evasion instructions.
- Tuktuki/Tuki: first original collage, orange/white markings, white muzzle/chest/paws; precision-minded partner. Joins after level 5 with precise movement and companion interaction; unlock Paw Link after level 6 (paired fictional switches), Cloud Bounce after level 7 (activates special fantasy pads). Both cats should be equally useful. Mimo's movement remains baseline; new abilities are opt-in and introduce no involuntary movement.
- Mota Ifti: use owner-labeled shirt/ID-card image and close-up as design refs; glasses, checked shirt, curly hair. Comic self-appointed mission inspector; stamps puzzle passes, gives absurd commentary. Never reproduce ID details.
- Saiful: owner-labeled first person in group, rhythmic obstacle minigame host. Mota Ifti second, Shaon Gondar third (overenthusiastic sports-themed puzzle host), Tanim Chandu fourth (riddle/prop challenge host). Names are owner-supplied; personas are fictional proposals, not factual descriptions.
- Shukna Tanisha: owner-labeled seated girl in family collage; dry-witted puzzle rival. Avoid body-focused jokes or visual caricature based on nickname.
- Queen Mother: owner-labeled hijab-wearing woman; commanding, funny, affectionate in ending. Boss progress through puzzles, never attacks on humans/cats.
- Gray/white tabby reference: unnamed neighborhood cat, provisional friendly rival called Local Cat until owner names it.
- Darwan Mama: fictional friendly gatekeeper until a consented reference is supplied. Passersby, residents and cats populate scenes with harmless comic reactions. Grumpy cat-chaser is a non-contact comic obstacle only.

## Campaign (timings are provisional targets)
| # | Chapter | Location and hook | Gameplay beats | Encounter/reward |
|---|---|---|---|---|
| 1 | The Smell of Destiny | Daytime neighborhood, market textures, construction backdrop | Move/jump tutorial; crates, toy obstacles, local cat puzzle; scent motes, safe finish | Saiful rhythm challenge; Echo Meow unlock |
| 2 | Darwan Mama's Department | Fictional lobby, checkered tile and marble | Meow on glowing switches; package sorting; short branching paths; checkpoint before encounter | Darwan Mama and Mota Ifti stamp challenge; Pounce unlock |
| 3 | Stairway to Khadok | Lime-green stair-inspired stage, shiny rails as background | Stair-themed platforming, moving toy platforms, Pounce optional shortcuts, collectible challenge | Shaon Gondar sports mini-game; cosmetic ribbon |
| 4 | Lift of Confusion | Brown marble surround, reflective elevator art | Abstract elevator puzzle room, color+symbol sequence, interactive props, clear timing windows | Tanim Chandu riddle, Mota cameo; Scent Sense unlock |
| 5 | Queen Mother's Kingdom | Burgundy curtain living room and warm kitchen | Shukna Tanisha's toy puzzle; scent clues; 3-stage nonviolent boss: matching utensils, rhythm, final puzzle | Queen Mother; legendary meat; Tuki cinematic |
| 6 | Double Trouble | Fictional home interior | Teach switching, follow/wait, paired objectives; calm tutorial after boss | Tanisha returns; Paw Link unlock |
| 7 | The Roof of Destiny | Hazy skyline, transformed into fantasy rooftop dreamscape | Both cats activate paired switches and springy cartoon cloud pads; no real roof geometry; optional skyline collectible | Mota/Saiful cameo as comic announcers; Cloud Bounce unlock |
| 8 | The Great Khadok Descent | Imaginary floating city layers | Safe fantasy bounce platforms and moving lifts; switching, shared meat, checkpoints; no realistic building-to-building path | Shaon/Tanim challenge; duo badge |
| 9 | The Last Bus | Night road inspired by video, lamps, trees, cones purely scenic | Sidewalk festival puzzle, stationary bus stop minigame, gather both cats and meat before boarding | Darwan Mama cameo; bus cutscene |
| 10 | The Grand Khadok Finale | Red brick courtyard at night, landscaped lake epilogue | Celebration carnival combining abilities; Queen Mother final 3-part friendly challenge; no real travel route | Both cats share meal, credits, replay chapter select |

Each level: 15–30s hook, teach in safe space, develop/variation, optional secret, signature challenge, short payoff, transition. Target 4–7 minutes each, roughly 45–70 minutes first play excluding retries, validate by playtest. Level 5 and 10 are peaks; 6 is easier. Main path never requires optional collectibles or boosts.

## Game loop and progression
Discover objective -> experiment -> collect fish tokens -> clear signature challenge -> checkpoint -> finish -> reward and next story beat. Nine Lives as forgiving checkpoint presentation, unlimited retries, no loss of completed chapter. Optional tokens purchase earned, non-monetized cosmetic items only; no random paid rewards. Boosts: Fish Fuel (temporary cosmetic sprint effect or bounded speed buff), Lucky Paw (one recoverable mistake), Scent Spark (hint), Duo Snack (shared optional score bonus). Communicate duration and cooldown by icon/text. Story mode relaxes timing, Normal baseline, Challenge mode optional after completion. No grind to unlock essential moves. Failure restores mission-critical inventory; checkpoints capture both cats, objective flags, puzzle state, active cat, meat holder, boost state and deterministic encounter state. Meat is binary mission item in MVP; no frustrating mandatory decay. Optional score based on mishaps can be added later. No softlocks when companion stuck: safe recovery to authored checkpoint anchor, never across uncleared puzzle gates.

## Duo behavior
Single player switches via remappable control (suggest C; keep Tab for UI focus). AI companion follows, waits at designated anchors, interacts on command; explicit visual active marker and wait/follow indicator. Shared camera with bounded separation and gentle lookahead. Both cats required in goal trigger only after puzzle solved. One meat holder, transfer only via explicit interaction in range; checkpoint stores holder. No online multiplayer or split screen in v1.

## Atmosphere and story
Daylight street -> green stair interior -> gold kitchen -> blue-hour skyline -> nighttime street -> warm courtyard/lake. Ambient crowd silhouettes, birds, fans, curtains, reflections, parallax, unobtrusive loops. Density with intent: each screen has a focal challenge plus ambient life; no clutter masking collision. Story lines short, skippable, subtitled; no insults about real bodies. Sample: Mimo: “Five floors. One meal. Reasonable.” Tuki: “You call this a plan?” Queen Mother: “Khadok committee, dinner is ready.” Ending: Queen Mother reveals a picnic was planned; both cats celebrate and share the stylized meal. Post-credits chapter-select tease, no second ending yet.

## Future ending design
Use versioned campaign progress and optional authored choice flags (helped_local_cat, shared_treat, collected_postcard). Flags may change a single optional line or replay statistic in v1, not the outcome. Future release may map them to authored ending IDs with save migration and explicit selection. No runtime AI-dependent story logic. No mandatory account.
