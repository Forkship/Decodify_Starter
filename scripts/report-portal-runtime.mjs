import fs from 'node:fs/promises';
const root='docs/khadok',qa=root+'/portal-runtime-qa';
const read=async name=>JSON.parse(await fs.readFile(`${qa}/${name}.json`,'utf8'));
const [verification,runtime,inspection,preservation,audit,performance]=await Promise.all(['verification','windows-runtime','inspection','preservation','production-audit','performance'].map(read));
const before=JSON.parse(await fs.readFile(root+'/chapter-two-edition-qa/performance.json','utf8'));
const range=a=>`${Math.min(...a).toFixed(1)}–${Math.max(...a).toFixed(1)}`;
const rows=[];for(const chapter of ['chapter-one','chapter-two'])for(const mobile of [false,true])for(const renderer of ['canvas','auto']){
 const select=s=>s.campaign===chapter&&s.mobile===mobile&&s.renderer===renderer,a=before.results.filter(select),b=performance.results.filter(select);
 rows.push(`| ${chapter==='chapter-one'?'1':'2'} | ${mobile?'Pixel 7 emulation':'Desktop'} | ${renderer} | ${range(a.map(s=>s.medianMs))} → ${range(b.map(s=>s.medianMs))} | ${range(b.map(s=>s.p95Ms))} | ${range(b.map(s=>s.stepsPerSecond))} |`);
}
const checks=`Both maps validate with zero warnings; TypeScript, **${verification.unit} unit tests**, identity/secret checks and the normal production build pass. The complete Canvas regression suite passed **${verification.full.passed}/${verification.full.total} in ${verification.full.duration}**. The final selected compatibility/recovery run passed **${verification.selected.passed}/${verification.selected.total} in ${verification.selected.duration}** (eight AUTO compatibility cases and five explicit-Canvas portal/save cases). Exact timing and source scope are retained in [verification.json](portal-runtime-qa/verification.json).`;
const images=inspection.filter(x=>'overflow'in x).map(x=>`- [${x.name}](portal-runtime-qa/${x.name}.png)`).join('\n');
const report=`# Portal transition and local runtime — 28 December 2026

## Verified launch

Run from F:/Memo game/Decodify_Starter on feature/khadok:

~~~powershell
npm.cmd run local
~~~

Open **http://localhost:5210/?renderer=canvas**. The same address is used for normal daily development and saved progress. The immediate development-only Chapter 2 preview is **http://localhost:5210/?renderer=canvas&khadok-preview=chapter-two**. It retains its in-memory campaign/checkpoint isolation and is absent from ordinary production. Chapter 3 remains unimplemented.

The launcher starts Vite when the canonical port is free, reuses an existing Khadok development server there, and refuses to silently move to another port or terminate an unrecognized process. Vite development and preview defaults are localhost:5210 with strictPort. Automated regression/production inspections use temporary QA ports only; the old QA preview is stopped afterward. The owner-facing address remains 5210. [Detailed launch and transfer instructions](CHAPTER_02_LOCAL_PREVIEW.md).

## Actual runtime findings

The portal previously stopped at a completion card and required a Next chapter click. Chapter 2 was already registered and dynamically loaded; the missing piece was an automatic, recoverable arrival. Continue used a summary/checkpoint rather than a saved destination position. The old Vite default was 5173, the existing development command used 5210, and older review links used 4318. Those browser origins have distinct localStorage, so switching ports can make an existing earned unlock appear absent.

Windows inspection confirmed Node **${runtime.nodeVersion}** at ${runtime.node} and npm **${runtime.npmVersion}** at ${runtime.npm}. Installed project dependencies are intact, including Phaser, Vite, TypeScript, Vitest and Playwright. No dependency reinstall, persistent PATH change or Node replacement was needed. npm.cmd works directly from PowerShell without relying on npm.ps1 execution policy. A later port-level inspection found the existing repository Vite process at 5210 and the older production preview at 4318; the initial process listing was incomplete. The canonical server was reused, and only the owned temporary preview was stopped for testing. [Final Windows runtime audit](portal-runtime-qa/windows-runtime.json).

The isolated browser review proves storage separation: the destination origin was empty while a different port held an earned Chapter 2 checkpoint. An actual downloaded save file imported that state at the canonical origin and restored x=1180 while leaving the source save unchanged. This reproduces the origin mechanism; the owner's exact prior browser profile was not inspected, cleared or copied.

## Automatic portal and save handoff

The Chapter 1 goal callback checks active playing state, solved Saiful rhythm, opened Echo gate and both courtyard bells. Optional fish never block entry. It stops the body, cancels active Pounce and releases held keyboard/touch input without removing listeners. A single campaign-summary write records Chapter 1 completion, best fish count, story credit, Echo Meow/Chapter 2 eligibility and pendingPortal together. The earlier street checkpoint is removed only when that write succeeds. Storage failures keep the prior durable checkpoint and the earned session state; they cannot guarantee persistence across browser shutdown, and a session-only message is shown. Unknown future summaries/checkpoints are not overwritten automatically.

The original reward text and Bangla Chapter 2 title appear during a short transition. The existing original gate chime, ending audio and restrained camera fade are reused; no new score, voice or asset provider was introduced. Normal transition hold is 1100ms, reduced-motion hold 250ms, with an optional skip. Chapter 2's module loads concurrently. The player does not have to choose a chapter or return to the menu.

The scene uses a loading guard, completion mode and scene-generation token to prevent repeat overlap, duplicate initialization and stale asynchronous callbacks. Scene registration is checked before adding LobbyScene. The loading overlay reuses the established appearance. The old scene's UI/audio are destroyed on shutdown before destination playback; the live review verifies its audio context reference is released and only one destination initialization occurs. New input works after arrival, while a held source key does not cause drift.

For a first portal arrival, Mimo spawns at **(112,432)** beside the reverse brass portal on the lobby's left, facing into the existing environment. The same approved 384×240 atlas, scale 0.20, player adapter, fixed physics, camera and lighting are retained. The approved two-shot Chapter 2 introduction starts automatically and remains skippable. A destination checkpoint is established before pendingPortal is acknowledged. Reloading during loading can therefore Continue into Chapter 2. If a valid progressed lobby checkpoint already exists, it is preserved and resumed rather than erased by a Chapter 1 replay.

## Position restoration and loading recovery

Lobby checkpoints add an optional validated standing position. The scene saves at meaningful interactions, pause and about every 1.5s during play, retaining the last safe grounded point during jumps. Positions are bounded to the authored floor/shelves and cannot cross uncleared grille/practice boundaries. Old checkpoints without positions retain their established safe-anchor restoration. Restart from checkpoint restarts LobbyScene with its saved puzzles, items, cooldown and position; it never returns to Chapter 1. The explicit full puzzle reset remains available separately in settings.

Dynamic module failures show a retry action that performs a fresh navigation with the saved lobby handoff. This avoids retrying a browser-cached rejected import promise. Missing Chapter 2 assets are collected during preload and show an accessible retry screen instead of building a broken scene. Retry preserves campaign state and loads the lobby introduction. Browser tests abort the actual scene chunk and environment image, then restore them and successfully retry.

## Safe save transfer

Title settings now include **সেভ অন্য ঠিকানায় নাও** with download, file import and pre-import-backup download. The portable versioned JSON contains only the Khadok campaign and both chapter checkpoints. It excludes unrelated browser data, private references and destination audio/accessibility preferences. Files are size/schema checked before writes; unknown versions and malformed checkpoints are rejected.

Import keeps destination unlocks, the better fish total and story credit. A supplied checkpoint intentionally becomes the imported resume point. A timestamped pre-import backup and rollback journal are written before campaign changes. An interrupted import recovers its earlier values on startup; a simulated partial write failure restores the earlier records. Existing backups are retained. No real owner save was imported automatically. Use the updated game on an older port only long enough to download its save, then import at 5210 and return to the canonical daily address.

## Verification and preservation

${checks}

The full native Chapter 1 playthrough completes the required puzzles, walks into the portal and reaches Chapter 2 automatically. Focused checks cover negative portal prerequisites, exactly one destination initialization, old-scene shutdown, held-input release, position restart/reload, pending-handoff recovery, real failed assets/chunks, mobile reduced-motion Bangla entry and GUI save transfer. Existing Chapter 2 selection, parcel/inspection puzzles, Pounce and mobile controls remain covered. No assertions were removed to manufacture passes; the former Next-button expectation was replaced with the required automatic scene arrival.

Pre-pass archive: F:/Khadok-Recovery/portal-runtime-before-20261228/working-tree.tar, **285,405,184 bytes**. All **${preservation.baselineFiles}** baseline files remain present; all **${preservation.originalArtUnchanged}** existing runtime art files are byte-identical. Fifteen checked rendering/character/score/physics/controller/map files match the archive. InputManager only gains a handoff release method; its movement rules/listeners remain intact. No new level map or Chapter 3 content was added. Test-Path remains zero bytes. [Preservation audit](portal-runtime-qa/preservation.json).

Production has ${audit.distFiles} files / ${audit.distBytes.toLocaleString('en-US')} bytes. Private reference files tracked: ${audit.privateTrackedFiles}; raw reference hashes shipped: ${audit.rawReferenceMatches.length}. The normal build excludes the legacy fixture route and development preview query and keeps required notices. [Production/privacy audit](portal-runtime-qa/production-audit.json) · [complete changed/untracked inventory](portal-runtime-qa/file-inventory.json).

## Performance and actual visual evidence

Two 90-frame samples per chapter, renderer and desktop/mobile viewport on the normal production build, without concurrent browser jobs. Baseline is the approved Chapter 2 edition. Frame values are milliseconds and simulation is steps/sec. These are browser measurements, not physical device input latency.

| Chapter | Viewport | Renderer | Median before → after | p95 after | Simulation after |
|---|---|---|---|---|---|
${rows.join('\n')}

Canvas remains the recommended local renderer. AUTO uses slow SwiftShader software WebGL on this host; hardware GPU performance remains unverified. [Measurements](portal-runtime-qa/performance.json).

Desktop and Pixel 7 portrait recordings/captures show the reward/title transition, actual lobby introduction, entrance and restored checkpoint. Layout checks show zero horizontal overflow and 44px minimum visible button height. The visual review uses an isolated late Chapter 1 checkpoint to focus on the portal; the full native playthrough separately proves the route. Source/destination records and old audio release are in [inspection.json](portal-runtime-qa/inspection.json).

${images}

[Desktop transition recording](portal-runtime-qa/motion/desktop.webm) · [mobile transition recording](portal-runtime-qa/motion/mobile.webm).

The approved original art, Bangla identity, music/mix, HUD, accessibility and movement are preserved. Physical devices, hardware graphics and subjective listening remain owner acceptance checks; no new listening or likeness approval is claimed.

## Final local state

Work remains local and uncommitted on feature/khadok at unchanged HEAD ${audit.head}. No reset, clean, commit, push, deployment or main modification occurred. Launch with npm.cmd run local and use http://localhost:5210/?renderer=canvas. Chapter 3 has not started. Proposed next milestone: owner review of the seamless portal and recovered local saves.
`;
await fs.writeFile(root+'/PORTAL_RUNTIME_REPORT.md',report);
async function prepend(file,body){let text=await fs.readFile(root+'/'+file,'utf8');text=text.replace(/\n<!-- portal-runtime:start -->[\s\S]*?<!-- portal-runtime:end -->\n/,'\n');const at=text.indexOf('\n');await fs.writeFile(root+'/'+file,text.slice(0,at+1)+`\n<!-- portal-runtime:start -->\n${body}\n<!-- portal-runtime:end -->\n`+text.slice(at+1));}
const update=`## Current portal and Windows runtime fix\n\nThe Chapter 1 portal now saves completion/rewards and automatically enters Chapter 2 through a short Bangla transition, matching entrance and approved introduction. Repeat activation, held input, loading failures and interrupted handoffs are guarded. Chapter 2 stores validated grounded positions and restores them on Continue/checkpoint restart.\n\nThe canonical address is **http://localhost:5210/?renderer=canvas**; run **npm.cmd run local**. Node/npm and dependencies are verified on Windows without reinstall or PATH changes. Save export/import in title settings repairs the practical cross-port workflow while preserving earned rewards and pre-import backups.\n\n${checks}\n\n[Actual portal/runtime report, measurements and evidence](PORTAL_RUNTIME_REPORT.md) · [launch and save-transfer instructions](CHAPTER_02_LOCAL_PREVIEW.md). All approved runtime art and physics tuning are preserved. Work remains local/uncommitted; Chapter 3 is untouched. Earlier sections are historical.`;
for(const file of ['PROGRESS.md','CHAPTER_02_REPORT.md'])await prepend(file,update);
console.log('Updated portal/runtime report, progress and Chapter 2 report.');
