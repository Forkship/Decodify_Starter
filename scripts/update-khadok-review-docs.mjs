import fs from 'node:fs/promises';
const dir='docs/khadok',qa=`${dir}/identity-review-qa`;
const read=async name=>JSON.parse(await fs.readFile(`${qa}/${name}.json`,'utf8'));
const [tests,production,preservation,inspection,performance]=await Promise.all(['verification','production-audit','preservation','inspection','performance'].map(read));
const range=values=>`${Math.min(...values).toFixed(1)}–${Math.max(...values).toFixed(1)}`;
const baseline=JSON.parse(await fs.readFile(`${dir}/chapter-02-definitive-qa/performance.json`,'utf8'));
const oldCanvas=baseline.results.filter(s=>s.renderer==='canvas'&&s.campaign!=='legacy');
const newCanvas=performance.results.filter(s=>s.renderer==='canvas');
const rows=[];
for(const campaign of ['chapter-one','chapter-two'])for(const mobile of [false,true])for(const renderer of ['canvas','auto']){
 const samples=performance.results.filter(s=>s.campaign===campaign&&s.mobile===mobile&&s.renderer===renderer);
 rows.push(`| ${campaign} | ${mobile?'Pixel 7 emulation':'Desktop'} | ${renderer} | ${range(samples.map(s=>s.medianMs))} | ${range(samples.map(s=>s.p95Ms))} | ${range(samples.map(s=>s.stepsPerSecond))} | ${range(samples.map(s=>s.inputDispatchMs))} |`);
}
const evidence=[
 ['Main menu','01-main-menu.png'],['Photo-derived Mimo cover','02-photo-derived-cover.webp'],['Credits','03-credits.png'],['Opening','04-opening.png'],['Mimo gameplay pose','05-mimo-gameplay.png'],['Chapter 1 neighbourhood','06-neighbourhood.png'],['Saiful body','07-saiful-gameplay.png'],['Saiful portrait','08-saiful-portrait.png'],['Rhythm round 1','09a-rhythm-intro.png'],['Rhythm round 2','09b-rhythm-alternating.png'],['Rhythm round 3','09c-rhythm-finale.png'],['Celebration','09d-saiful-celebration.png'],['Nearby dialogue','10a-nearby-dialogue.png'],['Dialogue dismissed','10b-dialogue-dismissed.png'],['Lobby','11-lobby.png'],['Darwan body','12a-darwan-gameplay.png'],['Darwan portrait','12b-darwan-portrait.png'],['Ifti body','12c-ifti-gameplay.png'],['Pounce','13-pounce-landscape.png'],['Mobile portrait','14-portrait-gameplay.png'],['Mobile landscape','14-landscape-gameplay.png'],
].map(([name,file])=>`- [${name}](identity-review-qa/${file})`).join('\n');
const audio=inspection.filter(s=>s.audio).map(s=>`- [${s.name}](identity-review-qa/${s.name}.webm): ${s.audio.duration.toFixed(1)} seconds; peak ${s.audio.peakDb.toFixed(1)} dBFS, RMS ${s.audio.rmsDb.toFixed(1)} dBFS, ${s.audio.clipped} clipped samples.`).join('\n');
const verification=`Two shipped chapter maps validate without warnings; TypeScript, **${tests.unit} unit tests**, production build and identity/secret checks pass. The complete Canvas suite passes **${tests.canvas.passed}/${tests.canvas.total} (${tests.canvas.duration})**. AUTO spot checks pass **${tests.auto.passed}/${tests.auto.total} (${tests.auto.duration})**. The strengthened timed Bangla test also passed three consecutive focused runs. See [final review](CHAPTERS_01_02_FINAL_REVIEW.md) for measurements, visual evidence and limits.`;
const report=`# Chapters 1–2 final local review — 28 December 2026

## Review build and stop gate

Open [the local playable build](http://localhost:4318/?renderer=canvas). Work is on feature/khadok and remains uncommitted. No reset, clean, staging, commit, push, deployment or main modification was performed. Chapter 3 has not been started; its existing metadata/design brief is not an implemented scene. Owner approval of Chapters 1–2 remains the next development gate.

## Independent identity and retired features

Khadok opens directly with five native menu choices, a rebalanced final credits button, Bangla-first live text and the supplied natural box-resting Mimo composition. Package name, browser title, description and root README use Journey of Mimo Tuktuki Khadok. The old launch button and campaign=decodify route no longer open predecessor gameplay.

The dependency audit moved the predecessor's level registry/maps, title-to-results lifecycle, guide endpoint/client, signal encounter adapters and demo pictures into tests/harness or the local historical archive. The e2e build imports that harness only for regression=physics. A normal production build removes the import branch and fixture chunk. The harness subclasses the production world/controller so wall, seam, 12 Hz cadence, narrow-edge, spring, moving-platform, lifecycle, save and offline fallback assertions remain meaningful. Generic reusable engine/texture/entity/save infrastructure remains available. The deployment hint-function configuration and optional proxy were retired. See [dependency map](LEGACY_DEPENDENCY_AUDIT.json).

Credits retain exactly Md Ftirayan; We Can't Code; Mohammad Omar Faruk; Ifte Chowdhury; Ahnaf Abirul Marshil, each with East West University. No professional roles were invented. Starter, Phaser and font acknowledgment is separately expandable; required license notices accompany the build.

## Character and environment changes

The new cover is a photo-derived composite based on the supplied sleeping/box photographs, not an untouched source photograph. Its natural sleeping pose, paw over the box edge, fur detail, deep green negative space and warm veranda lighting support the live menu. It also supplies the loading visual.

Mimo has a ten-frame drawn atlas: idle, blink, four walking phases, leap, fall, Pounce and landing. Body frames use uniform export scale and foot pivots. Rendering consumes movement state without modifying controller speed, input buffering, jump height, collision size or acceleration. Static-image breath/Pounce squash/stretch was removed. Saiful's six matching body/portrait states cover greeting, explanation, observation, mistake, encouragement and celebration, with held feedback gestures rather than a single rotating photo. Ifti and fictional Darwan Mama each have three matching ledger/interaction/approval states. The selected Saiful subject and all recognizable derived likenesses require owner review; these are 2D atlases, not articulated 3D models.

The existing daylight street, brass yard and definitive lobby plates remain intact. New recessed drainpipes, masonry brackets, restrained clotheslines, contact shadows and warm shop light extend decorative continuity along Chapter 1. Collision geometry is unchanged. The original lobby references continue to inform warm checker tiles, brown stone, pale green walls, planting, grille and parcel shelves. Existing Local Cat artwork/portrait remains preserved. [Art provenance](asset-sources/IDENTITY_ART_PROVENANCE.md) records tools, references, dimensions and limits.

## Dialogue, rhythm and audio

Nearby dialogue remains non-modal: movement stays responsive, the caption expires after 6.5 seconds or dismisses when Mimo leaves, and separate 82px enter/118px exit distances prevent boundary flicker. Ambient greeting plays once per visit with a nine-second repeat floor. System/checkpoint feedback has brief priority. Saiful's optional challenge still uses explicit focused cards and an exit. Lobby form, handling, retry and inspection cards now also have an explicit leave action.

Normal rhythm has three rounds of 3, 4 and 5 beats. The second alternates shorter/longer waits; the third narrows the cue window further. Compact beat pips supplement readable localized text. Early/late errors repeat only the current beat; correct work, misses and assisted status save additively in the existing checkpoint. Exit and reload preserve partial progress. Relaxed and hard modes and the untimed route remain available; mastery excludes untimed assistance and mistakes. Success has matching Saiful celebration/body/portrait feedback.

Bangla is the offline default, with short familiar encounter lines and matching optional English keys. The document language follows the setting. The old page-level mobile zoom prohibition was removed; menus permit pinch zoom. Captions and visual cues carry all required information. Original procedural percussion adds a dry filtered-noise transient, alongside the established market/lobby motifs, ambient wind/fan, steps, paper, parcel, stamp, Pounce and reward effects. Independent music/ambience/effects, mute, pause fading and no-AudioContext behavior remain covered. No actor recordings or real-person voice imitation were added.

## Chapter 2 completeness and compatibility

The complete route remains reception → two form answers → Echo Meow bell/grille → three parcel label/handling matches → three inspector stamps → saved Pounce reward → safe three-ring practice or accessible skip → authored Chapter 2 ending. Correct answers, carried parcel, prepared items, inspection, practice and bounded cooldown survive reload. Chapter 1 enters Chapter 2 directly and restores Echo Meow availability.

Pounce is an opt-in fixed-step player state: 500px/s for 180ms, with 950ms recovery from activation. Shift or remapped X and a one-tap button activate it. Opposite input and wall contact cancel the active burst without refunding recovery. Pause freezes cooldown; reload restores only remaining recovery, never an active dash. The reward is persisted before practice and remains earned on replay. Drawn extension and landing poses replace static scaling.

## Actual verification

${verification}

During verification, the ambient line replacing a restored-checkpoint notice was fixed. Actual screenshot review also corrected oversized lobby caption portraits and the portrait-phone cover crop. Capture helpers now wait for the mounted menu/finished card entrance and select the chapter's actual audio context rather than Phaser's unused context. A test fixture's sprite-only teleport exposed a stale grounded flag; resetting the physics body fixed the helper while preserving both narrow-edge assertions. Timed-rhythm input now samples the visible cue every browser frame and waits for the registered beat before sending another key. Pounce's reverse-input assertion uses actual game steps and real keyboard input to exclude protocol delay from the 180ms burst. No production timing window was widened to pass a test.

Before this pass, all working content was backed up to F:/Khadok-Recovery/identity-before-20261228-144146/working-tree.tar (75,053,568 bytes). The final preservation audit accounts for **${preservation.baselineFiles}/${preservation.baselineFiles}** baseline files at their original or audited moved paths, with **${preservation.recoveredArtFiles}/${preservation.recoveredArtFiles} recovered runtime art hashes unchanged** and unchanged physics tuning. Test-Path remains a zero-byte probable terminal artifact, retained in the backup and checkout. [Preservation evidence](identity-review-qa/preservation.json).

The normal production output has ${production.distFiles} files, ${(production.distBytes/1048576).toFixed(2)} MiB uncompressed in total. All ${production.privateReferenceFiles} private reference files are excluded from Git; no exact raw reference hash occurs in dist, no checked fixture/private markers occur in its JS, and ${production.metadataFiles} shipped WebPs contain no EXIF/XMP chunks. [Production audit](identity-review-qa/production-audit.json) · [metadata audit](identity-review-qa/webp-metadata.json) · [complete working-file inventory](identity-review-qa/file-inventory.json).

## Measured performance

Two settled 90-frame trials per chapter/viewport/renderer, no concurrent test suite. Times are milliseconds; ranges show the two trials. Input measurements are browser dispatch-to-observed-movement, not physical device or speaker latency.

| Chapter | Viewport | Renderer | Median frame | p95 frame | Physics steps/s | Input dispatch |
|---|---|---|---|---|---|---|
${rows.join('\n')}

Against the prior definitive pass on this host, Canvas median intervals were ${range(oldCanvas.map(s=>s.medianMs))}ms before and ${range(newCanvas.map(s=>s.medianMs))}ms after; p95 was ${range(oldCanvas.map(s=>s.p95Ms))}ms before and ${range(newCanvas.map(s=>s.p95Ms))}ms after. Browser title-ready measurements span ${range(performance.results.map(s=>s.titleMs))}ms; measured JS heap spans ${range(performance.results.map(s=>s.heapMiB).filter(Number.isFinite))}MiB. This is a local/emulated comparison, not a physical-device guarantee. The main engine bundle is approximately 1.27MB uncompressed (341KB gzip); Vite emits its existing large-chunk warning and the build completes successfully.

Canvas is the recommended review option on this host. AUTO remains supported but uses software WebGL/SwiftShader here; its lower frame rate does not establish hardware-GPU performance. No external network requests or page errors were observed by the profile script. [Raw measurements](identity-review-qa/performance.json).

## Actual visual and motion evidence

Screenshots are from the running normal production build, in desktop and Pixel 7 portrait/landscape emulation. Waypoints and earned saves are isolated visual-inspection fixtures; the separate full native-input tests establish route completion. The active Pounce still freezes an actual game frame only for a readable screenshot. Each screenshot records overflow and visible target sizes in [inspection.json](identity-review-qa/inspection.json).

${evidence}

Motion recordings: [desktop](identity-review-qa/motion/desktop-inspection.webm), [mobile portrait](identity-review-qa/motion/mobile-portrait-inspection.webm), [mobile landscape](identity-review-qa/motion/mobile-landscape-inspection.webm). The review inspected actual frames for pose changes, stable feet, portrait/body consistency, caption dismissal, Bangla wrapping and controls. Still images and automated assertions are not owner art approval.

[Motion overview](identity-review-qa/motion-overview.png) · [movement frame sequence](identity-review-qa/movement-detail.png) · [mobile frame sequence](identity-review-qa/mobile-motion.png). Duplicate intermediate captures are preserved outside the checkout under F:/Khadok-Recovery/identity-video-iterations-20261228/. All 25 final screenshots have zero horizontal overflow and no visible button below the 44px target size. [Normal production entry/focus/reduced-motion proof](identity-review-qa/production-entry.json) additionally verifies that both predecessor query routes remain Khadok entry points, including regression=physics outside the e2e build.

## Audio evidence and remaining review limits

${audio}

These local clips capture actual game output. Peak/RMS analysis and cue scheduling checks were performed; **subjective listening was not performed by the assistant** and remains an owner listening check. No auditory approval is inferred from sample levels. Physical phones, real GPU rendering, other browsers, assistive-technology use, novice pacing, native Bangla editorial review, exact likeness acceptance and public-release subject permissions remain unverified.

The cover is generated/edited from photo references; exact original pixel retention is not claimed. Pose changes are discrete 2D frames; continuous skeletal/facial interpolation remains future art work. No Chapter 3 is included.

## Publication status and proposed commit

The starter's separate redistribution license/contest naming status remains unresolved; Phaser MIT does not grant rights to all starter application code. Full notices and historical provenance are retained. The owner allowed private photos as image-editor reference inputs, while recognizable public likeness release is separate. See [licensing status and source links](LICENSE_STATUS.md). Nothing has been published.

Proposed commit title, for owner review only: **Complete Khadok Chapters 1–2 identity and production polish**.

- Establish direct Khadok entry/credits and isolate the predecessor in regression fixtures.
- Add photo-derived cover, matched character pose atlases, environmental continuity and localized feedback.
- Expand resumable three-round rhythm and proximity-aware ambient dialogue.
- Preserve and verify the complete Chapter 2 puzzles, Pounce reward, cooldown, practice and saves.
- Record regression, performance, privacy, preservation and visual evidence.

The full inventory distinguishes modified/deleted tracked paths and new untracked files. Deleted legacy paths are mapped to their retained fixture/archive destinations. No changes are staged; owner review precedes any commit or publication.
`;
await fs.writeFile(`${dir}/CHAPTERS_01_02_FINAL_REVIEW.md`,report);
async function prepend(file,body){let text=await fs.readFile(`${dir}/${file}`,'utf8');text=text.replace(/\n<!-- identity-review:start -->[\s\S]*?<!-- identity-review:end -->\n/,'\n');const at=text.indexOf('\n');text=text.slice(0,at+1)+`\n<!-- identity-review:start -->\n${body}\n<!-- identity-review:end -->\n`+text.slice(at+1);await fs.writeFile(`${dir}/${file}`,text);}
await prepend('PROGRESS.md',`## Current milestone: Chapters 1–2 identity review\n\nThe standalone entry, supplied credits, photo-derived Mimo cover, matched character atlases, three-round resumable rhythm, proximity dialogue and environmental polish are implemented. Chapter 2 retains its complete puzzles, fixed-step Pounce, persisted reward, safe practice and ending. ${verification}\n\nAll ${preservation.baselineFiles} pre-pass files are accounted for; all ${preservation.recoveredArtFiles} recovered art hashes and physics tuning are unchanged. Normal production excludes the predecessor harness/private references. The local review build is http://localhost:4318/?renderer=canvas. Subjective listening, physical devices, native editorial/likeness acceptance and publication rights remain owner review items. Nothing is staged, committed, pushed or deployed. **Do not begin Chapter 3 without approval.**\n\nThe earlier milestone sections below are historical.`);
await prepend('CHAPTER_01_REPORT.md',`## Current Chapters 1–2 identity pass\n\nChapter 1 opens directly in Khadok, uses the photo-derived sleeping-box cover, ten-pose Mimo atlas and six matched Saiful body/portrait states. Normal rhythm is now 3+4+5 beats with progressive timing, beat pips, early/late feedback and additive partial checkpoint restoration. Ambient greetings play once per visit and dismiss beyond the exit radius; system feedback has priority. The route retains its shutter, brass gate, courtyard bells and direct Chapter 2 transition. New decorative pipes, clothlines and grounded shop light preserve collision geometry.\n\n${verification}\n\nSee [the final review](CHAPTERS_01_02_FINAL_REVIEW.md) for actual desktop/mobile screenshots, motion, audio-level evidence, performance and remaining owner checks. The old title-entry/four-pose/two-round/voice notes below describe earlier iterations.`);
await prepend('CHAPTER_02_REPORT.md',`## Current identity and completion review\n\nChapter 2 is complete through its authored ending and safe Pounce practice. Photo-reference-derived Ifti and fictional Darwan Mama now have three matching body/portrait states each; Mimo uses separate drawn Pounce/leap/fall/landing poses instead of image stretching. Paperwork, handling, retry and inspector cards provide explicit exits. Ambient dialogue follows proximity and system-feedback priority. Continue prioritizes a valid lobby checkpoint after Echo Meow is earned.\n\n${verification}\n\nPounce remains 500px/s, 180ms active and 950ms recovery, with Shift/X, one-tap touch, wall/reverse cancellation, pause freezing and bounded saved recovery. The full route, persistence and reduced-motion mobile practice pass. Photo-input permission was explicitly granted for this pass; public likeness permission remains separate. Earlier fictional-only/no-photo-upload/squash-stretch descriptions below are historical. [Final review and evidence](CHAPTERS_01_02_FINAL_REVIEW.md).`);
await prepend('CHAPTER_PRODUCTION_TEMPLATE.md',`## Current acceptance additions\n\n- Keep retired campaigns in explicit test-only fixtures and inspect a normal production build for exclusion; never use the e2e build as the owner review build.\n- Record exact supplied credits without invented roles, retain required notices separately and resolve redistribution/likeness permission before publishing.\n- Distinguish photo-derived composites and 2D pose atlases from untouched photography or rigged models. Compare body and portrait identity locally, export stable pivots and retain source masters outside runtime.\n- Use separate NPC enter/exit radii, one greeting per visit, repeat cooldown, caption expiry/dismissal and priority for system feedback. Preserve movement during ambient dialogue.\n- Save partial rhythm progress and assisted status; make each retry local to the mistaken beat; verify three progressive normal rounds and an untimed route.\n- Verify cue input on the visible browser frame and await registered progress; reset physics bodies in teleported test fixtures. Preserve original assertions.\n- Remove page-level zoom restrictions, keep native controls/modal focus containment and inspect both mobile orientations.\n- Capture real motion/audio, distinguish measured levels from subjective listening, and record human/device limits honestly.\n\nApplication to this pass: ${verification}`);
await prepend('RELEASE_CHECKLIST.md',`## Current local owner-review gate\n\n- [x] Standalone Khadok entry, five menu choices, correct supplied credits and separate third-party notices.\n- [x] Photo-derived cover and matched 2D body/portrait atlases; recovered art preserved.\n- [x] Three-round normal rhythm with safe retries/partial reload, proximity dismissal and explicit challenge exits.\n- [x] Complete Chapter 2, functional Pounce, persistent reward and safe practice.\n- [x] ${tests.unit} unit tests, ${tests.canvas.passed}/${tests.canvas.total} full Canvas browser tests, ${tests.auto.passed}/${tests.auto.total} AUTO checks, validation/typecheck/normal production build.\n- [x] Real production screenshots/motion, local audio capture/levels, measured performance and privacy/preservation inventory.\n- [ ] Owner visual/likeness, native Bangla, physical-device/assistive-technology and subjective listening acceptance.\n- [ ] Resolve starter redistribution/naming and recognizable public likeness permissions before publication.\n- [ ] Owner authorization before commit/push/deploy or Chapter 3.\n\n[Final review](CHAPTERS_01_02_FINAL_REVIEW.md) is authoritative; prior milestone gates below are historical.`);
await prepend('LOCAL_AUDIT.md',`## Current final identity audit\n\n${verification}\n\nThe pre-pass archive accounts for ${preservation.baselineFiles} files, including audited moves. ${preservation.recoveredArtFiles} recovered art files and physics tuning remain unchanged. Production has no raw-reference hash match, fixture bundle or private EXIF/XMP metadata. Test-Path remains zero bytes and retained. See [final review](CHAPTERS_01_02_FINAL_REVIEW.md) and the machine-readable evidence/inventory. No Git publication or Chapter 3 work occurred.`);
console.log('Updated final review, progress, chapter reports, production template, release checklist and local audit.');
