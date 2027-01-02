import http from 'node:http';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
const root = fileURLToPath(new URL('../', import.meta.url));
const address = 'http://localhost:5210';
const probe = await new Promise((resolve) => {
  const request = http.get(address, (response) => {
    let body = '';
    response.setEncoding('utf8');
    response.on('data', (chunk) => {
      body += chunk;
    });
    response.on('end', () =>
      resolve(
        body.includes('Journey of Mimo Tuktuki Khadok') && body.includes('/@vite/client')
          ? 'ours'
          : 'occupied',
      ),
    );
  });
  request.setTimeout(1500, () => request.destroy(new Error('timeout')));
  request.on('error', (error) => resolve(error.code === 'ECONNREFUSED' ? 'free' : 'occupied'));
});
if (probe === 'ours') console.log(`Khadok is already running at ${address}/?renderer=canvas`);
else if (probe === 'occupied') {
  console.error(
    `Port 5210 is occupied by another service. Inspect its process before stopping it. Khadok will not switch ports or terminate another process.`,
  );
  process.exitCode = 1;
} else {
  const vite = new URL('../node_modules/vite/bin/vite.js', import.meta.url);
  try {
    await fs.access(vite);
  } catch {
    console.error(
      'Project dependencies are missing. Restore the existing dependencies before starting; no automatic install was attempted.',
    );
    process.exit(1);
  }
  console.log(`Canonical local address: ${address}/?renderer=canvas`);
  const child = spawn(
    process.execPath,
    [fileURLToPath(vite), '--host', 'localhost', '--port', '5210', '--strictPort'],
    { cwd: root, stdio: 'inherit' },
  );
  child.on('error', (error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
  child.on('exit', (code) => {
    process.exitCode = code ?? 0;
  });
  process.on('SIGINT', () => {
    child.kill('SIGINT');
  });
}
