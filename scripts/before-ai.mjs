// `npm run before-ai`: builds and serves the game as it was before the work with Claude
// (master's last commit before the fast-forward merge, tag before-claude-master, 2026-06-05),
// for the before/after video. Like `npm run phone`, it's a production build served on the network.
//
// The old version is copied out of git into .before-ai/<commit>/ (not in git; your work and
// master are untouched), its packages installed, then built once. Later runs reuse that build.
// `npm run before-ai -- --rebuild` builds it again from scratch.
import { execFileSync, execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync, createReadStream } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';

const COMMIT = '2f0d0ee';
const PORT = Number(process.env.PORT) || 4180;
const root = resolve(import.meta.dirname, '..');
const dir = join(root, '.before-ai', COMMIT);
const build = join(dir, 'build');

// (npm is a .cmd script on Windows: it alone goes through the shell, as one fixed command line)
const run = (cmd, args, opts = {}) => cmd == 'npm'
  ? execSync([cmd, ...args].join(' '), { stdio: 'inherit', ...opts })
  : execFileSync(cmd, args, { stdio: 'inherit', ...opts });

if (process.argv.includes('--rebuild')) rmSync(dir, { recursive: true, force: true });

if (!existsSync(join(build, 'index.html'))) {
  console.log(`\nBuilding the before-AI version (${COMMIT}) into .before-ai/${COMMIT} (first run: a few minutes)...\n`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const tarFile = join(root, '.before-ai', `${COMMIT}.tar`);
  run('git', ['archive', '--format=tar', '-o', tarFile, COMMIT], { cwd: root });
  run('tar', ['-xf', tarFile, '-C', dir]);
  rmSync(tarFile);
  // Its build scripts (Create React App) are CommonJS: the "type": "module" line breaks them.
  const pkgPath = join(dir, 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  delete pkg.type;
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));
  run('npm', ['ci', '--no-audit', '--no-fund'], { cwd: dir });
  run('node', ['scripts/build.js'], {
    cwd: dir,
    env: { ...process.env, DISABLE_ESLINT_PLUGIN: 'true', CI: 'false', GENERATE_SOURCEMAP: 'false' },
  });
}

const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.gif': 'image/gif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg',
  '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain',
};

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = normalize(join(build, path));
  if (!file.startsWith(build)) { res.writeHead(403).end(); return; }
  // Any address that isn't a file opens the game (it has its own pages, as the old server did).
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(build, 'index.html');
  res.writeHead(200, { 'Content-Type': types[extname(file).toLowerCase()] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(PORT, '0.0.0.0', () => {
  const addresses = Object.values(networkInterfaces()).flat()
    .filter(a => a && a.family === 'IPv4' && !a.internal).map(a => a.address);
  console.log(`\nKaiju City before AI (${COMMIT}, 2026-06-05), built:`);
  console.log(`  Local:   http://localhost:${PORT}/`);
  for (const a of addresses) console.log(`  Network: http://${a}:${PORT}/`);
  console.log('\nCtrl+C to stop.\n');
});
