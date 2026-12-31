// Local staged recording of the authored film, with the owner's supplied folk recording.
// This deliberately stages the film clock; it is not a gameplay completion claim.
import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const dir = 'docs/khadok/runner-cinema-qa',
  base = process.argv[2] ?? 'http://localhost:5210';
const bn = JSON.parse(await fs.readFile('src/khadok/locales/bn.json', 'utf8'));
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }),
  page = await b.newPage({ viewport: { width: 1280, height: 720 } });
try {
  await page.addInitScript(() =>
    localStorage.setItem(
      'khadok.progress.v1',
      JSON.stringify({
        version: 1,
        chapterOneCleared: true,
        chapterTwoCleared: true,
        shaonDefeated: true,
        slidePunch: true,
        chapterFourCleared: true,
        chapterFiveCleared: true,
        vanish: true,
        bestFish: 11,
        story: { helpedLocalCat: true },
        partTwo: {
          version: 1,
          stage: 'montage',
          clock: 0,
          elapsed: 0,
          seed: 43,
          lane: 0,
          fish: 27,
          pressure: 20,
          lastRow: -1,
          bossPhase: 0,
          bossTargets: 0,
          meat: 'rumour',
          montageSeen: false,
        },
      }),
    ),
  );
  await page.goto(base + '/?renderer=canvas&lang=bn');
  await page.getByRole('button', { name: bn.resumeGame, exact: true }).click();
  await page.locator('.khadok-runner').waitFor();
  await page.locator('audio[data-khadok-track="folk"]').waitFor({ state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    const s = window.__DECODIFY__.scene.getScene('KhadokPartTwo');
    s.modal = true;
    s.scale.setGameSize(1280,720);
    s.cameras.main.setViewport(0,0,1280,720).setBounds(0,0,1280,720).centerOn(640,360);
    s.model.state.clock = 0;
    s.paint(16);
  });
  const data = await page.evaluate(async () => {
    const scene = window.__DECODIFY__.scene.getScene('KhadokPartTwo'),
      source = document.querySelector('canvas'),
      out = document.createElement('canvas');
    out.width = 1280;
    out.height = 720;
    const c = out.getContext('2d');
    const ac = new AudioContext(),
      dest = ac.createMediaStreamDestination(),
      music = new Audio(document.querySelector('audio[data-khadok-track="folk"]').src),
      src = ac.createMediaElementSource(music),
      hp = ac.createBiquadFilter(),
      bass = ac.createBiquadFilter(),
      compress = ac.createDynamicsCompressor(),
      gain = ac.createGain();
    hp.type = 'highpass';
    hp.frequency.value = 120;
    hp.Q.value = 0.7;
    bass.type = 'lowshelf';
    bass.frequency.value = 180;
    bass.gain.value = -8;
    compress.threshold.value = -20;
    compress.ratio.value = 3;
    compress.knee.value = 20;
    gain.gain.value = 0;
    src.connect(hp).connect(bass).connect(compress).connect(gain).connect(dest);
    music.preload = 'auto';
    await new Promise((resolve, reject) => {
      music.oncanplay = resolve;
      music.onerror = reject;
      music.load();
    });
    music.currentTime = 0.7;
    await ac.resume();
    const stream = out.captureStream(30);
    dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    const rec = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9,opus',
        videoBitsPerSecond: 6500000,
        audioBitsPerSecond: 128000,
      }),
      chunks = [];
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    const done = new Promise(
      (resolve) =>
        (rec.onstop = async () => {
          const blob = new Blob(chunks, { type: rec.mimeType }),
            reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(',').at(-1));
          reader.readAsDataURL(blob);
        }),
    );
    const captions = [
      ['এক পিস মুরগি। তারপরই এত কাণ্ড।', 6900],
      ['দরজা বন্ধ? বুদ্ধি তো আর বন্ধ না।', 16200],
      ['এবার দুইজন। আলাদা হওয়ার প্ল্যান নাই।', 20400],
      ['লেডি ডন: তোরা কই যাস! খাবার ঠান্ডা হইতেছে!', 24000],
    ];
    rec.start(500);
    await music.play();
    gain.gain.setValueAtTime(0, ac.currentTime);
    gain.gain.linearRampToValueAtTime(0.1056, ac.currentTime + 0.35);
    const started = performance.now();
    // Offline authored timing uses the actual scene renderer and an explicit monotonic film clock.
    // Only this isolated capture context is staged. The playable runtime uses its saved model clock.
    await new Promise((resolve) => {
      function draw(now) {
        const elapsed = Math.min(23980, now - started);
        scene.model.state.clock = elapsed;
        scene.paint(16);
        c.drawImage(source, 0, 0, 1280, 720);
        c.font = '500 18px "Noto Sans Bengali"';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#fff0d6';
        c.fillText(captions.find((x) => elapsed < x[1])[0], 640, 697, 1190);
        if (now - started >= 24000) {
          resolve();
          return;
        }
        requestAnimationFrame(draw);
      }
      requestAnimationFrame(draw);
    });
    gain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.2);
    await new Promise((r) => setTimeout(r, 240));
    rec.stop();
    const output = await done;
    music.pause();
    stream.getTracks().forEach((t) => t.stop());
    await ac.close();
    return output;
  });
  const raw = dir + '/khadok-cinematic-opening-raw.webm',
    final = dir + '/khadok-cinematic-opening.webm';
  await fs.writeFile(raw, Buffer.from(data, 'base64'));
  execFileSync(
    'C:/Users/iftee/AppData/Local/ms-playwright/ffmpeg-1013/ffmpeg-win64.exe',
    ['-y', '-i', raw, '-c', 'copy', final],
    { stdio: 'pipe' },
  );
  await fs.writeFile(
    dir + '/cinema-recording.json',
    JSON.stringify(
      {
        at: new Date().toISOString(),
        file: final,
        width: 1280,
        height: 720,
        targetSeconds: 24,
        video: 'VP9',
        audio: 'Opus',
        music: 'owner-supplied part-one-folk-user.mp3',
        gain: 0.1056,
        highpassHz: 120,
        bassShelfDb: -8,
        stagedFilmCapture: true,
        gameplayCompletionClaim: false,
        sourceScreenshots: 0,
        bytes: (await fs.stat(final)).size,
      },
      null,
      2,
    ),
  );
  console.log(final);
} finally {
  await b.close();
}
