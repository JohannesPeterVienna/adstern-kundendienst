// Vollversion in der App selbst (echte Aktionen aus app.js, ohne Browser). Aus der Gegenprüfung von Codex, Lauf 7b (14.12.2026), übernommen.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const docs = path.resolve(__dirname, '../docs');
function fixture(plugin = {}, opts = {}) {
  const noop = () => {};
  const root = { addEventListener: noop, setAttribute: noop, appendChild: noop, querySelector: () => null };
  const ctx = vm.createContext({
    document: { ...root, body: root, documentElement: root, createElement: () => ({ ...root }),
      getElementById: id => id === 'app' ? root : null, querySelectorAll: () => [] },
    navigator: { language: 'de', onLine: true }, setTimeout: noop, clearTimeout: noop,
    addEventListener: noop, scrollTo: noop, getComputedStyle: () => ({ getPropertyValue: () => '' }),
    Capacitor: { isNativePlatform: () => true, getPlatform: () => opts.platform || 'ios', Plugins: { Vollversion: plugin } }
  });
  ctx.window = ctx;
  for (const file of ['i18n.js', 'pack-shk.js', 'demo.js', 'core.js', 'app.js']) {
    let source = fs.readFileSync(path.join(docs, file), 'utf8');
    // die echten Aktionen und die echte Darstellung bleiben; nur der automatische Start wird durch einen Testzugang ersetzt
    if (file === 'app.js') source = source.slice(0, source.indexOf('  (async function boot()')) +
      'window.testApp = { A, S, Lic, seed, contentKey, validBackup, makePdf, delDemos }; })();';
    vm.runInContext(source, ctx, { filename: file });
  }
  ctx.Core.Store.set = async () => true;
  ctx.Core.Store.setMany = async () => true;
  ctx.testApp.Lic.s.active = true;
  ctx.testApp.Lic.ready = !opts.loading;
  return { ...ctx.testApp, store: ctx.Core.Store, ctx };
}
const settle = () => new Promise(resolve => setImmediate(resolve));

test('ein fehlgeschlagenes Speichern verbraucht keinen freien Einsatz', async () => {
  const { A, S, Lic, store } = fixture();
  store.setMany = async () => false;
  A.newjob(); S.newJob.name = 'Prüfbetrieb'; A.njsave();
  await settle();
  assert.equal(S.jobs.length, 0);
  assert.equal(Lic.s.used, 0);
  assert.equal(S.newJob.name, 'Prüfbetrieb');
});

test('zwei Bestätigungen desselben Entwurfs erzeugen genau einen Einsatz', async () => {
  const { A, S, Lic } = fixture();
  Lic.s.used = 2;
  A.newjob(); S.newJob.name = 'Prüfbetrieb';
  A.njsave(); A.njsave();
  await settle();
  assert.deepEqual([S.jobs.length, Lic.s.used], [1, 3]);
});

test('Einsatz und Zähler gehen in derselben Speicherung auf das Gerät', async () => {
  const { A, S, Lic, store } = fixture();
  const calls = [];
  store.setMany = async (o) => { calls.push(o); return true; };
  Lic.s.used = 1;
  A.newjob(); S.newJob.name = 'Prüfbetrieb'; A.njsave();
  await settle();
  const c = calls.find((o) => o.lizenz);
  assert.ok(c && Array.isArray(c.jobs) && c.jobs.length === 1, 'Einsatz und Zähler im selben Aufruf');
  assert.equal(c.lizenz.used, 2);
});

test('der vierte Einsatz führt zur Ansicht Vollversion, ohne dass etwas angelegt wird', async () => {
  const { A, S, Lic } = fixture();
  Lic.s.used = 3;
  A.newjob();
  assert.equal(S.view, 'upgrade');
  assert.equal(S.jobs.length, 0);
});

test('eine veraltete Statusantwort bewahrt einen inzwischen bestätigten Kauf', async () => {
  const pending = Promise.withResolvers();
  const { Lic } = fixture({ status: () => pending.promise, buy: async () => ({ owned: true }) });
  const first = Lic.ask();
  await Lic.buy();
  pending.resolve({ checked: true, owned: false, used: 3 });
  await first;
  assert.equal(Lic.s.full, true);
});

test('Wiederherstellen ohne Anspruch nimmt eine nur lokal vermerkte Vollversion zurück', async () => {
  const { Lic } = fixture({ restore: async () => ({ owned: false }) });
  Lic.s.full = true;
  await Lic.restore();
  assert.equal(Lic.s.full, false);
});

test('ein Fehler der Statusabfrage sperrt eine gekaufte Vollversion nicht', async () => {
  const { Lic } = fixture({ status: async () => { throw new Error('kein Netz'); } });
  Lic.s.full = true; Lic.s.used = 9;
  await Lic.ask();
  assert.equal(Lic.s.full, true);
  assert.equal(Lic.may(), true);
});

test('bearbeitete Beispiele behalten: nur, wenn die freien Einsätze reichen', async () => {
  const { S, Lic, seed, delDemos } = fixture();
  S.jobs = seed().map((j) => Object.assign({ entries: [] }, j, { arrivedAt: new Date().toISOString() })); // alle drei bearbeitet
  const n = S.jobs.length;
  Lic.s.used = 3 - (n - 1); // ein Platz zu wenig
  await delDemos(true);
  assert.equal(S.jobs.filter((j) => j.demo).length, n, 'nichts umgewandelt, nichts gelöscht');
  Lic.s.used = 3 - n;
  await delDemos(true);
  assert.equal(S.jobs.filter((j) => j.demo).length, 0);
  assert.equal(S.jobs.length, n);
  assert.equal(Lic.s.used, 3);
});

test('eine geänderte UID verlangt eine neue Unterschrift; ohne neue Angaben bleibt der Fingerabdruck wie bisher', () => {
  const { S, seed, contentKey } = fixture();
  const job = seed()[0];
  const before = contentKey(Object.assign({}, job, { demo: false }));
  S.settings.companyUid = 'ATU12345678';
  assert.notEqual(contentKey(Object.assign({}, job, { demo: false })), before);
});

test('eine Sicherung mit leerem oder falsch bemaßtem Logo wird abgewiesen, eine alte ohne Logo bleibt lesbar', () => {
  const { validBackup } = fixture();
  assert.equal(validBackup({ jobs: [], settings: { logo: { data: 'data:image/jpeg;base64,', w: '8', h: 8 } } }), false);
  assert.equal(validBackup({ jobs: [], settings: { logo: { data: 'data:image/jpeg;base64,' + 'A'.repeat(200), w: '8', h: 8 } } }), false);
  assert.equal(validBackup({ jobs: [], settings: { company: 'Altbestand' } }), true);
});

test('„Alles löschen“ fasst den Zähler nicht an', async () => {
  const { A, S, Lic, store } = fixture();
  const calls = [];
  store.setMany = async (o) => { calls.push(o); return true; };
  Lic.s.used = 3;
  S.confirmReset = true;
  await A.reset2();
  await settle();
  assert.equal(Lic.s.used, 3);
  assert.equal(Lic.left(), 0);
  assert.ok(calls.every((o) => !('lizenz' in o)), 'der Zähler wird beim Löschen nicht überschrieben');
});

test('Start nach einer Neuinstallation: vor dem Abgleich wird nichts angelegt, danach gilt der Zähler aus dem Schlüsselbund', async () => {
  const { A, S, Lic } = fixture({ used: async () => ({ used: 3 }), status: async () => ({ checked: true, owned: false, used: 3 }), addListener: () => {} }, { loading: true });
  Lic.s.active = false;
  A.newjob();
  assert.notEqual(S.view, 'newjob', 'vor dem Abgleich öffnet sich das Anlegen nicht');
  await Lic.load();
  assert.equal(Lic.ready, true);
  assert.equal(Lic.s.used, 3);
  A.newjob();
  assert.equal(S.view, 'upgrade');
});

test('ein höherer Stand, der während des Speicherns eintrifft, bleibt erhalten', async () => {
  const { A, S, Lic, store } = fixture();
  let release; store.setMany = () => new Promise((r) => { release = () => r(true); });
  Lic.s.used = 0;
  A.newjob(); S.newJob.name = 'Prüfbetrieb'; A.njsave();
  Lic.s.used = 3; // der Schlüsselbund meldet inzwischen drei
  release(); await settle();
  assert.ok(Lic.s.used >= 3, 'der Zähler fällt nicht auf 1 zurück');
});

test('eine ältere, gescheiterte Preisabfrage entfernt den schon geladenen Preis nicht', async () => {
  const first = Promise.withResolvers();
  let n = 0;
  const { Lic } = fixture({ status: async () => ({ checked: true, owned: false }), price: () => (++n === 1 ? first.promise : Promise.resolve({ price: '29,99 €' })) });
  const a = Lic.ask();
  await settle();
  await Lic.ask();
  assert.equal(Lic.s.price, '29,99 €');
  first.reject(new Error('Zeit')); await a.catch(() => {});
  assert.equal(Lic.s.price, '29,99 €');
});

test('Kurzfassungen der Datenschutzerklärung verneinen den Kauf nicht', () => {
  for (const f of ['datenschutz.html', 'privacy.html']) {
    const t = fs.readFileSync(path.join(docs, 'rechtliches', f), 'utf8');
    assert.doesNotMatch(t, /keine Käufe|no purchases|verkauft nichts|sells nothing/, f);
  }
});

test('Schlüsselbund nicht lesbar und kein Stand im Gerätespeicher: das Anlegen wartet auf die Statusantwort', async () => {
  const status = Promise.withResolvers();
  const { A, S, Lic } = fixture({ used: async () => { throw new Error('gesperrt'); }, status: () => status.promise, addListener: () => {} }, { loading: true });
  await Lic.load();
  assert.equal(Lic.ready, false);
  A.newjob();
  assert.notEqual(S.view, 'newjob');
  const asked = Lic.ask();
  status.resolve({ checked: true, owned: false, used: 3 });
  await asked;
  assert.equal(Lic.ready, true);
  A.newjob();
  assert.equal(S.view, 'upgrade');
});

test('ein älterer Aufruf, dessen Status später kommt, entfernt den Preis des jüngeren nicht', async () => {
  const slow = Promise.withResolvers();
  let s = 0, pr = 0;
  const { Lic } = fixture({ status: () => (++s === 1 ? slow.promise : Promise.resolve({ checked: true, owned: false })),
    price: () => (++pr === 1 ? Promise.resolve({ price: '29,99 €' }) : Promise.reject(new Error('Netz'))) });
  const older = Lic.ask();
  await Lic.ask();
  assert.equal(Lic.s.price, '29,99 €');
  slow.resolve({ checked: true, owned: false }); await older;
  assert.equal(Lic.s.price, '29,99 €');
});

test('ein nicht gelungener Abgleich beim Wiederherstellen nimmt die Vollversion nicht zurück', async () => {
  const { Lic } = fixture({ restore: async () => { throw new Error('Besitz ungeklärt'); } });
  Lic.s.full = true;
  await Lic.restore();
  assert.equal(Lic.s.full, true);
});

test('Unterschrift im neu erzeugten Bericht nur mit passendem Fingerabdruck', () => {
  const src = fs.readFileSync(path.join(docs, 'app.js'), 'utf8');
  assert.match(src, /const sigOk = j\.signature && !!j\.sigFor && j\.sigFor === contentKey\(j\);/);
});

test('zwei Statusabfragen ohne lesbaren Schlüsselbund: die ältere Antwort gibt keinen zusätzlichen freien Einsatz frei (Codex, Lauf 7e)', async () => {
  const older = Promise.withResolvers(), newer = Promise.withResolvers();
  let n = 0;
  const { A, S, Lic, store } = fixture({ used: async () => { throw new Error('gesperrt'); }, status: () => (++n === 1 ? older.promise : newer.promise),
    price: async () => ({ price: '29,99 €' }), setUsed: async () => ({}), addListener: () => {} }, { loading: true });
  store.get = async () => null;
  await Lic.load();
  const first = Lic.ask(), second = Lic.ask();
  assert.equal(Lic.ready, false);
  older.resolve({ used: 3, checked: true, owned: false });
  await first;
  A.newjob();
  assert.equal(S.view, 'upgrade');
  assert.equal(S.jobs.length, 0);
  newer.resolve({ used: 3, checked: true, owned: false });
  await second;
  assert.equal(Lic.s.used, 3);
});

test('zwei Statusabfragen ohne lesbaren Schlüsselbund: scheitert die ältere, bleibt das Anlegen bis zur jüngeren gesperrt', async () => {
  const older = Promise.withResolvers(), newer = Promise.withResolvers();
  let n = 0;
  const { Lic, store } = fixture({ used: async () => { throw new Error('gesperrt'); }, status: () => (++n === 1 ? older.promise : newer.promise),
    price: async () => ({ price: '29,99 €' }), setUsed: async () => ({}), addListener: () => {} }, { loading: true });
  store.get = async () => null;
  await Lic.load();
  const first = Lic.ask(), second = Lic.ask();
  older.reject(new Error('kein Netz'));
  await first;
  assert.equal(Lic.ready, false);
  newer.reject(new Error('kein Netz'));
  await second;
  assert.equal(Lic.ready, true);
});

test('Wiederherstellen: kommt Apples Antwort erst nach der Wartefrist (Passworteingabe), wird der Stand frisch gelesen und gilt (Johannes am iPhone, 15.12.2026)', async () => {
  const late = Promise.withResolvers(); const apple = { owned: false };
  const { Lic, ctx } = fixture({ restore: () => late.promise, status: async () => ({ checked: true, owned: apple.owned, used: 0 }), price: async () => ({ price: '29,99 €' }), setUsed: async () => ({}) });
  let fire; ctx.setTimeout = (fn) => { fire = fn; }; ctx.window.setTimeout = ctx.setTimeout;
  const run = Lic.restore();
  await settle(); fire(); await run;
  assert.equal(Lic.s.busy, '');
  assert.match(Lic.s.note, /läuft noch/);
  assert.equal(Lic.s.full, false);
  apple.owned = true; late.resolve({ owned: true });
  for (let i = 0; i < 6; i++) await settle();
  assert.equal(Lic.s.full, true);
  assert.match(Lic.s.note, /wiederhergestellt/);
});

test('Wiederherstellen: eine späte, veraltete Antwort „nicht gekauft“ sperrt einen inzwischen bestätigten Kauf nicht (Codex, Lauf 9c)', async () => {
  const late = Promise.withResolvers(); const apple = { owned: false };
  const { Lic, ctx } = fixture({ restore: () => late.promise, status: async () => ({ checked: true, owned: apple.owned, used: 0 }), price: async () => ({ price: '29,99 €' }), setUsed: async () => ({}),
    buy: async () => { apple.owned = true; return { owned: true }; } });
  let fire; ctx.setTimeout = (fn) => { fire = fn; }; ctx.window.setTimeout = ctx.setTimeout;
  const run = Lic.restore();
  await settle(); fire(); await run;
  await Lic.buy();
  assert.equal(Lic.s.full, true);
  late.resolve({ owned: false });
  for (let i = 0; i < 6; i++) await settle();
  assert.equal(Lic.s.full, true);
  assert.doesNotMatch(Lic.s.note, /kein Kauf/);
});

test('Wiederherstellen: eine späte, veraltete Antwort „gekauft“ schaltet nicht frei, wenn der Store inzwischen „nicht gekauft“ meldet (Codex, Lauf 9c)', async () => {
  const late = Promise.withResolvers(); const apple = { owned: false };
  const { Lic, ctx } = fixture({ restore: () => late.promise, status: async () => ({ checked: true, owned: apple.owned, used: 0 }), price: async () => ({ price: '29,99 €' }), setUsed: async () => ({}) });
  let fire; ctx.setTimeout = (fn) => { fire = fn; }; ctx.window.setTimeout = ctx.setTimeout;
  const run = Lic.restore();
  await settle(); fire(); await run;
  late.resolve({ owned: true });
  for (let i = 0; i < 6; i++) await settle();
  assert.equal(Lic.s.full, false);
});

// Lauf 9d (Codex): Meldungen nach einer späten Antwort
function spaet(plugin) {
  const late = Promise.withResolvers(); const apple = { owned: false, checked: true };
  const f = fixture(Object.assign({ restore: () => late.promise, status: async () => ({ checked: apple.checked, owned: apple.owned, used: 0 }), price: async () => ({ price: '29,99 €' }), setUsed: async () => ({}) }, plugin(apple)));
  let fire; f.ctx.setTimeout = (fn) => { fire = fn; }; f.ctx.window.setTimeout = f.ctx.setTimeout;
  return { ...f, late, apple, ablauf: async () => { const run = f.Lic.restore(); await settle(); fire(); await run; }, warten: async () => { for (let i = 0; i < 8; i++) await settle(); } };
}

test('Wiederherstellen: scheitert der Abgleich erst nach der Wartefrist, steht nicht weiter „läuft noch“ da', async () => {
  const t = spaet(() => ({})); await t.ablauf();
  assert.match(t.Lic.s.note, /läuft noch/);
  t.late.reject(new Error('kein Netz')); await t.warten();
  assert.match(t.Lic.s.note, /gerade nicht möglich/);
});

test('Wiederherstellen: nach spätem Abgleich und ungeklärtem Besitz heißt es nicht „kein Kauf gefunden“', async () => {
  const t = spaet(() => ({})); await t.ablauf();
  t.apple.checked = false; t.late.resolve({ owned: false }); await t.warten();
  assert.doesNotMatch(t.Lic.s.note, /kein Kauf/);
  assert.match(t.Lic.s.note, /gerade nicht möglich/);
});

test('Wiederherstellen: nach spätem Abgleich und eindeutig verneintem Besitz heißt es „kein Kauf gefunden“', async () => {
  const t = spaet(() => ({})); await t.ablauf();
  t.late.resolve({ owned: false }); await t.warten();
  assert.match(t.Lic.s.note, /kein Kauf/);
  assert.equal(t.Lic.s.full, false);
});

test('Wiederherstellen: eine späte Antwort ersetzt die Meldung eines inzwischen gelungenen Kaufs nicht', async () => {
  const t = spaet((apple) => ({ buy: async () => { apple.owned = true; return { owned: true }; } })); await t.ablauf();
  await t.Lic.buy();
  assert.match(t.Lic.s.note, /Danke/);
  t.late.resolve({ owned: true }); await t.warten();
  assert.match(t.Lic.s.note, /Danke/);
  assert.equal(t.Lic.s.full, true);
});

// Android (Google Play Billing, 16.12.2026): dieselbe Schranke und dieselbe Kauflogik wie am iPhone, Texte nennen das Google-Konto
test('Android: das Kaufmodul gilt, der vierte Einsatz führt zur Vollversion', async () => {
  const { A, S, Lic } = fixture({}, { platform: 'android' });
  assert.ok(Lic.plug(), 'Kaufmodul auf Android aktiv');
  Lic.s.used = 3;
  A.newjob();
  assert.equal(S.view, 'upgrade');
  assert.equal(S.jobs.length, 0);
});

test('Android: „kein Kauf gefunden“ nennt das Google-Konto, iPhone die Apple-ID', async () => {
  const android = fixture({ restore: async () => ({ owned: false }) }, { platform: 'android' });
  await android.Lic.restore();
  assert.equal(android.Lic.s.note, 'Zu diesem Google-Konto wurde kein Kauf der Vollversion gefunden.');
  const ios = fixture({ restore: async () => ({ owned: false }) });
  await ios.Lic.restore();
  assert.equal(ios.Lic.s.note, 'Zu dieser Apple-ID wurde kein Kauf der Vollversion gefunden.');
});

test('Android: Kauf schaltet frei, Wiederherstellen übernimmt den Besitz', async () => {
  const { Lic } = fixture({ buy: async () => ({ owned: true }), restore: async () => ({ owned: true }) }, { platform: 'android' });
  await Lic.buy();
  assert.equal(Lic.s.full, true);
  assert.equal(Lic.s.note, 'Vollversion freigeschaltet. Danke!');
  await Lic.restore();
  assert.equal(Lic.s.note, 'Vollversion wiederhergestellt.');
});

test('andere Plattform (z. B. Browser-Hülle): kein Kaufmodul, keine Schranke', async () => {
  const { Lic } = fixture({}, { platform: 'web' });
  assert.equal(Lic.plug(), null);
});

// Konsortium Lauf 11a (16.12.2026): ohne Google Play nicht nur auf das Internet verweisen; Besitzabgleich bei Rückkehr in die App
test('Android: Meldungen bei gescheitertem Kauf/Wiederherstellen nennen Google Play, iPhone bleibt beim Internet-Hinweis', async () => {
  const fail = async () => { throw new Error('Google Play nicht erreichbar (3)'); };
  const a = fixture({ buy: fail, restore: fail }, { platform: 'android' });
  await a.Lic.buy();
  assert.match(a.Lic.s.note, /Google Play auf diesem Gerät eingerichtet/);
  await a.Lic.restore();
  assert.match(a.Lic.s.note, /^Wiederherstellen ist gerade nicht möglich\. .*Google Play/);
  const i = fixture({ buy: fail, restore: fail });
  await i.Lic.buy();
  assert.equal(i.Lic.s.note, 'Der Kauf ist gerade nicht möglich. Bitte die Internetverbindung prüfen und noch einmal versuchen.');
  await i.Lic.restore();
  assert.equal(i.Lic.s.note, 'Wiederherstellen ist gerade nicht möglich. Bitte die Internetverbindung prüfen und noch einmal versuchen.');
});

test('Android: neue Meldungen haben eine englische Fassung', () => {
  const src = fs.readFileSync(path.join(docs, 'app.js'), 'utf8'), i18n = fs.readFileSync(path.join(docs, 'i18n.js'), 'utf8');
  const neu = src.match(/T\("[^"]*Google Play auf diesem Gerät eingerichtet[^"]*"\)/g) || [];
  assert.equal(neu.length, 3);
  for (const t of neu) assert.ok(i18n.includes('"' + t.slice(3, -2) + '":'), 'Englisch fehlt: ' + t);
});

test('Android: Rückkehr in die App gleicht den Besitz bei Google Play ab; iPhone ohne diesen Abgleich', async () => {
  const plugin = { used: async () => ({ used: 0 }), status: async () => ({ checked: true, owned: true, used: 0 }),
    price: async () => ({ price: '29,99 €' }), addListener: () => {} };
  const a = fixture(plugin, { platform: 'android' }), heard = {};
  a.ctx.Capacitor.Plugins.App = { addListener: (name, f) => { heard[name] = f; } };
  a.store.get = async () => null;
  await a.Lic.load();
  assert.equal(typeof heard.resume, 'function', 'resume-Meldung angemeldet');
  assert.equal(a.Lic.s.full, false);
  heard.resume();
  await settle(); await settle();
  assert.equal(a.Lic.s.full, true, 'Besitz nach der Rückkehr gelesen');
  const i = fixture(plugin), iheard = {};
  i.ctx.Capacitor.Plugins.App = { addListener: (name, f) => { iheard[name] = f; } };
  i.store.get = async () => null;
  await i.Lic.load();
  assert.equal(iheard.resume, undefined);
});

// Gegenlauf 11c: ungeklärtes Kaufergebnis (keine Meldung von Google nach dem Kaufdialog) – nicht „nichts berechnet“ sagen
test('Kauf mit ungeklärtem Ergebnis: Hinweis auf selbsttätige Freischaltung bzw. Wiederherstellen, keine Freischaltung', async () => {
  const { Lic } = fixture({ buy: async () => ({ unclear: true }) }, { platform: 'android' });
  await Lic.buy();
  assert.equal(Lic.s.full, false);
  assert.equal(Lic.s.busy, '');
  assert.match(Lic.s.note, /^Google Play hat den Kauf noch nicht gemeldet\./);
  assert.doesNotMatch(Lic.s.note, /nichts berechnet/);
});
