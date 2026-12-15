// 1.0.1: Hinweis zu Tonaufnahmen vor dem Einspielen einer Sicherung (8d.11), eindeutige Beschriftungen der PDF-Knöpfe (8b.11)
const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const docs = path.join(__dirname, '../docs');

function app(native) {
  const noop = () => {};
  const root = { addEventListener: noop, setAttribute: noop, appendChild: noop, querySelector: () => null };
  const ctx = vm.createContext({
    document: { ...root, body: root, documentElement: root, createElement: () => ({ ...root }), getElementById: id => id === 'app' ? root : null, querySelectorAll: () => [] },
    navigator: { language: 'de', onLine: true }, setTimeout: noop, clearTimeout: noop, addEventListener: noop, scrollTo: noop, getComputedStyle: () => ({ getPropertyValue: () => '' }),
    Capacitor: { isNativePlatform: () => native, getPlatform: () => native ? 'ios' : 'web', Plugins: { Vollversion: {} } }
  });
  ctx.window = ctx;
  for (const file of ['i18n.js', 'pack-shk.js', 'demo.js', 'core.js', 'app.js']) {
    let source = fs.readFileSync(path.join(docs, file), 'utf8');
    if (file === 'app.js') source = source.slice(0, source.indexOf('  (async function boot()')) + 'window.testApp = { A, S, seed, vSettings, docsCard }; })();';
    vm.runInContext(source, ctx, { filename: file });
  }
  return ctx.testApp;
}
const sicherung = (clips) => ({ at: '2026-12-01T10:00:00.000Z', jobs: [{ id: 'j1', entries: [{ id: 'e1', audio: Array.from({ length: clips }, () => ({ data: 'data:audio/webm;base64,AAAA', ms: 1000 })) }, { id: 'e2' }] }] });

test('8d.11 – iPhone: vor dem Einspielen steht, wie viele Tonaufnahmen nicht übernommen werden', () => {
  const t = app(true); t.S.importData = sicherung(3);
  assert.match(t.vSettings().main, /Tonaufnahmen in dieser Sicherung: 3\./);
});

test('8d.11 – kein Hinweis ohne Tonaufnahmen und keiner in der Web-Fassung', () => {
  const a = app(true); a.S.importData = sicherung(0);
  assert.doesNotMatch(a.vSettings().main, /Diese App bewahrt keinen Ton/);
  const w = app(false); w.S.importData = sicherung(3);
  assert.doesNotMatch(w.vSettings().main, /Diese App bewahrt keinen Ton/);
});

test('8b.11 – die PDF-Knöpfe der Berichtsliste tragen den Berichtsnamen als Beschriftung', () => {
  const t = app(true); t.S.jobs = t.seed();
  const html = t.docsCard(t.S.jobs[0]);
  const labels = [...html.matchAll(/data-a="pdf"[^>]*aria-label="([^"]+)"/g)].map(m => m[1]);
  assert.ok(labels.length >= 1 && labels.every(l => / – PDF$/.test(l)), html.slice(0, 300));
  assert.equal(new Set(labels).size, labels.length);
});
