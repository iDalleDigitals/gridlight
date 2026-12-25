// GridLight relay: lets the projector window run in Edge while the editor runs in Chrome,
// so Chrome's tab-sharing bar never appears on the projector.
// Start with `node relay.js`; it opens the editor in Chrome and the projector in Edge.
// Uses only Node built-ins. Listens on this computer only, and every request needs the
// random token from the URLs it opens, so other web pages cannot read your setup or tab.
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
// shortcut: everything is kept in memory; the editor sends it all again when it reconnects

const PORT = Number(process.env.GRIDLIGHT_PORT) || 7777;
// kept in a file, so open windows and saved links still work after a restart
const TOKEN_FILE = path.join(__dirname, '.relay-token');
const TOKEN = fs.existsSync(TOKEN_FILE) ? fs.readFileSync(TOKEN_FILE, 'utf8').trim() : crypto.randomBytes(16).toString('hex');
fs.writeFileSync(TOKEN_FILE, TOKEN);
const MAX_BODY = 1024 ** 3; // 1 GiB: room for a long video file

const state = new Map(); // setup keys (gridlight, gridlight-ui, gridlight-projector) -> JSON text
const media = new Map(); // media key -> { type, body }
const frames = new Map(); // live media key -> { version, body, waiting: [] }
const listeners = new Set(); // open event streams

const KEY = /^[\w:-]{1,100}$/;

function readBody(req, res) {
  return new Promise(resolve => {
    const chunks = [];
    let size = 0;
    req.on('data', c => {
      size += c.length;
      if (size > MAX_BODY) { res.writeHead(413).end(); req.destroy(); return resolve(null); }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', () => resolve(null));
  });
}

function frameSlot(key) {
  if (!frames.has(key)) frames.set(key, { version: 0, body: null, waiting: [] });
  return frames.get(key);
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); // pages opened from a file have no origin to name
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT');
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  res.setHeader('Access-Control-Expose-Headers', 'X-Version');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();

  const url = new URL(req.url, 'http://localhost');
  const given = Buffer.from(url.searchParams.get('token') ?? '');
  if (given.length !== TOKEN.length || !crypto.timingSafeEqual(given, Buffer.from(TOKEN))) return res.writeHead(403).end();
  const [, kind, key] = url.pathname.split('/');
  if (kind !== 'events' && !KEY.test(key ?? '')) return res.writeHead(400).end();

  if (kind === 'events' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    res.write(': connected\n\n'); // sends the headers now, even with nothing to report yet
    for (const [k, value] of state) res.write(`data: ${JSON.stringify({ key: k, value })}\n\n`);
    listeners.add(res);
    const ping = setInterval(() => res.write(': ping\n\n'), 20000);
    return req.on('close', () => { clearInterval(ping); listeners.delete(res); });
  }

  if (kind === 'state' && req.method === 'POST') {
    const body = await readBody(req, res);
    if (!body) return;
    const value = body.toString();
    state.set(key, value);
    for (const l of listeners) l.write(`data: ${JSON.stringify({ key, value })}\n\n`);
    return res.writeHead(204).end();
  }

  if (kind === 'media' && req.method === 'PUT') {
    const body = await readBody(req, res);
    if (!body) return;
    media.set(key, { type: req.headers['content-type'] || 'application/octet-stream', body });
    return res.writeHead(204).end();
  }
  if (kind === 'media' && req.method === 'GET') {
    const m = media.get(key);
    if (!m) return res.writeHead(404).end();
    return res.writeHead(200, { 'Content-Type': m.type, 'Cache-Control': 'no-store' }).end(m.body);
  }

  // Live tab frames: the editor posts each frame; the projector asks for anything newer than what it has.
  if (kind === 'frame' && req.method === 'POST') {
    const body = await readBody(req, res);
    if (!body) return;
    const slot = frameSlot(key);
    slot.version++;
    slot.body = body; // empty body: the tab is no longer shared
    for (const w of slot.waiting.splice(0)) w();
    return res.writeHead(204).end();
  }
  if (kind === 'frame' && req.method === 'GET') {
    const slot = frameSlot(key), after = Number(url.searchParams.get('after')) || 0;
    const send = () => {
      clearTimeout(timer);
      if (res.writableEnded) return;
      if (slot.version === after) return res.writeHead(204).end(); // nothing new yet: ask again
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'X-Version': String(slot.version), 'Cache-Control': 'no-store' }).end(slot.body);
    };
    const timer = setTimeout(send, 15000);
    if (slot.version !== after) return send(); // also after a relay restart, when versions start again
    slot.waiting.push(send);
    return req.on('close', () => { clearTimeout(timer); slot.waiting = slot.waiting.filter(w => w !== send); });
  }

  res.writeHead(404).end();
});

server.on('error', e => {
  console.error(e.code === 'EADDRINUSE'
    ? `Port ${PORT} is in use. Is the relay already running? Or start it on another port: set GRIDLIGHT_PORT=7778`
    : e.message);
  process.exit(1);
});

server.listen(PORT, '127.0.0.1', () => {
  const page = 'file:///' + path.join(__dirname, 'index.html').replace(/\\/g, '/');
  const editor = `${page}#relay=${TOKEN}&port=${PORT}`;
  const projector = `${page}#view&relay=${TOKEN}&port=${PORT}`;
  console.log(`GridLight relay running. Keep this window open while projecting.\n`);
  console.log(`Editor (Chrome):    ${editor}`);
  console.log(`Projector (Edge):   ${projector}\n`);
  if (process.platform === 'win32' && !process.argv.includes('--no-open')) {
    exec(`start "" chrome "${editor}"`, e => e && console.log('Could not start Chrome: open the editor link above yourself.'));
    exec(`start "" msedge --new-window "${projector}"`, e => e && console.log('Could not start Edge: open the projector link above yourself.'));
  }
});
