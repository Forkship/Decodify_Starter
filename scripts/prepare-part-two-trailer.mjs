// Local editing of actual game captures and the owner's supplied recordings.
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chromium } from '@playwright/test';
const dir = 'docs/khadok/part-two-qa';
const journey = JSON.parse(
  await fs.readFile(dir + '/desktop-release-combined-journey.json', 'utf8'),
);
const videoFile = journey.videoPath ?? dir + '/journeys/page@871b324142a02a985a959e962ae0b294.webm';
// Interpolate observed wall time; this does not alter gameplay or synthesize footage.
function wall(elapsed) {
  const e = journey.events,
    a = [...e].reverse().find((s) => s.elapsed <= elapsed) ?? e[0],
    b = e.find((s) => s.elapsed >= elapsed) ?? e.at(-1);
  return (
    (a.wallMs +
      ((elapsed - a.elapsed) / Math.max(1, b.elapsed - a.elapsed)) * (b.wallMs - a.wallMs)) /
    1000
  );
}
const firstTanim = await import('../src/khadok/runnerState.ts').then(({ runnerRow }) =>
  Array.from({ length: 75 }, (_, i) => runnerRow(journey.events[0].seed, i)).find(
    (r) => r.id >= 3 && r.id % 2 === 0 && r.lanes.some((h) => h.kind === 'tanim'),
  ),
);
const assets = new Map([
  ['/journey.webm', videoFile],
  ['/folk.mp3', 'src/khadok/audio/part-one-folk-user.mp3'],
  ['/street.mp3', 'src/khadok/audio/part-two-street-user.mp3'],
  ['/font.woff2', 'src/khadok/art/fonts/noto-sans-bengali.woff2'],
  ...Array.from({ length: 6 }, (_, i) => [
    '/memory' + i + '.webp',
    `src/khadok/art/part-one-memory-0${i + 1}.webp`,
  ]),
]);
const server = http.createServer(async (req, res) => {
  try {
    if (req.url === '/') {
      res.setHeader('Content-Type', 'text/html');
      res.end(
        '<html><body style="margin:0;background:#102a25"><canvas width="1280" height="720"></canvas></body></html>',
      );
      return;
    }
    const file = assets.get(new URL(req.url, 'http://localhost').pathname);
    if (!file) {
      res.writeHead(404).end();
      return;
    }
    const bytes = await fs.readFile(file),
      type = {
        '.webm': 'video/webm',
        '.mp3': 'audio/mpeg',
        '.webp': 'image/webp',
        '.woff2': 'font/woff2',
      }[path.extname(file)];
    res.setHeader('Content-Type', type);
    res.setHeader('Accept-Ranges', 'bytes');
    if (req.headers.range) {
      const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range),
        start = Number(m[1]),
        end = Math.min(bytes.length - 1, m[2] ? Number(m[2]) : bytes.length - 1);
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${bytes.length}`,
        'Content-Length': end - start + 1,
      });
      res.end(bytes.subarray(start, end + 1));
    } else {
      res.setHeader('Content-Length', bytes.length);
      res.end(bytes);
    }
  } catch (e) {
    res.writeHead(500).end(String(e));
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(`http://127.0.0.1:${port}`);
  await page.exposeFunction('saveTrailer', async (b64) =>
    fs.writeFile(dir + '/khadok-part-two-trailer-raw.webm', Buffer.from(b64, 'base64')),
  );
  const dash = [...journey.inputs]
    .reverse()
    .find(
      (e) =>
        e.action === 'pounce' && e.wallMs / 1000 > wall(375000) && e.wallMs / 1000 < wall(385000),
    );
  assert(dash, 'Trailer needs an actually played Pounce');
  const clips = [
    { at: 4, until: 7, start: wall(900), src: '/journey.webm' },
    { at: 7, until: 12, start: wall(Math.max(11000, firstTanim.at - 2200)), src: '/journey.webm' },
    { at: 12, until: 17, start: wall(327000), src: '/journey.webm' },
    { at: 17, until: 21, start: dash.wallMs / 1000 - 0.5, src: '/journey.webm' },
    { at: 21, until: 23.2, start: wall(60600), src: '/journey.webm' },
  ];
  const info = await page.evaluate(
    async ({ clips }) => {
      const font = new FontFace('Khadok', 'url(/font.woff2)');
      await font.load();
      document.fonts.add(font);
      const canvas = document.querySelector('canvas'),
        ctx = canvas.getContext('2d'),
        memories = await Promise.all(
          Array.from(
            { length: 6 },
            (_, i) =>
              new Promise((r) => {
                const im = new Image();
                im.onload = () => r(im);
                im.src = '/memory' + i + '.webp';
              }),
          ),
        );
      const videos = await Promise.all(
        clips.map(async (c) => {
          const v = document.createElement('video');
          v.muted = true;
          v.preload = 'auto';
          v.src = c.src;
          await new Promise((r, j) => {
            v.onloadedmetadata = r;
            v.onerror = j;
          });
          v.currentTime = c.start;
          await new Promise((r) => {
            v.onseeked = r;
          });
          return v;
        }),
      );
      const ac = new AudioContext(),
        mix = ac.createMediaStreamDestination(),
        hp = ac.createBiquadFilter(),
        bass = ac.createBiquadFilter(),
        limiter = ac.createDynamicsCompressor();
      hp.type = 'highpass';
      hp.frequency.value = 120;
      bass.type = 'lowshelf';
      bass.frequency.value = 180;
      bass.gain.value = -8;
      hp.connect(bass).connect(limiter).connect(mix);
      const buffers = await Promise.all(
        ['/folk.mp3', '/street.mp3'].map(async (u) =>
          ac.decodeAudioData(await (await fetch(u)).arrayBuffer()),
        ),
      );
      await ac.resume();
      const at = ac.currentTime + 0.15,
        folk = ac.createBufferSource(),
        street = ac.createBufferSource(),
        fg = ac.createGain(),
        sg = ac.createGain();
      folk.buffer = buffers[0];
      street.buffer = buffers[1];
      folk.connect(fg).connect(hp);
      street.connect(sg).connect(hp);
      fg.gain.setValueAtTime(0.1056, at);
      fg.gain.setValueAtTime(0.1056, at + 3.4);
      fg.gain.linearRampToValueAtTime(0, at + 4.2);
      sg.gain.setValueAtTime(0, at);
      sg.gain.setValueAtTime(0, at + 3.4);
      sg.gain.linearRampToValueAtTime(0.1344, at + 4.2);
      sg.gain.setValueAtTime(0.1344, at + 24);
      sg.gain.linearRampToValueAtTime(0, at + 25);
      folk.start(at, 0.7, 4.3);
      street.start(at + 3.4, 0, 21.6);
      const stream = canvas.captureStream(30);
      for (const t of mix.stream.getAudioTracks()) stream.addTrack(t);
      const mime = 'video/webm;codecs=vp9,opus';
      if (!MediaRecorder.isTypeSupported(mime)) throw Error('VP9/Opus unavailable');
      const recorder = new MediaRecorder(stream, {
          mimeType: mime,
          videoBitsPerSecond: 5000000,
          audioBitsPerSecond: 128000,
        }),
        chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      const stopped = new Promise((r) => (recorder.onstop = r));
      const fit = (im) => {
        const iw = im.videoWidth || im.width,
          ih = im.videoHeight || im.height,
          s = Math.min(1280 / iw, 720 / ih);
        ctx.drawImage(im, (1280 - iw * s) / 2, (720 - ih * s) / 2, iw * s, ih * s);
      };
      const label = (txt, y, size = 30) => {
        ctx.font = `600 ${size}px Khadok`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#102a25e8';
        ctx.fillRect(0, y - size - 12, 1280, size + 30);
        ctx.fillStyle = '#ffe3ac';
        ctx.fillText(txt, 640, y);
      };
      let active = -1,
        frames = 0;
      const started = performance.now();
      recorder.start(250);
      await new Promise((resolve) => {
        function render() {
          const t = (performance.now() - started) / 1000;
          ctx.fillStyle = '#102a25';
          ctx.fillRect(0, 0, 1280, 720);
          if (t < 4) {
            fit(memories[Math.min(5, Math.floor((t / 4) * 6))]);
            label('একটা মুরগির খোঁজে এত কাণ্ড!', 660, 30);
          } else if (t < 23.2) {
            const i = clips.findIndex((c) => t >= c.at && t < c.until);
            if (i !== active) {
              if (active >= 0) videos[active].pause();
              active = i;
              void videos[i].play();
            }
            fit(videos[i]);
            if (t >= 12 && t < 17) label('ওপরেও শান্তি নাই!', 660, 30);
          } else {
            if (active >= 0) videos[active].pause();
            ctx.fillStyle = '#e6ba75';
            ctx.textAlign = 'center';
            ctx.font = '600 62px Khadok';
            ctx.fillText('মিশন ইম্পসিবল মুরগি', 640, 300);
            ctx.font = '500 44px Khadok';
            ctx.fillText('দ্বিতীয় পর্ব', 640, 380);
            ctx.font = '400 24px Khadok';
            ctx.fillStyle = '#fff2d8';
            ctx.fillText('মিমো আর টুকটুকি · একসঙ্গে, শেষ পর্যন্ত', 640, 460);
          }
          frames++;
          if (t >= 25) {
            resolve();
            return;
          }
          requestAnimationFrame(render);
        }
        render();
      });
      recorder.stop();
      await stopped;
      folk.stop();
      street.stop();
      await ac.close();
      const blob = new Blob(chunks, { type: mime }),
        bytes = new Uint8Array(await blob.arrayBuffer());
      let binary = '';
      for (let i = 0; i < bytes.length; i += 32768)
        binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
      await window.saveTrailer(btoa(binary));
      return {
        seconds: (performance.now() - started) / 1000,
        frames,
        mime,
        bytes: bytes.length,
        clips,
      };
    },
    { clips },
  );
  // Lossless container remux supplies duration/cues for ordinary seeking.
  execFileSync(
    'C:/Users/iftee/AppData/Local/ms-playwright/ffmpeg-1013/ffmpeg-win64.exe',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      dir + '/khadok-part-two-trailer-raw.webm',
      '-map',
      '0',
      '-c',
      'copy',
      '-y',
      dir + '/khadok-part-two-trailer.webm',
    ],
    { stdio: 'pipe' },
  );
  await fs.writeFile(
    dir + '/trailer-edit.json',
    JSON.stringify(
      {
        at: new Date().toISOString(),
        actualGameplaySource: videoFile,
        allRunnerFootageFromNativeCompleteJourney: true,
        partOneMemoriesAreActualStagedCaptures: true,
        containsRescueOrEnding: false,
        localOnly: true,
        ...info,
      },
      null,
      2,
    ),
  );
  console.log(JSON.stringify(info));
} finally {
  await browser.close();
  server.close();
}
