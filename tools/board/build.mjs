import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = 'tools/board/board.src';
const PAGES = { lobby: 'lobby/index.html', group: 'attendees/index.html' };
const MARK = /^@@(lobby|group|end)$/;

const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const write = (f, text) => writeFileSync(join(ROOT, f), text);
const fail = (message) => { console.error(message); process.exit(1); };
const atHead = (f) => {
  try { return execFileSync('git', ['show', 'HEAD:' + f], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); }
  catch { return null; }
};

function build(source, view) {
  const out = [];
  let open = '';
  source.split('\n').forEach((line, i) => {
    const m = line.match(MARK);
    if (!m) { if (!open || open === view) out.push(line); return; }
    const to = m[1];
    const ok = to === 'end' ? open !== '' : (open === '' || (open === 'lobby' && to === 'group'));
    if (!ok) fail(SRC + ' line ' + (i + 1) + ': ' + line + ' is out of place');
    open = to === 'end' ? '' : to;
  });
  if (open) fail(SRC + ': a marked block is never closed with @@end');
  return out.join('\n');
}

function hunks(a, b) {
  const n = a.length, m = b.length, w = m + 1;
  const len = new Int32Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      len[i * w + j] = a[i] === b[j] ? len[(i + 1) * w + j + 1] + 1 : Math.max(len[(i + 1) * w + j], len[i * w + j + 1]);
    }
  }
  const list = [];
  let i = 0, j = 0, cur = null;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { cur = null; i++; j++; continue; }
    if (!cur) { cur = { a0: i, a1: i, b0: j, b1: j }; list.push(cur); }
    if (j >= m || (i < n && len[(i + 1) * w + j] >= len[i * w + j + 1])) cur.a1 = ++i;
    else cur.b1 = ++j;
  }
  return list.reduce((done, h) => {
    const last = done[done.length - 1];
    const gap = last ? a.slice(last.a1, h.a0) : null;
    if (gap && gap.length <= 3 && gap.every((l) => l.trim().length <= 3)) { last.a1 = h.a1; last.b1 = h.b1; }
    else done.push(h);
    return done;
  }, []);
}

function take(lobby, group) {
  const a = lobby.split('\n'), b = group.split('\n');
  if (a.concat(b).some((l) => MARK.test(l))) fail('A page has a line that looks like a marker.');
  const out = [];
  let at = 0;
  for (const h of hunks(a, b)) {
    out.push(...a.slice(at, h.a0));
    if (h.a1 > h.a0) out.push('@@lobby', ...a.slice(h.a0, h.a1));
    if (h.b1 > h.b0) out.push('@@group', ...b.slice(h.b0, h.b1));
    out.push('@@end');
    at = h.a1;
  }
  out.push(...a.slice(at));
  return out.join('\n');
}

function report(source) {
  const lines = source.split('\n');
  let open = '', blocks = 0, shared = 0, lobbyOnly = 0, groupOnly = 0;
  for (const line of lines) {
    const m = line.match(MARK);
    if (m) { if (!open) blocks++; open = m[1] === 'end' ? '' : m[1]; continue; }
    if (!open) shared++; else if (open === 'lobby') lobbyOnly++; else groupOnly++;
  }
  console.log(shared + ' shared lines, ' + blocks + ' marked blocks (' + lobbyOnly + ' lobby lines, ' + groupOnly + ' group lines)');
}

const mode = process.argv[2] || '';

if (mode === '--take') {
  const head = atHead(SRC);
  if (head !== null && existsSync(join(ROOT, SRC)) && read(SRC) !== head) fail(SRC + ' has changes that are not committed. Commit or undo them first.');
  const source = take(read(PAGES.lobby), read(PAGES.group));
  for (const [view, page] of Object.entries(PAGES)) if (build(source, view) !== read(page)) fail('Could not rebuild ' + page + ' exactly. Nothing written.');
  write(SRC, source);
  report(source);
} else if (mode === '--check') {
  const source = read(SRC);
  const off = Object.entries(PAGES).filter(([view, page]) => build(source, view) !== read(page)).map(([, page]) => page);
  if (off.length) fail(off.join(' and ') + ' no longer match ' + SRC + '. See tools/board/README.md.');
  report(source);
} else if (!mode) {
  const source = read(SRC), head = atHead(SRC);
  const next = Object.entries(PAGES).map(([view, page]) => {
    const made = build(source, view), now = read(page);
    if (now !== made && (head === null || now !== build(head, view))) fail(page + ' was edited by hand. Nothing written. See tools/board/README.md.');
    return [page, made, now];
  });
  for (const [page, made, now] of next) if (made !== now) { write(page, made); console.log('wrote ' + page); }
  report(source);
} else fail('Use: node tools/board/build.mjs [--check | --take]');
