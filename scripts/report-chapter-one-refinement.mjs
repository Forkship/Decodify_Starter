import fs from 'node:fs/promises';
const dir='docs/khadok',qa=`${dir}/chapter-one-refinement-qa`;
const read=async file=>JSON.parse(await fs.readFile(`${qa}/${file}.json`,'utf8'));
const [verification,profile,renderer,audio,inspection,audit,preservation]=await Promise.all(['verification','performance','renderer-audit','audio','inspection','production-audit','preservation'].map(read));
const before=JSON.parse(await fs.readFile(`${dir}/chapter-one-refinement-before-qa/performance.json`,'utf8'));
const range=a=>`${Math.min(...a).toFixed(1)}–${Math.max(...a).toFixed(1)}`;
const metrics=[];for(const mobile of [false,true])for(const render of ['canvas','auto']){const a=before.results.filter(s=>s.campaign==='chapter-one'&&s.mobile===mobile&&s.renderer===render),b=profile.results.filter(s=>s.campaign==='chapter-one'&&s.mobile===mobile&&s.renderer===render);metrics.push(`| ${mobile?'Pixel 7 emulation':'Desktop'} | ${render} | ${range(a.map(s=>s.medianMs))} → ${range(b.map(s=>s.medianMs))} | ${range(a.map(s=>s.p95Ms))} → ${range(b.map(s=>s.p95Ms))} | ${range(b.map(s=>s.stepsPerSecond))} | ${range(b.map(s=>s.inputDispatchMs))} |`);}
const checks=`Validation (two shipped maps, no warnings), TypeScript, **${verification.unit} unit tests**, production build and identity/secret checks pass. All **${verification.canvas.passed} Canvas browser cases** passed across verification: ${verification.canvas.duration}. The sole final-full-run failure was a transient Chapter 2 caption observation, corrected through native input pacing and rechecked with all assertions retained. An earlier complete run passed 54/54 before the final settings scroller correction. AUTO compatibility: **${verification.auto.passed}/${verification.auto.total} in ${verification.auto.duration}**.`;
const evidence=inspection.filter(s=>s.name&&s.overflow!==undefined).map(s=>`- [${s.name}](chapter-one-refinement-qa/${s.name}.png)`).join('\n');
const report=`# Chapter 1 final graphical, gameplay and UX refinement — 28 December 2026

## Local review milestone

[Play the normal production build](http://localhost:4318/?renderer=canvas). Work remains local on feature/khadok and unstaged/uncommitted. No reset, clean, push, deployment or main modification occurred. Chapter 2's implementation is preserved and its integration is verified; Chapter 3 has not started. This report supersedes previous contributor information and Chapter 1 presentation descriptions. Historical reports/evidence remain preserved.

## Corrected credits

A Work from Team — **WeCantCode**. Developed by — **Md. Iftee Raiyan**. Alongside — **Mohd. Omor Faruk**, **Ahnaf Choudhury**, **Apurbo Kumar Shill**, in that order. The single shared affiliation is Department of Computer Science and Engineering / East West University / Bangladesh. The page uses a strong team heading, separate developer/collaborator groups, one affiliation and a visible return control. Exact hierarchy/order and single university occurrence pass desktop/mobile assertions. Third-party notices remain in a separate keyboard-accessible acknowledgments disclosure.

## Actual causes and rendering corrections

The supplied screenshot was consistent with multiple interacting causes, not just compression:

1. Main Phaser config still enabled pixelArt, which disables interpolation and forces integer rendering. CSS separately forced image-rendering: pixelated at every viewport scale. Both made semi-realistic images visibly blocky on a 1440px desktop rendering a 960px canvas.
2. Mimo used 128×80 source frames and Saiful 128×192. Their world sizes were reasonable, but the small atlases plus nearest-neighbour output magnified lost fur/face detail. Mimo's previous exported visible pixels were only about 67.8% fully opaque; the new export is about 92.3% fully opaque, retaining antialiased edges. Saiful improves from about 89.5% to 96.0%. These whole-silhouette fractions include edge pixels; they are not a claim that fur edges should be opaque.
3. The street/yard masters were 2172×724, but their runtime exports were 1485×495 / 1503×501. The new exports keep native master resolution with high-quality WebP encoding. Their display dimensions remain the old world dimensions, preserving camera bounds/composition. The visual source is not a reconstructed photograph.
4. The camera follow inherited integer rounding, even after changing the main renderer. Chapter 1 now explicitly uses a fractional camera, while fixed-step world movement is unchanged.
5. Lower terrain repeated a tiny high-contrast diagonal material. It is replaced by continuous staggered, varied concrete masonry and low-contrast damp patches, clipped to the exact solid spans. Redundant lower visual tiles are hidden; separate collision bodies remain unchanged. The texture is split into ≤2048px GPU chunks; character/environment sheets stay below 4096px.

The final renderer reports pixelArt=${renderer.pixelArt}, antialias=${renderer.antialias}, roundPixels=${renderer.roundPixels}, CSS image-rendering=${renderer.cssSampling}, Canvas smoothing=${renderer.smoothing}, zoom=${renderer.cameraZoom}, full actor layer alpha and linear texture filtering. The game retains a **960×540 logical canvas** and Phaser FIT scaling. Desktop evidence is 1440×810 CSS pixels; phone evidence uses the device's actual emulated DPR. This remains a bounded-resolution 2D renderer, not native 4K/DPR photography. Smooth scaling does not restore missing source information; the improved character detail comes from new drawn masters and larger exports. No sharpening filter was applied.

## Character and environment production

The built-in image editor used the previously authorized genuine Mimo/group-photo references to create new sibling masters. Mimo keeps ginger fur, pale muzzle/nose blaze, olive eyes, green collar, striped limbs and ringed tail. Ten 384×240 frames cover idle variants, four walking phases, ascent, descent, Pounce and landing. Export uses 12px+ padding and a stable foot baseline. Scale 0.20 keeps the previous approximate world size. Gait follows distance; faster movement increases playback naturally. Turning mirrors the art without delaying input. The collision body, acceleration, jump buffering/coyote time and ability state are unchanged.

Saiful's new six-pose body sheet uses 320×640 frames at 0.18 scale, keeping his height close to the previous 115px presentation. The shirt, hair, beard and warm light match the existing six dialogue expressions, whose 256px source resolution already exceeds their ordinary displayed portrait size. His observed/encouraging/mistake/celebration frames are held appropriately; no oversized NPC or stretched photograph compensates for resolution. Local Cat benefits from corrected sampling and keeps its recovered source/portrait/contact shadow. Chapter 2 retains its original body/portrait exports.

The new exports are 2D drawn pose atlases, not 3D rigs or exact photographic pixels. The genuine-photo-derived box cover is preserved. Likeness and fine markings remain owner art acceptance. Source masters/export settings are recorded in [provenance](asset-sources/CHAPTER_ONE_REFINEMENT_PROVENANCE.md) and [asset audit](chapter-one-refinement-qa/asset-audit.json).

Native-resolution street/yard plates retain weathered concrete, shutters, corrugated roofs, grilles, plants and invented shopfront geometry. Existing signs, shelf supports, lamps and props remain; their world scale is preserved. The lower masonry now supports the scene instead of competing with it. Shallow architecture movement, grounded props/actor shadows, restrained plant rotation, birds and optional particles provide depth. Reduced motion disables applicable movement; the separate visual-effects setting controls decorative birds/particles. No new platform gap, collision surface or Chapter 2 puzzle was introduced.

## Saiful's redesigned challenge

The challenge opens with a short two-line exchange. Watch demonstration starts a one-beat interactive practice, outside the scored rounds. Each round then demonstrates its pattern, enters a preparation state and clearly announces the player's turn. The three normal rounds retain 3, 4 and 5 beats, varied waits and progressively narrower windows. A compact row of rings, NOW/wait text and remaining-beat count state exactly when to press E or the native button. Demonstration input is ignored. During untimed play, text explicitly says to tap when ready rather than waiting for a timed cue.

Every hit has original percussion and immediate feedback. An early/late mistake keeps all correct beats, briefly explains the retry and prepares the same beat again. A full demonstration is not repeated after every error. Completion celebrates Saiful's approval and opens the shutter. The active challenge clock advances only while mode is rhythm; pause/settings do not advance demonstration, input or retry timing. Partial scored progress, misses and assisted status survive exit/reload. The untimed path remains available; required cues are visual and announced through a status element. Tests cover demonstration rejection, practice, three-round completion, mistake preservation, pause/settings freezing and checkpoint restoration.

## Dialogue, HUD and settings

Nearby captions are short, non-modal, one greeting per visit, with separate enter/exit radii, a repeat cooldown and expiry. Walking away removes the caption/prompt and clears target state. There is no recorded dialogue audio to overlap; procedural challenge cues stop advancing outside the challenge. Deliberate conversation has a clear exit. Story/challenge text remains visible even when optional ambient captions are disabled.

Ordinary Chapter 1 HUD now contains objective, fish count, pause and relevant earned ability controls. The old always-present Interact/Hint row and explanatory tutorial paragraph are removed from ordinary play. Contextual Talk and Echo Meow appear only in reach; touch movement buttons remain on touch devices. H still gives a keyboard hint; touch users can request a hint through settings. Pounce remains available on earned replays.

Pause has exactly four primary actions: Resume, Restart from checkpoint, Settings, Return to main menu (localized in Bangla). Settings has independent audio, accessibility, language and controls sections. Its content scrolls internally with visible back navigation. Language updates the settings, document, HUD and live world signs while gameplay stays paused. Difficulty is selected in title settings, avoiding a misleading mid-pattern difficulty change. No unsupported dialogue-volume slider is shown; the UI states that dialogue is caption-led.

| Visible option | Verified behavior |
|---|---|
| Resume / back from settings | Correct input/audio mode restored; settings itself never resumes gameplay; challenge clock stays frozen |
| Restart checkpoint | Safe saved location, puzzle state and fish restored; unlocks preserved; full route reload checks retained |
| Music / ambience / sound-effects sliders | Correct independent live gains checked while audible; values persist through pause, scenes and reload |
| Master mute | Active chapter output approaches silence; unmute retains selected channel values |
| Reduced motion | Persisted existing setting disables applicable movement/FX; respects OS preference |
| Visual effects | Persisted separate switch controls decorative particles/birds; no physics change |
| Ambient captions | Optional proximity captions can be disabled; essential story/challenge captions remain |
| Untimed assistance | Persisted preference sets actual challenge assistance; an in-challenge toggle remains available |
| Language | Bangla/English updates live paused UI/world signs and persists after reload |
| Difficulty | Functional title selection; applied when a chapter is constructed; relaxed/normal/hard state tests remain |
| Hint | Actual authored hint from H or ordinary-play pause settings; hidden where not relevant |
| Return to title | Scene-owned UI/audio cleaned up, checkpoint retained, direct Khadok entry restored |
| Chapters / Continue / New Game | Unlock gating, valid resume and missing/invalid save handling use the existing validators; Continue after completion opens Chapter 2 |
| Credits / acknowledgments | Exact new contributor hierarchy, one affiliation, readable licenses and return control |

## Completion and Chapter 2 integration

Chapter 1's goal remains gated by rhythm completion, the Echo Meow plate and both bells. Completion saves chapter/story/fish progress and Echo Meow before presenting a concise Chapter 1 complete screen. It names the new ability and approved next chapter title, with prominent Next chapter, replay and menu choices. Direct transition starts the existing Chapter 2 opening; valid existing Chapter 2 checkpoints continue to restore through its established architecture. Reloading on the completion milestone leaves Continue able to open Chapter 2. Native full-route and isolated reload-at-completion tests both pass.

Chapter 2's scene, puzzles, level, Pounce state/controller and source assets are preserved relative to the pre-pass archive; only shared rendering/menu/localization integration changed. Its full route, checkpoints, ability cooldown/cancellation and mobile practice remain covered. No Chapter 2 expansion or Chapter 3 work occurred.

## Verification and actual performance

${checks}

The pre-edit archive is F:/Khadok-Recovery/chapter-one-refinement-before-20261228-191300/working-tree.tar. ${preservation.baselineFiles} baseline files are accounted for; ${preservation.artUnchanged} existing runtime art files, Player/physics tuning and the listed Chapter 2 implementation files match by hash. Test-Path remains zero bytes. Privacy audit: ${audit.privateTrackedFiles} raw references tracked, ${audit.rawReferenceMatches.length} raw-reference matches in the normal build, no fixture launch branch and no shipped WebP EXIF/XMP. [Preservation](chapter-one-refinement-qa/preservation.json) · [production audit](chapter-one-refinement-qa/production-audit.json) · [complete file inventory](chapter-one-refinement-qa/file-inventory.json).

Two 90-frame trials per chapter/viewport/renderer, before and after, with no concurrent test suite. Frame and input times are ms; simulation is steps/sec. These are local browser measurements, not physical phone or speaker latency.

| Chapter 1 viewport | Renderer | Median before → after | p95 before → after | Simulation after | Dispatch to observed motion |
|---|---|---|---|---|---|
${metrics.join('\n')}

Title-ready time (all Chapter 1 trials) was ${range(before.results.filter(s=>s.campaign==='chapter-one').map(s=>s.titleMs))}ms before and ${range(profile.results.filter(s=>s.campaign==='chapter-one').map(s=>s.titleMs))}ms after. Chapter launch-to-grounded readiness after the art update was ${range(profile.results.filter(s=>s.campaign==='chapter-one').map(s=>s.chapterReadyMs))}ms, including button/protocol latency and opening dismissal; no comparable pre-pass chapter-ready sample was recorded.

Canvas is the recommended local renderer. AUTO is compatible but uses SwiftShader software graphics on this host; physical GPU/device performance is unverified. The old/new source dimensions, compressed sizes, alpha coverage and estimated RGBA memory are in the asset audit. New body sheets require about 8.2MiB RGBA together; native environment plates add about 6.3MiB over their prior exports. No controller tuning or simulation rate was reduced for cosmetic quality. [Before measurements](chapter-one-refinement-before-qa/performance.json) · [after measurements](chapter-one-refinement-qa/performance.json) · [live renderer audit](chapter-one-refinement-qa/renderer-audit.json).

Earlier test attempts exposed transient retry/cooldown observations and software-WebGL trace/cleanup stalls. These are recorded in [verification notes](chapter-one-refinement-qa/verification.json). Final checks retain the gameplay assertions; actual input-frame observations remove protocol races. AUTO ran without tracing with a 120-second test budget; no game timing was extended.

## Actual visual, motion and audio evidence

The running normal production game was inspected at desktop, phone portrait and landscape sizes. Waypoints/earned saves used for isolated screenshots are inspection fixtures; the separate native-input playthrough proves route completion. Observable oversized world text, settings-footer clipping and mobile fieldset content bleeding behind navigation were corrected before final captures. The settings scroller is a normal container with labeled fieldsets inside. The final screenshots have zero horizontal overflow and visible controls meet the 44px minimum height. [Before/after comparison](chapter-one-refinement-qa/comparison.html) · [inspection assertions](chapter-one-refinement-qa/inspection.json).

${evidence}

[Desktop motion](chapter-one-refinement-qa/motion/desktop.webm) · [phone motion](chapter-one-refinement-qa/motion/mobile.webm). Local video frames were sampled and visually inspected: [route overview](chapter-one-refinement-qa/motion-overview.png), [200ms movement detail](chapter-one-refinement-qa/movement-detail.png), [phone movement](chapter-one-refinement-qa/mobile-motion.png). The desktop sequence shows walking, ascent, descent and landing with a consistent ginger silhouette, stable ground anchor and responsive travel; no visual frame changes the collision body. Phone contact sheets preserve video aspect ratio. Pose transitions remain a discrete 2D atlas, rather than continuous skeletal animation. Owner likeness approval is not inferred from screenshots. Nine raw duplicate/intermediate recordings are preserved outside the repository at F:/Khadok-Recovery/chapter-one-refinement-video-iterations-20261228; named final clips remain alongside the report.

Actual game audio was captured locally: [audio review clip](chapter-one-refinement-qa/actual-game-audio.webm), ${audio.duration.toFixed(1)} seconds, peak ${audio.peakDb.toFixed(1)}dBFS, RMS ${audio.rmsDb.toFixed(1)}dBFS, ${audio.clipped} clipped samples. It contains exploration/movement and demonstration/reply percussion. Mix/mute/pause behavior was tested against live audio gains. **Subjective listening was not performed by the assistant**; listening acceptance remains an owner check. No recorded voices, reference-video audio or real-person voice cloning was added.

## Limits, rights and proposed Git summary

Owner visual/likeness acceptance, native Bangla editorial review, subjective listening, physical phones, assistive technology and hardware-backed WebGL remain open. High-resolution 2D assets and smooth filtering improve the current bounded logical renderer; they are not a claim of restored photographic information, native-DPR rendering or a full character rig. The photo-derived cover direction is unchanged. Existing starter redistribution/naming clarification and public recognizable-likeness permission remain release gates; notices/provenance are preserved. All work stays local.

Proposed commit title for later owner approval: **Refine Chapter 1 rendering, rhythm and accessible UI**.

- Correct photographic-art sampling and add reference-led character/native environment exports.
- Replace repetitive lower terrain while preserving collision and movement.
- Teach Saiful's rhythm with practice, demonstrations, clear input/retry states and saved progress.
- Introduce minimal HUD, four-action pause and functional sectioned settings.
- Replace credits exactly and clarify saved completion/Chapter 2 entry.
- Record unit/browser/renderer/settings/performance/privacy and visual evidence.

Nothing is staged, committed, pushed or deployed. Present this build for owner review before further chapter work.
`;
await fs.writeFile(`${dir}/CHAPTER_01_FINAL_REFINEMENT_REPORT.md`,report);
async function prepend(file,text){let old=await fs.readFile(`${dir}/${file}`,'utf8');old=old.replace(/\n<!-- chapter-one-refinement:start -->[\s\S]*?<!-- chapter-one-refinement:end -->\n/,'\n');const at=old.indexOf('\n');await fs.writeFile(`${dir}/${file}`,old.slice(0,at+1)+`\n<!-- chapter-one-refinement:start -->\n${text}\n<!-- chapter-one-refinement:end -->\n`+old.slice(at+1));}
const overview=`## Current Chapter 1 refinement — 28 December 2026\n\nReference-led larger sprites, corrected linear sampling, native environment exports, varied lower masonry, the new exact credits hierarchy, taught rhythm, minimal HUD, four-action pause and sectioned functional settings are implemented. Chapter 2 is preserved and its direct/reload transition verified. ${checks}\n\n[Current report, before/after evidence and option audit](CHAPTER_01_FINAL_REFINEMENT_REPORT.md). Local build: http://localhost:4318/?renderer=canvas. Subjective listening, physical devices, native editorial/likeness acceptance and publication permissions remain owner review items. No commit/push/deploy or Chapter 3 work is authorized or performed. Older sections below are historical.`;
for(const file of ['PROGRESS.md','CHAPTER_01_REPORT.md','CHAPTER_01_VISUAL_QA.md','LOCAL_AUDIT.md','RELEASE_CHECKLIST.md'])await prepend(file,overview);
await prepend('ART_BIBLE.md',`## Chapter 1 production rendering standard\n\nSemi-realistic art uses linear texture sampling and smooth CSS canvas scaling, not pixelArt/nearest-neighbour presentation. Keep logical physics dimensions separate from source texel density; export sufficient genuine source detail, padding and a stable pivot. Chapter 1 uses 384×240 Mimo / 320×640 Saiful frames at unchanged approximate world sizes, native 2172×724 environment plates, restrained lighting and contact shadows. Avoid translucent fur interiors, sharpening claims, overlarge NPCs and changing collision for animation. Limit GPU texture dimensions to 4096px or less; split continuous lower masonry into ≤2048px chunks. Preserve reduced-motion/FX options and measure before/after. See [current report](CHAPTER_01_FINAL_REFINEMENT_REPORT.md).`);
await prepend('CHARACTER_BIBLE.md',`## Current Chapter 1 sprite standard\n\nMimo's new reference-led ginger/green-collar ten-pose sheet and Saiful's six matched striped-shirt poses supersede the smaller Chapter 1 sheets. Existing portraits remain adequate at their displayed size and match the body identity. Chapter 2 keeps its approved exports. Bodies use full layer alpha and clean alpha interiors with antialiased edges, padded cells, stable feet and distance/state-driven frames downstream of unchanged physics. These are 2D atlases, not 3D rigs; exact likeness/markings require owner acceptance. [Current provenance](asset-sources/CHAPTER_ONE_REFINEMENT_PROVENANCE.md).`);
await prepend('CHAPTER_PRODUCTION_TEMPLATE.md',`## Definitive Chapter 1 system standards\n\n- Use smooth/linear sampling for semi-realistic graphics; audit source/runtime sizes, alpha coverage, display scale, DPR/CSS sampling, camera zoom and Canvas/WebGL output. Increasing dimensions alone does not restore detail.\n- Create reference-led poses with consistent clothing/markings, adequate native resolution, padding, stable foot pivots and matched portraits. Keep animation downstream of physics.\n- Layer distant architecture, clear gameplay surfaces, foreground props and restrained light/contact shadows. Preserve fictional geometry and no repeated high-contrast underground wallpaper.\n- Use brief Bangla proximity lines, hysteresis, visit/cooldown state, caption expiry and explicit exits. Essential captions must remain available when ambient captions are disabled.\n- Teach a challenge interactively; label demonstration/preparation/input/retry/success, show NOW and remaining progress, provide sound-independent cues and untimed assistance. Freeze every challenge clock on pause/settings.\n- Ordinary HUD shows objective, relevant collectibles/abilities, pause and contextual actions. Touch controls stay device-appropriate. Pause has four main choices; detailed settings have scrolling sections and visible back navigation.\n- Verify actual independent audio gains, mute restoration, persisted accessibility, language/world-text refresh and relevant control actions. Do not expose unsupported or dummy options.\n- Persist completion/unlocks before showing rewards. Offer prominent next/replay/menu actions and test reload around Chapter 2 entry.\n- Run the complete applicable suite, native playthrough, settings and reload checks, renderer compatibility, before/after profiles, actual screenshot/motion inspection and privacy/rights audits. Distinguish measured audio levels from subjective listening.\n\nCurrent application: ${checks} [Actual Chapter 1 results](CHAPTER_01_FINAL_REFINEMENT_REPORT.md).`);
console.log('Updated Chapter 1 report, visual QA, progress, art/character bibles, release/audit notes and production template.');
