// 1.0.1 gegen den eingereichten Stand (Build 11, 8c891a8; eingefrorene Kopie in tests/fixtures/build11):
// Der Zweig darf kein Feld verlieren, keins dazuerfinden und keinen Wert ändern. Erlaubt ist nur:
// (1) „sicher“ wird zu „zur Prüfung“, (2) ein Minus-WORT vor der Zahl kehrt das Vorzeichen um, dann aber nur zur Prüfung.
const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'); const path = require('path'); const vm = require('vm');

function kern(dir, lang) {
  const ctx = vm.createContext({ navigator: { language: lang } }); ctx.window = ctx;
  for (const f of ['i18n.js', lang === 'en' ? 'pack-shk.en.js' : 'pack-shk.js', 'core.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
  return (text, type) => { const e = ctx.Core.extract(text, ctx.PACKS[lang], { learned: {}, materialMode: true, extraFields: [], type });
    return { felder: Array.from(e.fields, f => ({ k: f.key, v: String(f.value), u: f.unit || '', s: !!f.sure })), material: Array.from(e.materials, m => m.id + '×' + m.qty).join(','), ort: e.place ? e.place.id : '', teil: e.component ? e.component.id : '' }; };
}
// kleiner fester Zufallsgenerator: der Test ist wiederholbar
function rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const BAU = {
  de: {
    name: ['Vorlauf', 'Rücklauf', 'Vordruck', 'Anlagendruck', 'Wasserdruck', 'Druck', 'CO', 'Abgasverlust', 'Prüfdruck', 'Druckabfall', 'Druckverlust', 'Nachdruck', 'Sicherheitsventil', 'Therme', 'Kessel', 'Ventil', 'Sollwert', 'Temperatur'],
    zahl: ['0', '1', '3', '5', '6', '18', '45', '55', '0,5', '0,8', '1,2', '1,5', 'minus 5', '-5', '2-3', 'drei', 'null'],
    einheit: ['bar', 'mbar', 'Grad', 'ppm', 'Prozent', '%', 'Stunden', 'Minuten', '', ''],
    wort: ['gemessen', 'sollte', 'soll', 'sein', 'im Soll', 'erreicht', 'bei', 'kein', 'keinen', 'ohne', 'nicht', 'stattdessen', 'statt', 'danach', 'zunächst', 'am Ende', 'stabil', 'eingebaut', 'getauscht', 'ausgeschlossen', 'nach Kontrolle des', 'beträgt', 'für den', 'kein Druckabfall', 'ohne Druckabfall', 'Druck gehalten', 'dicht', 'F28', 'mit Wasser', 'Kunde', 'informiert werden', 'und', 'oder', 'Störung'],
    zeichen: [' ', ' ', ' ', ' ', ', ', '. ', ': ', '; '], typ: [undefined, undefined, 'druckprobe', 'wartung', 'stoerung'] },
  en: {
    name: ['flow', 'return', 'pre-charge', 'system pressure', 'pressure', 'CO', 'flue loss', 'test pressure', 'pressure drop', 'pressure loss', 'drop', 'pressure relief valve', 'boiler', 'valve', 'target value', 'setpoint', 'temperature'],
    zahl: ['0', '1', '3', '5', '6', '18', '45', '55', '0.5', '0.8', '1.2', '1.5', 'minus 5', '-5', '2-3', 'three', 'zero'],
    einheit: ['bar', 'mbar', 'degrees', 'ppm', 'percent', '%', 'hours', 'minutes', '', ''],
    wort: ['measured', 'should be', 'should', 'reads', 'on target', 'reached', 'at', 'no', 'not', 'without', 'instead', 'then', 'initially', 'at the end', 'stable', 'fitted', 'replaced', 'ruled out', 'after checking', 'is', 'for the', 'no pressure drop', 'no drop', 'pressure held', 'tight', 'F28', 'with water', 'customer', 'to be informed', 'and', 'or', 'fault', 'as specified', 'specified value'],
    zeichen: [' ', ' ', ' ', ' ', ', ', '. ', ': ', '; '], typ: [undefined, undefined, 'druckprobe', 'wartung', 'stoerung'] }
};
function satz(r, B) {
  const p = (l) => l[Math.floor(r() * l.length)]; let s = ''; const n = 2 + Math.floor(r() * 7);
  for (let i = 0; i < n; i++) { const w = r(); s += (w < 0.3 ? p(B.name) : w < 0.55 ? p(B.zahl) + (r() < 0.8 ? ' ' + p(B.einheit) : '') : w < 0.75 ? p(B.name) + ' ' + p(B.zahl) + ' ' + p(B.einheit) : p(B.wort)).trim() + p(B.zeichen); }
  return s.trim();
}
const MINUS = /(^|[^a-zäöüß])(minus)\s/i;

function vergleiche(alt, neu, text) {
  const fehler = [];
  if (alt.material !== neu.material) fehler.push('Material ' + alt.material + ' → ' + neu.material);
  if (alt.ort !== neu.ort) fehler.push('Ort ' + alt.ort + ' → ' + neu.ort);
  if (alt.teil !== neu.teil) fehler.push('Bauteil ' + alt.teil + ' → ' + neu.teil);
  const kA = alt.felder.map(f => f.k).join(','), kN = neu.felder.map(f => f.k).join(',');
  if (kA !== kN) { fehler.push('Felder ' + kA + ' → ' + kN); return fehler; }
  alt.felder.forEach((a, i) => { const b = neu.felder[i];
    if (a.u !== b.u) fehler.push(a.k + ': Einheit ' + a.u + ' → ' + b.u);
    if (!a.s && b.s) fehler.push(a.k + ': war zur Prüfung, jetzt sicher');
    if (a.v !== b.v) { const kehr = b.v === '-' + a.v || a.v === '-' + b.v; if (!(kehr && !b.s && MINUS.test(text))) fehler.push(a.k + ': Wert ' + a.v + ' → ' + b.v + (b.s ? '' : '?')); }
  });
  return fehler;
}

for (const lang of ['de', 'en']) test('1.0.1 gegen Build 11 (' + lang + '): 6000 erzeugte Sätze – kein Feld verloren, kein Wert umgehängt, höchstens „zur Prüfung“', () => {
  const alt = kern(path.join(__dirname, 'fixtures/build11'), lang), neu = kern(path.join(__dirname, '../docs'), lang);
  const r = rnd(lang === 'de' ? 20261215 : 15122026), funde = []; let anders = 0;
  for (let i = 0; i < 6000; i++) {
    const text = satz(r, BAU[lang]), typ = BAU[lang].typ[Math.floor(r() * BAU[lang].typ.length)];
    const a = alt(text, typ), b = neu(text, typ), f = vergleiche(a, b, text);
    if (JSON.stringify(a) !== JSON.stringify(b)) anders++;
    if (f.length && funde.length < 8) funde.push(text + ' [' + typ + '] → ' + f.join('; '));
  }
  assert.deepEqual(funde, []);
  assert.ok(anders > 0, 'der Vergleich muss auch Sätze treffen, in denen die neuen Regeln greifen');
});

test('1.0.1 gegen Build 11: die Sätze aus den Läufen 10a–10c (Codex)', () => {
  const S = [['de', 'Temperatur im Soll. Vorlauf 55 Grad gemessen.'], ['en', 'As specified, flow 55 degrees measured.'], ['en', 'As it should, flow reads 55 degrees.'], ['en', 'On target. Flow 55 degrees measured.'], ['de', 'Vordruck 1 bar. Vordruck stabil. Vorlauf 55 Grad.'], ['en', 'Pre-charge 1 bar. Pre-charge stable. Flow 55 degrees.'], ['de', 'Kein Druckabfall. Ohne Druckabfall bei 6 bar.', 'druckprobe'], ['en', 'No pressure drop initially. No drop at 6 bar.', 'druckprobe'],
    ['de', 'Kein Druckabfall. Kein erkennbarer Druckverlust bei 6 bar.', 'druckprobe'], ['en', 'No pressure drop. No detectable pressure loss at 6 bar.', 'druckprobe'], ['de', 'Vordruck 1 bar. Nach Kontrolle des Vordrucks Wasserdruck 1,5 bar.'], ['en', 'Pre-charge 1 bar. Pre-charge stable and flue loss 5 percent.'], ['de', 'Vorlauf im Soll bei 55 Grad gemessen.'], ['en', 'On target with flow at 55 degrees.'],
    ['de', 'Kein Druckabfall. Druckverlust bei 6 bar ausgeschlossen.', 'druckprobe'], ['en', 'No pressure drop. Pressure loss at 6 bar ruled out.', 'druckprobe'], ['de', 'Vordruck 1 bar. Nach Kontrolle des Vordrucks Anlagendruck 1 bar.'], ['en', 'Pre-charge 1 bar. After checking pre-charge system pressure 1 bar.'], ['de', 'Sollwert erreicht bei Vorlauf 55 Grad.'], ['en', 'Target value reached with flow at 55 degrees.'],
    ['de', 'Vorlauf 55 Grad, Kunde sollte informiert werden'], ['en', 'The client should be informed, flow 55 degrees'], ['de', 'Vordruck 0,8 bar, stattdessen Vordruck 1,2 bar'], ['de', 'Druckprobe 2-3 bar', 'druckprobe']];
  for (const [lang, text, typ] of S) {
    const a = kern(path.join(__dirname, 'fixtures/build11'), lang)(text, typ), b = kern(path.join(__dirname, '../docs'), lang)(text, typ);
    assert.deepEqual(vergleiche(a, b, text), [], text);
  }
});
