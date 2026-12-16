/*
 * Feld-App · Bildschirme und Abläufe.
 * Liest Fachbegriffe ausschließlich aus window.PACK.
 */
(function () {
  "use strict";
  // Pack der gewählten Sprache (window.PACKS: de, en …); usePack() wechselt es zur Laufzeit
  const PACKS = window.PACKS || { de: window.PACK };
  let P = PACKS[window.I18N.pick(Object.keys(PACKS))] || window.PACK;
  const { Store, extract, normalize, readPlate, Checklists, Speech, /*WEB-ANFANG*/Recorder, /*WEB-ENDE*/compressImage, uid, Times, Reports, FIELD_DEFS, fmtNum, toNum } = window.Core;
  // Texte der Oberfläche: T(„deutscher Text“, {Platzhalter}) liefert sie in der Sprache des Packs
  const T = window.I18N.T;
  window.I18N.set(P.lang || "de"); window.Core.setLang(P.lang || "de");
  const loc = () => P.locale || "de-AT";
  const quote = (s) => T("„{s}“", { s });
  const $app = document.getElementById("app");

  /* ---------- Hilfen ---------- */
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tFmt = (iso) => iso ? new Date(iso).toLocaleTimeString(loc(), { hour: "2-digit", minute: "2-digit", hour12: false }) : "–";
  const dFmt = (iso) => new Date(iso).toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" });
  const dShort = (iso) => new Date(iso).toLocaleDateString(loc(), { day: "2-digit", month: "2-digit", year: "numeric" });
  const kindOf = (id) => P.jobKinds.find((k) => k.id === id) || P.jobKinds[0];
  const typeOf = (id) => P.entryTypes.find((t) => t.id === id) || P.entryTypes[0];
  // „kunde“ ist kein Empfänger aus dem Pack, sondern der Kunde des Einsatzes (Bericht direkt an ihn)
  const recip = (id) => P.recipients.find((r) => r.id === id) || { id, label: id === "kunde" ? P.labels.customer : id };
  const comp = (id) => P.components.find((c) => c.id === id);
  const fmtMin = (m) => (m >= 60 ? Math.floor(m / 60) + " h " : "") + (m % 60) + " min";
  const dur = (a, b) => (!a || !b ? "–" : fmtMin(Times.minutes(a, b)));
  const fmtQty = (q) => fmtNum(q);
  const fmtH = (h) => fmtNum(Math.round(h * 100) / 100);
  const roleLabel = (id) => ((P.crewRoles || []).find((r) => r.id === id) || { label: id || "" }).label;
  const leadRole = () => roleLabel(((P.crewRoles || [])[0] || {}).id) || T("Name");
  const placeById = (id) => (P.places || []).find((x) => x.id === id);
  // Feld-Definition: Zeit/Personen aus dem Kern, Messwerte und Auswahlfelder aus dem Pack, Störcode
  const fieldDef = (k) => FIELD_DEFS[k] || (P.measures || []).find((m) => m.key === k) || (k === "code" && P.code ? { key: "code", label: P.code.label, unit: "" } : null) || { key: k, label: k, unit: "" };
  // Schild am Gerät (Pack: plate). maker, type, year sind die festen Angaben des Geräts
  const plateFields = () => (P.plate && P.plate.fields) || [];
  const plateLabel = (k) => (plateFields().find((f) => f.key === k) || { label: k }).label;
  const plateVal = (a, k) => ((a.plate && a.plate.fields) || []).find((f) => f.key === k);
  // Zusatzangaben vom Schild (z. B. Nummer, Leistung), die nicht schon in „maker“/„year“ stecken
  const assetExtras = (a) => ((a.plate && a.plate.fields) || []).filter((f) => !["maker", "type", "year"].includes(f.key) && String(f.value).trim());
  const assetLine = (a) => [a.label, a.maker, a.year ? plateLabel("year") + " " + a.year : ""].filter(Boolean).join(" · ");
  const validEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || "").trim());
  // Rückmeldung am Handy (nur Android unterstützt Vibration)
  const buzz = (pat) => { try { if (navigator.vibrate) navigator.vibrate(pat); } catch (e) { /* egal */ } };

  const I = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    alert: '<path d="M12 3l9.5 16.5h-19z"/><path d="M12 10v4M12 17.5v.01"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    gauge: '<path d="M3.5 18a9 9 0 1 1 17 0"/><path d="M12 14l4-4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    send: '<path d="M4 12l16-8-6 16-3-7z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    tray: '<path d="M3 13h5l1 3h6l1-3h5"/><path d="M3 13l3-8h12l3 8v6H3z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V4h12"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    arrow: '<path d="M5 19L19 5M9 5h10v10"/>',
    more: '<circle cx="5" cy="12" r="1.9" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.9" fill="currentColor" stroke="none"/>',
    q: '<path d="M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .9-1 1.7M12 18h.01"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 20a6.5 6.5 0 0 0-3-5.5"/>',
    door: '<path d="M5 21V4h11v17M16 7h3v14M3 21h18"/><path d="M13 12.5v.01"/>',
    dial: '<circle cx="12" cy="10" r="7"/><path d="M12 10l3.5-3M8.5 21h7M12 17v4"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>',
    plate: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h6M7 12h10M7 15h8"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    // Marker-Symbole (welches zu welchem Einsatz gehört, legt das Pack fest)
    flame: '<path fill="currentColor" stroke="none" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/>',
    drop: '<path fill="currentColor" stroke="none" d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z"/>',
    snow: '<path stroke-width="2.6" d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/>',
  };
  const ic = (n) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || "") + "</svg>";
  const ics = (n, px) => ic(n).replace("<svg", '<svg width="' + px + '" height="' + px + '"');

  /* ---------- Marke, Gewerk-Marker, Einsatzart ---------- */
  const brandName = () => (P.brand ? P.brand.name || (P.brand.parts || []).join("") : "") || P.name;
  const wordmark = () => P.brand && P.brand.parts
    ? '<span class="wordmark"><span class="a">' + esc(P.brand.parts[0]) + '</span><span class="b">' + esc(P.brand.parts.slice(1).join("")) + "</span></span>"
    : '<span class="wordmark">' + esc(P.name) + "</span>";
  const tradeById = (id) => (P.trades || []).find((t) => t.id === id) || null;
  const tradeOf = (j) => tradeById(j.trade) || tradeById((P.components.find((c) => c.id === j.asset.component) || {}).trade);
  const mkStyle = (tr) => (tr ? ' style="--mk:var(--' + esc(tr.marker) + ')"' : "");
  const mkIcon = (tr) => (tr ? '<span class="mk" role="img" aria-label="' + esc(tr.label) + '">' + ic(tr.icon) + "</span>" : "");
  // Fehler-Art (tone "bad"): Magenta und immer mit Warndreieck, nie Farbe allein
  const kindPill = (k) => '<span class="pill' + (k.tone ? " " + esc(k.tone) : "") + '">' + (k.tone === "bad" ? ic("alert") : "") + esc(k.label) + "</span>";
  // Name einer Eintragsart, bei tone "bad" mit Warndreieck davor
  const typeName = (t) => (t.tone === "bad" ? '<span class="tone-bad">' + ic("alert") + "</span>" : "") + esc(t.label);
  const toneCls = (t) => (t.tone ? " " + esc(t.tone) : "");

  /* ---------- Zustand ---------- */
  const S = {
    jobs: [], outbox: [], learned: {}, usage: {},
    // Erweiterung des Betriebs: eigene Artikel und Räume, Favoriten. Ergänzt das Pack, ohne es zu ändern
    ext: { articles: [], places: [], fav: { article: [], place: [] } }, extNew: { article: "", articleUnit: "", place: "" }, plate: null,
    settings: { company: P.labels.company, companyAddress: "", companyPhone: "", companyUid: "", logo: null, tech: "", officeEmail: "", stockEmail: "", /*WEB-ANFANG*/recordAudio: false, /*WEB-ENDE*/theme: "auto" },
    view: "today", jobId: null, draft: null, sheet: null, toast: null, entryFilter: "all", entryGroup: "time",
    listen: null, partial: "", online: navigator.onLine, confirmReset: false, newJob: null, markup: null, importData: null,
  };
  const job = () => S.jobs.find((j) => j.id === S.jobId);
  // Speichert alles; liefert false, wenn ein Teil nicht dauerhaft gespeichert werden konnte (Speicher voll, nur Arbeitsspeicher)
  let saveWarned = 0;
  async function save(force, extra) {
    // während eines Abschlusses speichert nur der Abschluss selbst (sonst landete ein halber Abschluss im Speicher)
    if (S.closing && !force) return false;
    // ließ sich der vorhandene Bestand beim Start nicht lesen, wird nichts überschrieben (sonst ersetzten Beispiele die echten Einsätze)
    if (Store.readFail) { toast(T("Die gespeicherten Einsätze ließen sich nicht lesen. Bitte die App neu starten. Bis dahin wird nichts überschrieben.")); return false; }
    const ok = await Store.setMany(Object.assign({ jobs: S.jobs, outbox: S.outbox, learned: S.learned, settings: S.settings, usage: S.usage, ext: S.ext }, extra || {}));
    if (!ok && Date.now() - saveWarned > 60000) { saveWarned = Date.now(); toast(T("Speichern hat nicht geklappt. Ist der Speicher des Handys voll? Bitte unter „Mehr“ eine Sicherung speichern.")); }
    return ok;
  }
  // Eigene Artikel und Räume an die Listen des Packs anhängen (das Pack selbst bleibt unverändert)
  // je Pack (Sprache) die Listen, wie sie im Pack stehen, bevor Eigenes dazukommt
  const BASES = {};
  const baseOf = (pk) => BASES[pk.lang || "de"] || (BASES[pk.lang || "de"] = { articles: pk.articles.slice(), places: (pk.places || []).slice() });
  baseOf(P);
  function applyExt() {
    const e = S.ext; e.fav = e.fav || {}; e.articles = e.articles || []; e.places = e.places || [];
    const BASE = baseOf(P);
    P.articles = BASE.articles.concat(e.articles.map((a) => Object.assign({ own: true }, a)));
    P.places = BASE.places.concat(e.places.map((a) => Object.assign({ own: true }, a)));
  }
  const isFav = (kind, id) => ((S.ext.fav || {})[kind] || []).includes(id);
  // Reihenfolge in Auswahllisten: zuerst das Gerät des Einsatzes, dann Favoriten des Betriebs, dann zuletzt benutzt, dann der Katalog
  const used = (kind, id) => ((S.usage[kind] || {})[id] || 0);
  const countUse = (kind, id) => { if (!id) return; S.usage[kind] = S.usage[kind] || {}; S.usage[kind][id] = used(kind, id) + 1; };
  const byUse = (kind, list, first) => list.slice().sort((a, b) => (b.id === first) - (a.id === first) || isFav(kind, b.id) - isFav(kind, a.id) || used(kind, b.id) - used(kind, a.id));
  const APP_VERSION = "1.0.0";
  // Bild- und Tonquellen nur als eingebettete Daten zulassen (auch aus eingespielten Sicherungen): nichts anderes gelangt in ein src-Attribut
  const MEDIA = /^data:(image\/(jpeg|png|webp|gif)|audio\/[a-z0-9.+-]+(;[a-z0-9=.+-]+)*);base64,[A-Za-z0-9+/=\s]+$/i;
  const srcOf = (u) => (typeof u === "string" && MEDIA.test(u) ? esc(u) : "");
  // Android-Zurück-Taste: erst Ebenen schließen, dann eine Seite zurück; auf „Heute“ die App in den Hintergrund legen
  let backArmed = 0;
  function nativeBack() {
    const AppP = isNative() && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (!AppP) return;
    AppP.addListener("pause", () => {
      // getippte, noch nicht übernommene Feldkorrektur in den Entwurf (unbestätigt), damit sie die Sicherung erreicht
      const inp = document.getElementById("fv"), sf = S.sheet && S.sheet.kind === "field" && S.draft && S.draft.rev && S.draft.rev.fields[S.sheet.i];
      if (inp && sf && sf.value !== inp.value.trim()) { sf.value = inp.value.trim(); sf.sure = false; }
      const heard = S.listen && S.listen.target === "draft" ? S.partial : "", before = S.draft ? S.draft.text : null;
      stopListening(true);
      save(); saveWork(heard && S.draft && S.draft.text === before ? heard : "");
    });
    AppP.addListener("backButton", () => {
      if (S.listen) { stopListening(); return; }
      if (S.sheet) { A.closesheet(null); return; }
      if (S.markup || S.viewer) { S.markup = null; S.viewer = null; render(); return; }
      const parent = { job: "today", capture: "job", review: "capture", checklist: "job", finish: "job", outbox: "today", settings: "today", newjob: "today", upgrade: "today" }[S.view];
      if (!parent) { AppP.minimizeApp(); return; }
      if (S.view === "capture" && S.draft && (S.draft.text.trim() || S.draft.photos.length/*WEB-ANFANG*/ || (S.draft.audio || []).length/*WEB-ENDE*/) && Date.now() - backArmed > 2500) {
        backArmed = Date.now(); toast(T("Eintrag noch nicht gespeichert. Nochmal Zurück verwirft ihn.")); return;
      }
      const nj = S.newJob;
      if (S.view === "newjob" && nj && [nj.name, nj.address, nj.phone, nj.email, nj.maker, nj.issue].some((v) => (v || "").trim()) && Date.now() - backArmed > 2500) {
        backArmed = Date.now(); toast(T("Einsatz noch nicht angelegt. Nochmal Zurück verwirft ihn.")); return;
      }
      backArmed = 0;
      if (parent === "job") { save(); go("job"); } else go(parent);
    });
  }
  // Angefangene Eingabe (Eintrag oder neuer Einsatz) beim Wechsel in den Hintergrund sichern: beendet das System die App, kommt sie beim nächsten Start wieder
  // heard: bis eben gesprochener Text, der wegen des Wechsels noch nicht im Entwurf steht (sein Endergebnis kommt evtl. nicht mehr an)
  function saveWork(heard) {
    const w = S.draft && S.jobId && (S.view === "capture" || S.view === "review") ? { at: Date.now(), jobId: S.draft.jobId || S.jobId, draft: Object.assign({}, S.draft, heard ? { text: (S.draft.text.trim() + " " + heard).trim(), speechCut: (S.draft.text.trim() + " " + heard).trim() } : {}) }
      : S.newJob && S.view === "newjob" ? { at: Date.now(), newJob: S.newJob } : null;
    if (w && w.draft && S.view === "review" && S.sheet && S.sheet.kind === "addmaterial") {
      w.pendingMaterial = { tmp: Object.assign({}, S.sheet.tmp), name: S.extNew.article };
    }
    if (Store.readFail) return Promise.resolve(false); // unlesbarer Bestand: auch den Entwurf nicht überschreiben
    if (!w && S.workOrphan) return Promise.resolve(true); // beim Start nicht zuzuordnender Entwurf bleibt, bis er verfällt
    S.workOrphan = false;
    return Store.set("work", w).then((ok) => { if (ok) S.workRef = w; return ok; });
  }
  // Vorhandene Bestände und ältere Web-Sicherungen können ausgemusterte Metadaten enthalten.
  function discardOldCounters(jobs, settings, work) {
    delete settings.testCond;
    for (const j of jobs) for (const entry of j.entries || []) delete entry.metrics;
    if (work && work.draft) delete work.draft.m;
  }
  async function restoreWork() {
    const w = S.workRef;
    if (!w || Store.readFail || Date.now() - w.at > 3 * 864e5) return;
    if (w.draft && S.jobs.some((j) => j.id === w.jobId && !j.closedAt)) {
      const data = { jobId: w.jobId, draft: Object.assign({}, w.draft, { jobId: w.jobId }) };
      if (w.pendingMaterial && w.pendingMaterial.tmp && w.draft.rev) {
        data.sheet = { kind: "addmaterial", tmp: Object.assign({}, w.pendingMaterial.tmp) };
        S.extNew.article = w.pendingMaterial.name || "";
      }
      go(data.sheet ? "review" : "capture", data);
      toast(T("Der angefangene Eintrag ist wieder da."));
    }
    else if (w.newJob) { go("newjob", { newJob: w.newJob }); toast(T("Der angefangene Einsatz ist wieder da.")); }
    else { S.workOrphan = true; return; } // nicht zuzuordnen: liegen lassen (verfällt nach 3 Tagen)
    // die gesicherte Kopie bleibt, bis der Eintrag gespeichert ist oder die nächste Pause den neuen Stand sichert
  }
  const isNative = () => { const C = window.Capacitor; return !!(C && C.isNativePlatform && C.isNativePlatform()); };
  function go(view, extra) { Object.assign(S, { view, sheet: null, markup: null, viewer: null }, extra || {}); stopListening(); render(); window.scrollTo(0, 0); }

  /* ---------- Vollversion: drei eigene Einsätze frei, danach einmaliger Kauf (Regeln: Core.License) ---------- */
  // Kennung des Kaufprodukts steht im Pack (store.fullVersion), der Kern kennt keine Marke
  const fullId = () => (P.store && P.store.fullVersion) || "";
  const Lic = {
    s: { active: false, full: false, used: 0, price: "", busy: "", note: "" },
    // das Kaufmodul gibt es in der iPhone-App (StoreKit) und in der Android-App (Google Play Billing); im Browser gibt es keine Schranke
    plug() { const C = window.Capacitor; return (fullId() && isNative() && C.getPlatform && (C.getPlatform() === "ios" || C.getPlatform() === "android") && C.Plugins && C.Plugins.Vollversion) || null; },
    // Texte, die das Konto des Stores nennen: Apple-ID auf dem iPhone, Google-Konto auf Android
    android() { const C = window.Capacitor; return !!(C && C.getPlatform && C.getPlatform() === "android"); },
    none() { return this.android() ? T("Zu diesem Google-Konto wurde kein Kauf der Vollversion gefunden.") : T("Zu dieser Apple-ID wurde kein Kauf der Vollversion gefunden."); },
    may() { return Core.License.mayCreate(this.s); },
    left() { return Core.License.left(this.s.used); },
    ready: false, // erst wenn Gerätespeicher und Schlüsselbund gelesen sind, darf angelegt und umgewandelt werden (Codex, Lauf 7c)
    pgen: 0, // Preisabfragen: nur die jüngste gilt, auch wenn eine ältere später scheitert
    asked: 0, // die jüngste Statusabfrage: nur sie gibt ohne gelesenen Zähler das Anlegen frei
    gen: 0, // jede Abfrage und jeder Kauf zählt hoch: eine ältere, verspätete Antwort ändert nichts mehr (Codex, Lauf 7b)
    rec() { return { used: this.s.used, full: this.s.full }; },
    // Schlüsselbund mit dem gespeicherten Stand abgleichen; schlägt das fehl, gilt der Gerätespeicher und es wird beim nächsten Start nachgeholt
    async sync() { const p = this.plug(); if (p) { try { await p.setUsed({ used: this.s.used }); } catch (e) { /* */ } } },
    async keep() { const ok = await Store.set("lizenz", this.rec()); await this.sync(); return ok; },
    // nur der Gerätespeicher: schnell und ohne Netz. Der Store wird danach gefragt, die Bedienung wartet nicht darauf
    async load() {
      const rec = await Store.get("lizenz", null), st = rec || {};
      this.s.used = Core.License.used(st.used); this.s.full = st.full === true;
      const p = this.plug(); if (!p) { this.ready = true; return; }
      this.s.active = true;
      // Zähler aus dem Schlüsselbund: ohne Netz und sofort. Ist er höher als der Gerätespeicher (z. B. nach einer Neuinstallation), gilt er
      let read = false;
      try { const k = await p.used(); read = true; const u = Core.License.used(this.s.used, k.used); if (u !== this.s.used) { this.s.used = u; await Store.set("lizenz", this.rec()); } } catch (e) { /* Schlüsselbund nicht lesbar */ }
      // gibt es weder einen Stand im Gerätespeicher noch einen lesbaren Schlüsselbund, wartet das Anlegen auf die erste Antwort von ask() (Codex, Lauf 7d)
      this.ready = read || !!rec;
      // bestätigt Apple einen Kauf später (z. B. eine Kaufanfrage in der Familie), meldet das Kaufmodul „changed“
      try { p.addListener("changed", () => { this.ask().then(() => { if (this.s.full) this.s.note = ""; render(); }); }); } catch (e) { /* ohne Meldung: der Stand wird beim nächsten Start gelesen */ }
      // Android: bei jeder Rückkehr in die App den Besitz bei Google Play abgleichen – dabei wird ein noch unbestätigter Kauf
      // bestätigt (sonst erstattet Google nach drei Tagen). Neu gezeichnet wird nur, wenn sich der Besitz geändert hat (Konsortium, Lauf 11a)
      if (this.android()) {
        try {
          const AppP = window.Capacitor.Plugins && window.Capacitor.Plugins.App;
          if (AppP) AppP.addListener("resume", () => { if (this.s.busy) return; const was = this.s.full; this.ask().then(() => { if (this.s.full !== was) render(); }).catch(() => { /* Abgleich beim nächsten Mal */ }); });
        } catch (e) { /* ohne Meldung: der Abgleich folgt beim nächsten Start */ }
      }
    },
    // Stand vom Store holen: Besitz und Zähler im Schlüsselbund, getrennt davon der Preis. Schlägt die Abfrage fehl, bleibt der zuletzt bekannte Besitz gültig
    async ask() {
      const p = this.plug(); if (!p) return;
      const g = ++this.gen, pg = ++this.pgen; // Reihenfolge für Besitz und Preis steht beim Eintritt fest
      this.asked = g;
      let read = false, checked = false; // checked: der Store hat den Besitz in dieser (jüngsten) Abfrage eindeutig bestätigt oder verneint
      try {
        const r = await p.status({ product: fullId() });
        read = true; checked = g === this.gen && r.checked === true;
        const before = JSON.stringify(this.rec());
        // der Zähler steigt nur: er gilt auch aus einer älteren Antwort. Der Besitz gilt nur aus der jüngsten (Codex, Lauf 7e)
        this.s.used = Core.License.used(this.s.used, r.used);
        if (g === this.gen && r.checked === true) this.s.full = r.owned === true;
        if (before !== JSON.stringify(this.rec())) await Store.set("lizenz", this.rec());
        if (r.used !== this.s.used) await this.sync();
      } catch (e) { /* Besitz ungeklärt: der gespeicherte Stand bleibt */ }
      // Anlegen freigeben: mit einem gelesenen Zähler sofort; ohne Antwort erst, wenn auch die jüngste Abfrage gescheitert ist
      if (read || g === this.asked) this.ready = true;
      try { const r = await p.price({ product: fullId() }); if (pg === this.pgen) this.s.price = typeof r.price === "string" ? r.price : ""; } catch (e) { if (pg === this.pgen) this.s.price = ""; }
      return checked;
    },
    // nach einer Speicherung, die den Zähler mitgesichert hat: ein inzwischen höherer Stand bleibt erhalten
    took(lic, n) { const now = Core.License.used(this.s.used); this.s.used = Math.max(lic.used, now); if (this.s.used !== lic.used) Store.set("lizenz", this.rec()); this.sync(); },
    // solange der Stand vom Gerät noch gelesen wird, wird nichts angelegt
    wait() { if (this.ready) return false; toast(T("Einen Moment, die App liest noch den Stand auf diesem Gerät.")); return true; },
    // neuer Zählerstand für eine Speicherung, die Einsatz und Zähler gemeinsam sichert
    next(n) { return { used: Core.License.used(this.s.used) + (n || 1), full: this.s.full }; },
    op: 0, // jeder Kauf und jedes Wiederherstellen zählt hoch: eine Meldung gehört immer zum jüngsten Vorgang (Codex, Lauf 9d)
    async buy() {
      const p = this.plug(); if (!p || this.s.busy) return;
      this.op++;
      this.s.busy = "buy"; this.s.note = ""; render();
      try {
        const r = await p.buy({ product: fullId() });
        this.gen++;
        if (r.owned === true) { this.s.full = true; await this.keep(); this.s.note = T("Vollversion freigeschaltet. Danke!"); }
        else if (r.pending === true) this.s.note = T("Der Kauf wartet noch auf eine Freigabe. Sobald er bestätigt ist, wird die Vollversion von selbst freigeschaltet.");
        else if (r.unclear === true) this.s.note = T("Google Play hat den Kauf noch nicht gemeldet. Wurde bezahlt, wird die Vollversion von selbst freigeschaltet – sonst später „Käufe wiederherstellen“ antippen.");
        else if (r.cancelled !== true) this.s.note = T("Der Kauf wurde nicht abgeschlossen. Es wurde nichts berechnet.");
      } catch (e) { this.s.note = this.android() ? T("Der Kauf ist gerade nicht möglich. Bitte prüfen, ob Google Play auf diesem Gerät eingerichtet und das Internet verbunden ist, und noch einmal versuchen.") : T("Der Kauf ist gerade nicht möglich. Bitte die Internetverbindung prüfen und noch einmal versuchen."); }
      this.s.busy = ""; render();
    },
    async restore() {
      const p = this.plug(); if (!p || this.s.busy) return;
      const myOp = ++this.op;
      this.s.busy = "restore"; this.s.note = ""; render();
      // der Abgleich mit dem App Store ist gelungen: was er meldet, gilt in beide Richtungen
      const apply = async (r) => {
        this.gen++;
        const was = this.s.full; this.s.full = r.owned === true;
        if (was !== this.s.full) await this.keep();
        this.s.note = this.s.full ? T("Vollversion wiederhergestellt.") : this.none();
      };
      const notDone = () => { this.s.note = this.android() ? T("Wiederherstellen ist gerade nicht möglich. Bitte prüfen, ob Google Play auf diesem Gerät eingerichtet und das Internet verbunden ist, und noch einmal versuchen.") : T("Wiederherstellen ist gerade nicht möglich. Bitte die Internetverbindung prüfen und noch einmal versuchen."); };
      const call = p.restore({ product: fullId() });
      try {
        // nach 45 s werden die Tasten wieder frei (ohne Netz kann der Abgleich hängen; DeepSeek, Lauf 7b). Die Antwort gilt trotzdem,
        // wenn sie später kommt: Apple fragt beim Wiederherstellen oft nach dem Passwort, und das Eintippen dauert (Johannes am iPhone, 15.12.2026)
        await apply(await Promise.race([call, new Promise((ok, no) => window.setTimeout(() => no(new Error("Zeit")), 45000))]));
      } catch (e) {
        if (e && e.message === "Zeit") {
          this.s.note = this.android() ? T("Der Abgleich mit Google Play läuft noch. Die Antwort erscheint hier, sobald sie da ist.")
            : T("Der Abgleich mit dem App Store läuft noch (zum Beispiel die Anmeldung bei Apple). Die Antwort erscheint hier, sobald sie da ist.");
          // die späte Antwort selbst wird nicht übernommen (inzwischen kann gekauft oder neu abgeglichen worden sein):
          // sie ist nur der Anlass, den aktuellen Stand frisch vom Store zu lesen (Codex, Lauf 9c).
          // Gemeldet wird nur, wenn kein neuerer Kauf oder Abgleich begonnen hat, und „kein Kauf“ nur nach einer eindeutigen Antwort des Stores (Lauf 9d)
          call.then(() => true, () => false).then(async (ok) => {
            const sure = ok ? await this.ask() : false;
            if (myOp !== this.op || this.s.busy) return;
            if (ok && this.s.full) this.s.note = T("Vollversion wiederhergestellt.");
            else if (ok && sure) this.s.note = this.none();
            else notDone();
            render();
          });
        } else notDone();
      }
      this.s.busy = ""; render();
    },
  };

  let toastTimer = null;
  function toast(text, undo) {
    S.toast = { text, undo }; renderToast();
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { S.toast = null; renderToast(); }, undo ? 6000 : Math.min(9000, Math.max(3000, String(text).length * 55)));
  }

  /* ---------- Sprache ---------- */
  // „Weiter“ während des Diktats: erst den letzten erkannten Text abwarten, dann prüfen
  // nur prüfen, wenn es etwas zu prüfen gibt (sonst bleibt die Erfassung offen)
  function afterListen() {
    // „Übernehmen“ während des Diktats: erst nach dem Schlusstext ausführen (siehe savefield/platesave)
    if (S.afterStop) { const f = S.afterStop; S.afterStop = null; setTimeout(f, 0); }
    if (S.reviewAfter) { S.reviewAfter = false; if (S.view === "capture" && S.draft && hasContent(S.draft)) setTimeout(() => A.review(), 0); } }
  const hasContent = (d) => !!(d && (d.text.trim() || d.photos.length/*WEB-ANFANG*/ || (d.audio || []).length/*WEB-ENDE*/));
  // eben erst gestartet: ein zweiter Tipp (Doppeltipp, Handschuh) auf eine andere Taste an derselben Stelle zählt nicht
  const justStarted = () => !!S.listen && Date.now() - S.listen.t0 < 1500;
  function startListening(target) {
    if (!Speech.available()) return false;
    S.listen = { target, t0: Date.now(), state: "starting" };
    // Feld- und Schild-Diktat gehören zu genau dem Feld bzw. Schild, für das sie gestartet wurden
    // Checkliste: der Einsatz, in dem das Diktat begann (nicht der, der beim Schlusstext offen ist)
    const ref = target === "field" ? S.sheet : target === "plate" ? S.plate : target === "draft" ? S.draft : target === "issue" ? S.newJob : target === "check" ? job() : null;
    if (target === "field" && ref) { ref.heard = false; ref.unclear = false; }
    S.partial = "";
    paintTalk();
/*WEB-ANFANG*/
    const withAudio = target === "draft" && S.settings.recordAudio === true && Recorder.supported;
    const ended = () => { if (withAudio) finishRecording(); };
/*WEB-ENDE*/
    Speech.start({
      partial: (t) => { S.partial = t || ""; const el = document.getElementById("partial"); if (el) el.textContent = S.partial; },
      final: (t, cut) => onSpoken(target, t, ref, cut),
      state: (st, reason) => {
        if (!S.listen) return;
        if (st === "listening" && S.listen.state !== "listening") buzz(25);
        S.listen.state = st;
        if (st === "idle") {
          buzz(12);
          S.listen = null; S.partial = ""; /*WEB-ANFANG*/ended(); /*WEB-ENDE*/afterListen();
          if (reason === "not_granted") toast(T("Mikrofon nicht erlaubt. Bitte die Mikrofon-Taste der Tastatur nutzen."));
          else if (reason === "unavailable") { Speech.kind = "none"; toast(T("Sprache ist hier nicht verfügbar. Mikrofon-Taste der Tastatur nutzen.")); }
        }
        paintTalk();
      },
      error: (code) => {
        if (!S.listen) return;
        // Abbruch: vorgemerktes Speichern von Schild oder Störungsbeschreibung entfällt, der Dialog bleibt offen
        if ((target === "plate" || target === "issue") && code !== "stopped" && code !== "dismissed") S.afterStop = null;
        S.listen = null; S.partial = ""; paintTalk(); /*WEB-ANFANG*/ended(); /*WEB-ENDE*/afterListen();
/*WEB-ANFANG*/
        if (code === "audio_conflict" && withAudio) { S.settings.recordAudio = false; save(); toast(T("Aufnahme und Erkennung zugleich klappt auf diesem Gerät nicht. Aufnahme ist aus, bitte nochmal sprechen.")); return; }
/*WEB-ENDE*/
        if (code === "no_speech") toast(T("Nichts gehört. Taste halten und deutlich reden."));
        else if (code === "not_granted") toast(T("Mikrofon nicht erlaubt. Bitte die Mikrofon-Taste der Tastatur nutzen."));
        else if (code === "unavailable") { Speech.kind = "none"; toast(T("Sprache ist hier nicht verfügbar. Mikrofon-Taste der Tastatur nutzen.")); render(); }
        else if (code !== "stopped" && code !== "dismissed") toast(T("Spracherkennung gerade nicht erreichbar. Text tippen oder später nochmal."));
      },
    }, P.locale, speechHints());
/*WEB-ANFANG*/
    if (withAudio) Recorder.start();
/*WEB-ENDE*/
    // einmal sagen, wer die Sprache erkennt (Datenschutz)
    if ((Speech.kind === "native"/*WEB-ANFANG*/ || Speech.kind === "webspeech"/*WEB-ENDE*/) && !S.settings.speechInfo) {
      S.settings.speechInfo = true; save();
      toast(/*WEB-ANFANG*/Speech.kind === "native" ? /*WEB-ENDE*/T("Die Sprache erkennt die Spracherkennung des Handys (Apple bzw. Google), je nach Gerät auch über deren Server. Details: „Mehr“ → Datenschutz.")/*WEB-ANFANG*/ : T("Die Sprache erkennt die Spracherkennung des Browsers, meist über den Server des Browser-Anbieters. Details: „Mehr“ → Datenschutz.")/*WEB-ENDE*/);
    }
    return true;
  }
  // Fachwörter für die Erkennung: Bauteile, Material, Messgrößen und Werkstoffe des Packs, dazu die eigenen Artikel (höchstens 100)
  function speechHints() {
    const out = [], add = (x) => { x = String(x || "").split(/\s*[\/(]/)[0].trim(); if (x.length > 2 && !out.includes(x)) out.push(x); };
    (P.components || []).forEach((c) => add(c.label));
    (P.articles || []).forEach((a) => add(a.label));
    (P.measures || []).forEach((m) => { add(m.label); (m.options || []).forEach((o) => add(o.value)); });
    ((S.ext && S.ext.articles) || []).forEach((a) => add(a.label || a.name));
    return out.slice(0, 100);
  }
  // cut: das System unterbricht (App geht in den Hintergrund) – das Erkannte ist dann nur ein Zwischenstand
  function stopListening(cut) { if (S.listen) { Speech.stop(cut); } }
/*WEB-ANFANG*/
  async function finishRecording() {
    const clip = await Recorder.stop();
    if (!clip || !S.draft) return;
    S.draft.audio = S.draft.audio || [];
    S.draft.audio.push(clip);
    if (S.view === "capture" || S.view === "review") render();
  }
/*WEB-ENDE*/
  const mmss = (ms) => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
/*WEB-ANFANG*/
  function audioList(list, delAction) {
    if (!list || !list.length) return "";
    return '<div class="audios">' + list.map((a, i) => '<div class="audio"><span class="small muted num">' + ic("mic").replace("<svg", '<svg width="16" height="16"') + " " + mmss(a.ms) + '</span><audio controls preload="none" src="' + srcOf(a.data) + '"></audio>' +
      (delAction ? '<button class="iconbtn" style="width:44px;height:44px" data-a="' + delAction + '" data-i="' + i + '" aria-label="' + esc(T("Aufnahme löschen")) + '">' + ic("trash") + "</button>" : "") + "</div>").join("") + "</div>";
  }
/*WEB-ENDE*/
  function paintTalk() {
    document.querySelectorAll("[data-talk]").forEach((b) => {
      const live = !!S.listen && S.listen.target === b.dataset.talk;
      b.classList.toggle("live", live);
      const l = b.querySelector(".tl"); if (l) l.textContent = live ? (S.listen.state === "starting" ? T("Mikrofon startet…") : T("Ich höre zu · {t} · Pausen sind kein Problem", { t: mmss(Date.now() - S.listen.t0) })) : b.dataset.idle;
    });
    const p = document.getElementById("partial"); if (p) p.textContent = S.partial;
    // während des Diktats: unten groß „Fertig“ (beendet und prüft); Start und Ende liegen so nie auf derselben Taste
    const nx = document.getElementById("to-review");
    if (nx && S.draft) {
      const live = !!S.listen && S.listen.target === "draft";
      if (live) nx.disabled = false; else updateDock();
      const want = live ? "done" : "next";
      if (nx.dataset.mode !== want) { nx.dataset.mode = want; nx.innerHTML = live ? ic("check") + esc(T("Fertig")) : esc(T("Weiter")) + ic("chev"); }
    }
    clearTimeout(talkTick);
    if (S.listen && S.listen.state !== "starting") talkTick = setTimeout(paintTalk, 1000);
  }
  let talkTick = 0;
  function onSpoken(target, text, ref, cut) {
    if (target === "draft" && (ref || S.draft)) {
      // in den Entwurf schreiben, für den das Diktat gestartet wurde – auch wenn inzwischen ein anderer offen ist
      const d = ref || S.draft;
      d.text = (d.text ? d.text : "") + (d.text ? text : text.replace(/^\s+/, ""));
      // abgebrochenes Diktat: gilt für genau diesen Textstand; wird weiter diktiert oder getippt, ist der Vermerk erledigt (Codex, Lauf 8b)
      if (cut && text.trim()) d.speechCut = d.text;
      if (d === S.draft) { const ta = document.getElementById("say"); if (ta) ta.value = d.text; updateDock(); }
    } else if (target === "field" && S.draft && S.sheet && S.sheet === ref) {
      applyFieldSpeech(text.trim(), cut);
    } else if (target === "check") {
      if (cut) toast(T("Wert nicht eindeutig. Bitte prüfen.")); else if (ref) applyChecklistSpeech(text, ref); // abgebrochen: Werte und Bewertungen bleiben
    } else if (target === "plate" && S.plate && S.plate === ref && cut) {
      S.afterStop = null; toast(T("Wert nicht eindeutig. Bitte prüfen.")); render(); // abgebrochen: Schild bleibt offen und unverändert, kein vorgemerktes Speichern
    } else if (target === "plate" && S.plate && S.plate === ref) {
      S.plate.text = ((S.plate.text || "") + " " + text).trim();
      recognizePlate(); render();
    } else if (target === "issue" && S.newJob && S.newJob === ref) {
      if (cut) { S.afterStop = null; toast(T("Wert nicht eindeutig. Bitte prüfen.")); } // abgebrochen: Text steht sichtbar zur Prüfung, nicht gleich speichern
      S.newJob.issue = ((S.newJob.issue || "") + " " + text).trim();
      const ta = document.getElementById("nj-issue"); if (ta) ta.value = S.newJob.issue;
    }
  }

  /* ---------- Postausgang ---------- */
  // attach = Einsatz, dessen Berichte als PDF mitgehen; docs = welche Berichtsvorlagen
  // Fingerabdruck dessen, was die Unterschrift bestätigt: ändert sich danach etwas, muss neu unterschrieben werden
  function contentKey(j) {
    // alles, was im PDF steht: Inhalt, Zeiten, Namen, Betrieb, Sprache
    // Kopf des Berichts: Anschrift, Telefon, UID, Logo, Beispiel-Kennzeichen. Nur angehängt, wenn etwas davon gesetzt ist – so bleibt der
    // Fingerabdruck bereits unterschriebener Berichte aus älteren Fassungen gleich (Codex, Lauf 7b)
    const st = S.settings, head = [st.companyAddress || "", st.companyPhone || "", st.companyUid || "", (st.logo && st.logo.data) ? [st.logo.data, st.logo.w, st.logo.h] : "", j.demo ? 1 : 0];
    const s = JSON.stringify([j.customer, j.asset, j.issue, j.kind, j.crew, j.checklist, j.signer, j.arrivedAt, j.departedAt, j.leftAt, S.settings.company, S.settings.tech, P.lang,
      j.entries.map((e) => [e.id, e.type, e.text, e.component, e.place, e.fields, e.materials, e.status, (e.photos || []).map((p) => [p.data, p.marked]), (e.audio || []).length])]
      .concat(head.some(Boolean) ? [head] : []));
    let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return s.length + ":" + h.toString(36);
  }
  function queue(to, subject, body, jobId, attach, docs, extra) {
    S.outbox.unshift(Object.assign({ id: uid(), at: new Date().toISOString(), to, subject, body, jobId, attach: attach || null, docs: docs || null, state: "wartet" }, extra || {}));
  }
  // Schild vorlesen: erkannte Angaben in die Felder, außer jemand hat ein Feld selbst geändert
  function recognizePlate() {
    const pl = S.plate; if (!pl) return;
    const added = !pl.base || pl.text.startsWith(pl.base), neu = added ? pl.text.slice((pl.base || "").length) : pl.text;
    readPlate(neu, P).forEach((f) => { if (!pl.manual[f.key] && (added || !(pl.saved || {})[f.key])) { pl.vals[f.key] = f.value; pl.hit[f.key] = true; } });
  }
  function syncPill() {
    const waiting = S.outbox.filter((m) => m.state !== "übergeben").length;
    let cls = "ok", txt = "", label = T("Alles übergeben");
    if (waiting) { cls = S.online ? "attn" : "wait"; txt = (S.online ? "" : "Offline · ") + waiting; label = (S.online ? "" : "Offline · ") + T("{n} im Postausgang", { n: waiting }); }
    else if (!S.online) { cls = "wait"; txt = "Offline"; label = T("Offline · alles am Gerät gespeichert"); }
    return '<button class="sync ' + cls + '" data-a="outbox" title="' + esc(label) + '" aria-label="' + esc(label + T(", Postausgang öffnen")) + '"><span class="dot"></span>' + ics("tray", 20) + (txt ? '<span class="num">' + esc(txt) + "</span>" : "") + "</button>";
  }

  function entryText(e) {
    const lines = [];
    lines.push(typeOf(e.type).label + (e.component ? " · " + e.component.label : "") + (e.place ? " · " + e.place.label : "") + " · " + (e.status === "offen" ? T("OFFEN") : T("erledigt")));
    e.fields.forEach((f) => lines.push("  " + f.label + ": " + f.value + (f.unit ? " " + f.unit : "")));
    e.materials.forEach((m) => lines.push("  " + T("Material") + ": " + fmtQty(m.qty) + " " + m.unit + " " + m.label));
    if (e.text) lines.push("  " + T("Notiz") + ": " + quote(e.text.trim()));
    if (e.photos.length) lines.push("  " + T("Fotos") + ": " + e.photos.length + (e.photos.some((p) => p.marked) ? " (" + T("markiert") + ")" : ""));
/*WEB-ANFANG*/
    if ((e.audio || []).length) lines.push("  " + T("Sprachaufnahme") + ": " + e.audio.length);
/*WEB-ENDE*/
    return lines.join("\n");
  }
  function jobHead(j) {
    return j.customer.name + "\n" + j.customer.address + "\n" + P.labels.asset + ": " + assetLine(j.asset) +
      assetExtras(j.asset).map((f) => "\n" + f.label + ": " + f.value + (f.unit ? " " + f.unit : "")).join("");
  }

  /* ---------- Bildschirm: Heute ---------- */
  function vToday() {
    const all = S.jobs.slice().sort((a, b) => (a.scheduled || "").localeCompare(b.scheduled || ""));
    // Heute: heute geplant, heute erledigt oder gerade vor Ort. Darunter: offen von früher, später geplant, frühere Berichte
    const td = new Date().toDateString(), isTd = (iso) => !!iso && new Date(iso).toDateString() === td;
    const isPast = (iso) => !!iso && new Date(iso) < new Date(new Date().toDateString());
    const jobs = all.filter((j) => isTd(j.scheduled) || isTd(j.closedAt) || (j.arrivedAt && !j.closedAt));
    const earlier = all.filter((j) => !jobs.includes(j) && !j.closedAt && isPast(j.scheduled));
    const later = all.filter((j) => !jobs.includes(j) && !j.closedAt && !isPast(j.scheduled));
    const archive = all.filter((j) => !jobs.includes(j) && j.closedAt).reverse();
    const next = jobs.find((j) => j.arrivedAt && !j.closedAt) || jobs.find((j) => !j.closedAt) || earlier[0] || null;
    const done = jobs.filter((j) => j.closedAt).length;
    const day = (l, withDate) => l.map((j) => row(j, withDate)).join("");
    const more = (title, l, open) => l.length ? '<details class="more"' + (open ? " open" : "") + "><summary>" + esc(title) + " · " + l.length + '</summary><section class="day">' + day(l, true) + "</section></details>" : "";
    // Tagesplan als Zeitleiste: Uhrzeit links, Strich und Symbol in der Gewerk-Farbe aus dem Pack
    function row(j, withDate) {
      const k = kindOf(j.kind), tr = tradeOf(j);
      const st = j.closedAt ? '<span class="pill ok">' + ic("check") + esc(T("fertig")) + "</span>" : j.arrivedAt ? '<span class="pill water">' + esc(T("vor Ort seit {t}", { t: tFmt(j.arrivedAt) })) + "</span>" : "";
      const open = j.entries.filter((e) => e.status === "offen").length;
      return '<span class="h num' + (j === next ? " now" : "") + '">' + (withDate ? esc(dShort(j.closedAt || j.scheduled)) : tFmt(j.scheduled)) + "</span>" +
        '<button class="job' + (j.closedAt ? " done" : "") + (j === next ? " next" : "") + '"' + mkStyle(tr) + ' data-a="open" data-id="' + esc(j.id) + '">' +
        '<span class="who">' + mkIcon(tr) + esc(j.customer.name) + "</span>" +
        '<span class="where">' + esc(j.customer.address) + "</span>" +
        '<span class="what">' + (j.demo ? '<span class="pill demo">' + esc(T("Beispiel")) + "</span>" : "") + kindPill(k) + '<span class="small muted">' + esc(j.asset.label) + "</span>" + st + (open ? '<span class="pill warn">' + esc(T("{n} offen", { n: open })) + "</span>" : "") + "</span>" +
        "</button>";
    }
    const list = day(jobs);
    return {
      top: '<div class="title"><h1>' + esc(dFmt(new Date().toISOString())) + '</h1><div class="sub">' + jobs.length + " " + esc(jobs.length === 1 ? P.labels.job : P.labels.jobs) + (done ? " · " + T("{n} fertig", { n: done }) : "") + (S.online ? "" : " · " + T("Offline, alles gespeichert")) + "</div></div>",
      main: demoCard() + (next ? quickCard(next) : "") +
        (list ? '<section class="day" aria-label="' + esc(T("Tagesplan")) + '">' + list + "</section>" : '<div class="empty-state">' + esc(T("Keine Einsätze für heute.")) + "</div>" +
          (!all.length ? '<button class="btn block primary" data-a="newjob">' + ic("plus") + esc(T("Ersten {job} anlegen", { job: P.labels.job, jobl: P.labels.job.toLowerCase() })) + '</button><button class="btn block ghost" data-a="demosload">' + esc(T("Erst ausprobieren: 3 Beispiel-Einsätze laden")) + "</button>" : "")) +
        more(T("Noch offen von früher"), earlier, true) + more(T("Später geplant"), later, false) + more(T("Frühere Berichte"), archive, false) +
        openList() +
        (all.length ? '<button class="btn block ghost" data-a="newjob">' + ic("plus") + esc(T("{job} anlegen", { job: P.labels.job, jobl: P.labels.job.toLowerCase() })) + "</button>" : "") +
        licLine(),
      // ein Tipp startet gleich, was gewählt ist: Sprechen oder Foto (Johannes 01.12.)
      dock: next ? '<button class="btn primary xl" data-a="capture" data-start="talk" data-id="' + esc(next.id) + '">' + ic("mic") + '<span class="dl">' + esc(T("Sprechen")) + " · " + esc(next.customer.name) + "</span></button>" +
        '<button class="btn water xl sq" data-a="capture" data-start="photo" data-id="' + esc(next.id) + '" aria-label="' + esc(T("Foto aufnehmen") + " · " + next.customer.name) + '">' + ic("camera") + "</button>" : "",
      tabs: "today",
    };
  }

  // Vergleichsform eines Beispiels: ohne Termin (wird täglich verschoben) und ohne bloß geöffnete, leere Checkliste
  function demoPlain(x) {
    const c = x.checklist && Object.keys(x.checklist.items || {}).length ? x.checklist : null;
    return JSON.stringify(Object.assign({}, x, { scheduled: null, entries: (x.entries || []).length, checklist: c }));
  }
  // ein Beispiel gilt als benutzt, sobald darin etwas erfasst, gestempelt, geprüft, unterschrieben oder abgeschlossen wurde
  const demoUsed = (j) => {
    const plain = demoPlain;
    const orig = Object.values(window.DEMOS || {}).concat(Object.values(window.DEMOS_OLD || {})).flatMap((f) => f()).filter((o) => o.id === j.id);
    const changed = !orig.some((o) => plain(j) === plain(Object.assign({ entries: [] }, o)));
    const w = S.workRef, inWork = (w && w.jobId === j.id) || (S.draft && (S.draft.jobId || S.jobId) === j.id);
    return changed || inWork || S.outbox.some((m) => m.jobId === j.id);
  };
  // Beispiele löschen; keep: benutzte Beispiele bleiben als eigene Einsätze (ohne Beispiel-Kennzeichen)
  async function delDemos(keep) {
    const old = { jobs: S.jobs, outbox: S.outbox, settings: S.settings };
    const demos = S.jobs.filter((j) => j.demo), kept = keep ? demos.filter(demoUsed) : [];
    if (kept.length && Lic.wait()) return;
    // behaltene Beispiele werden eigene Einsätze und zählen: reichen die freien Einsätze nicht, bleibt alles, wie es ist
    if (kept.length && Lic.s.active && !Lic.s.full && kept.length > Lic.left()) {
      toast(T("{n} bearbeitete Beispiele zu behalten braucht {n} freie Einsätze, frei sind noch {m}. Mit der Vollversion (unter Mehr) geht es; sonst „Alle löschen“.", { n: kept.length, m: Lic.left() })); return;
    }
    const lic = kept.length ? Lic.next(kept.length) : null;
    const ids = new Set(demos.filter((j) => !kept.includes(j)).map((j) => j.id));
    S.confirmDemos = false;
    S.jobs = S.jobs.filter((j) => !ids.has(j.id)).map((j) => kept.includes(j) ? Object.assign({}, j, { demo: false }) : j);
    S.outbox = S.outbox.filter((m) => !ids.has(m.jobId));
    S.settings = Object.assign({}, S.settings, { demosOff: true });
    const dropWork = !!(S.workRef && ids.has(S.workRef.jobId)); // gesicherter Entwurf eines gelöschten Beispiels: in derselben Transaktion weg
    if (!(await save(false, Object.assign({}, lic ? { lizenz: lic } : null, dropWork ? { work: null } : null)))) { Object.assign(S, old); render(); toast(T("Löschen hat nicht geklappt, es ist noch alles da. Ist der Speicher des Handys voll?")); return; }
    if (dropWork) S.workRef = null;
    if (lic) Lic.took(lic); // behaltene Beispiele sind ab jetzt eigene Einsätze
    if (S.draft && ids.has(S.draft.jobId || S.jobId)) S.draft = null;
    if (ids.has(S.jobId)) S.jobId = null;
    go("today"); toast(kept.length ? T("Beispiele gelöscht, {n} bearbeitete als eigene Einsätze behalten.", { n: kept.length }) : T("Beispiele gelöscht. Jetzt den ersten eigenen Einsatz anlegen."));
  }
  // Hinweis, solange Beispiel-Einsätze da sind: klar als Beispiele erkennbar und mit zwei Tipps weg
  function demoCard() {
    const n = S.jobs.filter((j) => j.demo).length; if (!n) return "";
    return '<section class="card democard" aria-label="' + esc(T("Beispiele")) + '"><p style="margin:0"><b>' + esc(T("{n} Beispiel-Einsätze zum Ausprobieren.", { n })) + "</b> " +
      esc(T("Vor dem ersten echten Kunden die Beispiele löschen. Eigene Einsätze bleiben.")) + "</p>" +
      (S.confirmDemos
        ? (() => { const used = S.jobs.filter((j) => j.demo && demoUsed(j)).length;
            return (used ? '<p class="small" style="margin:0">' + esc(T("In {n} Beispielen wurde schon etwas erfasst. Das wird mitgelöscht, auch Berichte und Nachrichten dazu im Postausgang. Wer darin schon echte Arbeit hat: „Bearbeitete behalten“.", { n: used })) + "</p>" : "") +
              '<div class="row"><button class="btn" data-a="demos0">' + esc(T("Abbrechen")) + "</button>" +
              (used ? '<button class="btn" data-a="demoskeep">' + esc(T("Bearbeitete behalten")) + "</button>" : "") +
              '<button class="btn primary" data-a="demos2">' + ic("trash") + esc(used ? T("Alle löschen") : T("Ja, Beispiele löschen")) + "</button></div>"; })()
        : '<button class="btn block" data-a="demos1">' + ic("trash") + esc(T("Beispiele löschen")) + "</button>") + "</section>";
  }

  // Schnellkacheln für den aktuellen Einsatz: ein Tipp, und die Art ist schon gewählt
  function quickCard(j) {
    const types = (P.quickTypes || []).map((id) => P.entryTypes.find((t) => t.id === id)).filter(Boolean);
    if (!types.length) return "";
    const tr = tradeOf(j);
    return '<section class="quickcard"' + mkStyle(tr) + ' aria-label="' + esc(T("Schnell erfassen")) + '"><div class="section-head"><h3>' + esc(T("Schnell erfassen")) + "</h3>" +
      '<button class="linkbtn" data-a="open" data-id="' + esc(j.id) + '">' + mkIcon(tr) + "<span>" + esc(j.customer.name) + "</span>" + (j.demo ? '<span class="pill demo">' + esc(T("Beispiel")) + "</span>" : "") + ic("chev") + "</button></div>" +
      '<div class="quick">' + types.map((t) => '<button class="qt' + toneCls(t) + '" data-a="capture" data-id="' + esc(j.id) + '" data-type="' + esc(t.id) + '">' + ic(t.icon) + "<b>" + esc(t.label) + "</b></button>").join("") + "</div></section>";
  }

  function openList() {
    const items = [];
    S.jobs.forEach((j) => j.entries.forEach((e, i) => { if (e.status === "offen") items.push({ j, e, i }); }));
    if (!items.length) return "";
    items.sort((a, b) => a.e.at.localeCompare(b.e.at));
    return '<section class="section"><div class="section-head"><h3>' + esc(T("Offen bei mir")) + " · " + items.length + '</h3></div><div class="openlist">' +
      items.map(({ j, e }) => {
        const fu = e.fields.find((f) => f.key === "folge");
        const tr = tradeOf(j);
        const what = e.materials.length ? e.materials.map((m) => fmtQty(m.qty) + " " + m.unit + " " + m.label).join(", ") : (e.text || typeOf(e.type).label);
        const t = typeOf(e.type);
        return '<button class="openitem' + toneCls(t) + '" data-a="open" data-id="' + esc(j.id) + '"' + mkStyle(tr) + '><span class="who">' + mkIcon(tr) + esc(j.customer.name) + '</span><span class="what">' + typeName(t) + (e.component ? " · " + esc(e.component.label) : "") + (e.place ? " · " + esc(e.place.label) : "") + " · " + esc(what.length > 70 ? what.slice(0, 68) + "…" : what) + "</span>" +
          '<span class="meta">' + (fu ? '<span class="pill water">' + ics("calendar", 14) + esc(fu.value) + "</span>" : "") +
          e.route.map((r) => '<span class="pill">' + esc(recip(r).label) + "</span>").join("") + '<span class="small muted num">' + esc(T("seit {t}", { t: dShortOrTime(e.at) })) + "</span></span></button>";
      }).join("") + "</div></section>";
  }
  function dShortOrTime(iso) { return new Date(iso).toDateString() === new Date().toDateString() ? tFmt(iso) : dShort(iso); }
  // Eintrag als Karte. Zur Seite wischen ändert den Status (Abkürzung, die Knöpfe bleiben)
  function entryCard(j, e, ri, opts) {
    opts = opts || {};
    const t = typeOf(e.type), log = e.log || [];
    const where = [e.component && e.component.label, e.place && e.place.label].filter(Boolean).join(" · ");
    const open = e.status === "offen";
    const card = '<article class="entry' + toneCls(t) + '"><div class="head"><b>' + typeName(t) + (where ? " · " + esc(where) : "") + '</b><span class="small muted num">' + tFmt(e.at) + (e.by ? " · " + esc(e.by) : "") + "</span></div>" +
      (e.photos.length ? '<div class="thumbs">' + e.photos.map((p, pi) => '<button class="thumbbtn" data-a="viewphoto" data-j="' + esc(j.id) + '" data-e="' + ri + '" data-p="' + pi + '" aria-label="' + esc(T("Foto ansehen")) + '"><img alt="' + esc(T("Foto")) + '" src="' + srcOf(p.data) + '">' + (p.marked ? '<span class="badge">' + esc(T("markiert")) + "</span>" : "") + "</button>").join("") + "</div>" : "") +
      '<div class="chips-ro">' + e.fields.map((f) => '<span class="chip-ro">' + esc(f.label) + " <b>" + esc(f.value) + (f.unit ? " " + esc(f.unit) : "") + "</b></span>").join("") +
      e.materials.map((m) => '<span class="chip-ro">' + ics("box", 14) + " <b>" + esc(fmtQty(m.qty)) + " " + esc(m.unit) + "</b> " + esc(m.label) + "</span>").join("") + "</div>" +
      (e.text ? '<div class="text">' + esc(quote(e.text.trim())) + "</div>" : "") +
/*WEB-ANFANG*/
      audioList(e.audio) +
/*WEB-ENDE*/
      '<div class="head"><span class="pills">' + (open ? '<span class="pill warn">' + ic("clock") + esc(T("offen")) + "</span>" : '<span class="pill ok">' + ic("check") + esc(T("erledigt")) + "</span>") +
      e.route.map((r) => '<span class="pill water">' + ic("send") + esc(recip(r).label) + "</span>").join("") + "</span>" +
      '<span class="acts">' + (open ? "" : '<button class="btn ghost sm" data-a="reopen" data-j="' + esc(j.id) + '" data-i="' + ri + '">' + ic("undo") + esc(T("Wieder öffnen")) + "</button>") +
      (opts.locked ? "" : '<button class="btn ghost sm" data-a="delentry" data-i="' + ri + '" aria-label="' + esc(T("Eintrag löschen")) + '">' + ic("trash") + "</button>") + "</span></div>" +
      (log.length > 1 ? '<div class="small muted">' + esc(T("Verlauf")) + ": " + log.map((l) => esc(T(l.s)) + " " + esc(dShortOrTime(l.at)) + (l.by ? " (" + esc(l.by) + ")" : "")).join(" → ") + "</div>" : "") +
      (open ? '<button class="btn" data-a="resolve" data-j="' + esc(j.id) + '" data-i="' + ri + '">' + ic("check") + esc(T("Als erledigt melden")) + "</button>" : "") +
      "</article>";
    const lbl = open ? ic("check") + esc(T("erledigt")) : ic("undo") + esc(T("wieder offen"));
    return '<div class="swipe" data-j="' + esc(j.id) + '" data-i="' + ri + '"><div class="swipe-bg ' + (open ? "to-ok" : "to-open") + '" aria-hidden="true"><span>' + lbl + "</span><span>" + lbl + "</span></div>" + card + "</div>";
  }
  // Einträge eines Einsatzes: Filter (Alle, Offen, je Art) und Ansicht nach Zeit oder nach Raum/Bauteil
  function entriesSection(j) {
    const n = j.entries.length;
    const counts = {}; j.entries.forEach((e) => { counts[e.type] = (counts[e.type] || 0) + 1; });
    const openN = j.entries.filter((e) => e.status === "offen").length;
    const flt = S.entryFilter || "all", grp = S.entryGroup || "time";
    const all = j.entries.map((e, i) => ({ e, i }));
    const shown = all.filter(({ e }) => flt === "all" || (flt === "offen" ? e.status === "offen" : e.type === flt));
    const card = (x) => entryCard(j, x.e, x.i, { locked: !!j.closedAt });
    let list = "";
    if (grp === "place") {
      const groups = [];
      shown.forEach((x) => {
        const key = [x.e.place && x.e.place.label, x.e.component && x.e.component.label].filter(Boolean).join(" · ") || T("Ohne Zuordnung");
        let g = groups.find((y) => y.key === key); if (!g) groups.push((g = { key, items: [] }));
        g.items.push(x);
      });
      list = groups.map((g) => '<div class="grp"><h3>' + esc(g.key) + '</h3><span class="small muted num">' + g.items.length + "</span></div>" + g.items.slice().reverse().map(card).join("")).join("");
    } else list = shown.slice().reverse().map(card).join("");
    const chipsF = [["all", T("Alle"), n], ["offen", T("Offen"), openN]].concat(P.entryTypes.filter((t) => counts[t.id]).map((t) => [t.id, t.label, counts[t.id]]));
    const tools = n > 1
      ? '<div class="seg mini" role="group" aria-label="' + esc(T("Ansicht")) + '">' + [["time", T("Nach Zeit")], ["place", T("Nach {place}/Bauteil", { place: P.labels.place })]].map(([id, l]) => '<button class="toggle" data-a="egroup" data-g="' + id + '" aria-pressed="' + (grp === id) + '">' + esc(l) + "</button>").join("") + "</div>" +
        '<div class="filters" role="group" aria-label="' + esc(T("Filter")) + '">' + chipsF.filter((c, idx) => idx === 0 || c[2] || c[0] === flt).map(([id, l, c]) => '<button class="toggle sm" data-a="eflt" data-f="' + esc(id) + '" aria-pressed="' + (flt === id) + '">' + esc(l) + ' <span class="num">' + c + "</span></button>").join("") + "</div>"
      : "";
    return '<section class="section"><div class="section-head"><h3>' + esc(T("Einträge")) + " · " + n + "</h3></div>" + tools +
      '<div class="timeline">' + (n
        ? (list || '<div class="empty-state">' + esc(T("Nichts in diesem Filter.")) + ' <button class="btn ghost sm" data-a="eflt" data-f="all">' + esc(T("Alle zeigen")) + "</button></div>") + '<p class="small muted swipehint">' + esc(T("Tipp: Eintrag zur Seite wischen ändert den Status.")) + "</p>"
        : '<div class="empty-state">' + esc(T("Noch nichts erfasst. Foto machen, draufreden, fertig.")) + "</div>") + "</div></section>";
  }
  function historyCard(j) {
    const past = (j.asset.history || []).map((h) => ({ date: h.date, kind: h.kind, text: h.text }));
    S.jobs.forEach((o) => {
      if (o.id === j.id || !o.closedAt || o.customer.name !== j.customer.name || o.asset.label !== j.asset.label) return;
      past.push({ date: o.closedAt, kind: o.kind, text: o.entries.map((e) => (e.component ? e.component.label + ": " : "") + (e.text || typeOf(e.type).label)).join(" · ").slice(0, 220) });
    });
    if (!past.length) return "";
    past.sort((a, b) => b.date.localeCompare(a.date));
    return '<details class="card history"' + (past.length <= 2 ? " open" : "") + '><summary><h3>' + esc(P.labels.history) + " · " + past.length + "</h3></summary>" +
      past.map((h) => '<div class="hist"><span class="small num muted">' + esc(dShort(h.date)) + "</span>" + kindPill(kindOf(h.kind)) + "<div>" + esc(h.text) + "</div></div>").join("") + "</details>";
  }

  /* ---------- Bildschirm: Einsatz ---------- */
  function vJob() {
    const j = job(); if (!j) return vToday();
    const k = kindOf(j.kind);
    const cl = Checklists.forJob(j, P);
    const clDone = j.checklist && cl && j.checklist.id === cl.id ? Object.values(j.checklist.items).filter((x) => x.s).length : 0;
    const maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(j.customer.address);
    const tr = tradeOf(j);
    return {
      top: '<button class="iconbtn" data-a="home" aria-label="' + esc(T("Zurück")) + '">' + ic("back") + '</button><div class="title"><h1>' + esc(j.customer.name) + '</h1><div class="sub">' + (j.demo ? esc(T("Beispiel")) + " · " : "") + esc(k.label) + " · " + tFmt(j.scheduled) + "</div></div>" + syncPill(),
      main:
        (j.closedAt ? docsCard(j) : "") +
        '<section class="card"><div class="pills">' + kindPill(k) + (j.closedAt ? '<span class="pill ok">' + ic("check") + esc(T("fertig")) + "</span>" : "") + '</div><dl class="kv"><dt>' + esc(T("Adresse")) + "</dt><dd>" + esc(j.customer.address) + "</dd><dt>" + esc(T("Telefon")) + "</dt><dd class=\"num\">" + esc(j.customer.phone || "–") + "</dd>" + (j.customer.email ? "<dt>" + esc(T("E-Mail")) + "</dt><dd>" + esc(j.customer.email) + "</dd>" : "") + "<dt>" + esc(T("Anliegen")) + "</dt><dd>" + esc(j.issue || "–") + "</dd></dl>" +
        '<div class="links"><a href="' + esc(maps) + '" target="_blank" rel="noopener">' + ic("pin") + esc(T("Route")) + "</a>" + (j.customer.phone ? '<a href="tel:' + esc(j.customer.phone.replace(/\s/g, "")) + '">' + ic("phone") + esc(T("Anrufen")) + "</a>" : "") + "</div></section>" +
        '<section class="card"><div class="section-head"><h3>' + esc(P.labels.asset) + "</h3>" + (tr ? '<span class="trade"' + mkStyle(tr) + ">" + ic(tr.icon) + esc(tr.label) + "</span>" : "") + "</div>" +
        assetKv(j.asset) +
        (j.asset.photo ? '<div class="thumbs"><img alt="' + esc(P.labels.assetPhoto) + '" src="' + srcOf(j.asset.photo.data) + '"></div>' : "") +
        (j.closedAt ? "" : '<div class="row">' + (P.plate ? '<button class="btn" data-a="plate">' + ic("mic") + esc(T("{x} vorlesen", { x: P.labels.assetPhoto, xl: P.labels.assetPhoto.toLowerCase() })) + "</button>" : "") +
          '<button class="btn" data-a="assetphoto">' + ic("camera") + esc(j.asset.photo ? T("Neues Foto") : P.labels.assetPhotoHint) + "</button></div>") + "</section>" +
        historyCard(j) +
        '<section class="clock">' +
        '<button class="btn ' + (j.departedAt ? "set" : "") + '" data-a="depart"' + (j.closedAt || j.arrivedAt ? " disabled" : "") + "><span>" + esc(T("Losgefahren")) + '</span><b class="num">' + (j.departedAt ? tFmt(j.departedAt) : esc(T("jetzt"))) + "</b></button>" +
        '<button class="btn ' + (j.arrivedAt ? "set" : "") + '" data-a="arrive"' + (j.closedAt ? " disabled" : "") + "><span>" + esc(T("Angekommen")) + '</span><b class="num">' + (j.arrivedAt ? tFmt(j.arrivedAt) : esc(T("jetzt"))) + "</b></button>" +
        '<button class="btn ' + (j.leftAt ? "set" : "") + '" data-a="leave"' + (j.closedAt || !j.arrivedAt ? " disabled" : "") + "><span>" + esc(T("Arbeit fertig")) + '</span><b class="num">' + (j.leftAt ? tFmt(j.leftAt) : esc(T("jetzt"))) + "</b></button></section>" +
        (j.closedAt ? "" :
          '<section class="section"><h3>' + esc(T("Neuer Eintrag")) + '</h3><div class="tiles">' +
          P.entryTypes.map((t) => '<button class="tile' + toneCls(t) + '" data-a="capture" data-id="' + esc(j.id) + '" data-type="' + esc(t.id) + '">' + ic(t.icon) + "<b>" + esc(t.label) + "</b><span>" + esc(t.sub) + "</span></button>").join("") +
          (cl ? '<button class="tile" data-a="checklist">' + ic("list") + "<b>" + esc(cl.label) + "</b><span>" + esc(T("{n} von {m} erledigt", { n: clDone, m: cl.items.length })) + "</span></button>" : "") +
          "</div></section>") +
        entriesSection(j),
      dock: j.closedAt
        ? '<button class="btn water xl" data-a="pdf">' + ic("file") + esc(T("Bericht als PDF")) + "</button>"
        : '<button class="btn primary xl" data-a="capture" data-start="talk" data-id="' + esc(j.id) + '">' + ic("mic") + esc(T("Sprechen")) + "</button>" +
          '<button class="btn water xl sq" data-a="capture" data-start="photo" data-id="' + esc(j.id) + '" aria-label="' + esc(T("Foto aufnehmen")) + '">' + ic("camera") + "</button>" +
          '<button class="btn water xl" style="flex:.7" data-a="finish">' + ic("pen") + esc(T("Abschluss")) + "</button>",
    };
  }
  // Gerät als Liste: Bezeichnung, dann die Angaben vom Schild (solange nichts vorgelesen wurde: Typ und Baujahr)
  function assetKv(a) {
    const rows = [[T("Bezeichnung"), a.label]];
    if (a.plate && a.plate.fields.length) a.plate.fields.forEach((f) => rows.push([f.label, f.value + (f.unit ? " " + f.unit : "")]));
    else rows.push([plateLabel("maker") + " / " + plateLabel("type"), a.maker || "–"], [plateLabel("year"), a.year || "–"]);
    return '<dl class="kv">' + rows.map(([k, v]) => "<dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd>").join("") + "</dl>" +
      (a.plate ? '<p class="small muted" style="margin:0">' + esc(a.plate.by ? T("Vorgelesen {d} von {who}", { d: dShort(a.plate.at) + " " + tFmt(a.plate.at), who: a.plate.by }) : T("Vorgelesen {d}", { d: dShort(a.plate.at) + " " + tFmt(a.plate.at) })) + "</p>" : "");
  }
  // Sprechtaste: rundes Mikrofon, die ganze Fläche drumherum reagiert (Handschuhe)
  function talkBtn(target, idle, compact) {
    return '<button class="talk' + (compact ? " compact" : "") + '" data-talk="' + target + '" data-idle="' + esc(idle) + '"><span class="ring">' + ic("mic") + '</span><span class="tl">' + esc(idle) + "</span></button>";
  }

  /* ---------- Bildschirm: Erfassen ---------- */
  function vCapture() {
    const d = S.draft, j = job(); const t = typeOf(d.type);
    const talkIdle = Speech.available() ? T("Halten und sprechen · oder einmal tippen") : T("Tippen, dann das Mikrofon der Tastatur nutzen");
    return {
      top: '<button class="iconbtn" data-a="backjob" aria-label="' + esc(T("Abbrechen")) + '">' + ic("x") + '</button><div class="title"><h1>' + esc(T("Erfassen")) + '</h1><div class="sub">' + esc(j.customer.name) + " · " + esc(t.label) + "</div></div>" + syncPill(),
      main:
        '<section class="typebar" aria-label="' + esc(T("Art des Eintrags")) + '">' + P.entryTypes.map((x) => '<button class="toggle' + toneCls(x) + '" data-a="settype" data-type="' + esc(x.id) + '" aria-pressed="' + (x.id === d.type) + '">' + ic(x.icon) + esc(x.label) + "</button>").join("") + "</section>" +
        talkBtn("draft", talkIdle) +
        '<div class="partial" id="partial" aria-live="polite"></div>' +
/*WEB-ANFANG*/
        audioList(d.audio, "delaudio") +
/*WEB-ENDE*/
        '<label class="lbl" for="say">' + esc(T("Erkannt · kann korrigiert werden")) + "</label>" +
        '<textarea class="say" id="say" data-bind="draft.text" placeholder="' + esc(t.example ? T("z. B. {ex}", { ex: quote(t.example) }) : P.examples.capture) + '">' + esc(d.text) + "</textarea>" +
        '<section class="section"><div class="section-head"><h3>' + esc(T("Fotos")) + " · " + d.photos.length + '</h3><button class="btn ghost" data-a="gallery">' + ic("file") + esc(T("Aus der Galerie")) + "</button></div>" +
        (t.photoHint ? '<div class="hint">' + ic("info") + "<span>" + esc(t.photoHint) + "</span></div>" : "") +
        (d.photos.length ? '<div class="photos">' + d.photos.map((p, i) => '<div class="ph"><button class="phbtn" data-a="markup" data-i="' + i + '" aria-label="' + esc(T("Foto {n} markieren", { n: i + 1 })) + '"><img alt="" src="' + srcOf(p.data) + '">' + (p.marked ? '<span class="badge">' + esc(T("markiert")) + "</span>" : "") + '</button><button class="del" data-a="delphoto" data-i="' + i + '" aria-label="' + esc(T("Foto entfernen")) + '">' + ic("x") + "</button></div>").join("") + "</div>" +
          '<p class="small muted" style="margin:0">' + esc(T("Foto antippen, um etwas einzukreisen oder einen Pfeil zu setzen.")) + "</p>" : "") + "</section>",
      dock: '<button class="btn water xl" style="flex:.75" data-a="photo">' + ic("camera") + esc(T("Foto")) + "</button>" +
        '<button class="btn primary xl" id="to-review" data-a="review"' + (d.text.trim() || d.photos.length/*WEB-ANFANG*/ || (d.audio || []).length/*WEB-ENDE*/ ? "" : " disabled") + ">" + esc(T("Weiter")) + ic("chev") + "</button>",
    };
  }

  /* ---------- Bildschirm: Prüfen & Zuordnen ---------- */
  // Pflichtangaben je Eintragsart (aus dem Pack): ohne sie wird nicht gespeichert
  // Felder in der Reihenfolge, die die Eintragsart vorgibt (z. B. Zeit vor Personen); der Rest bleibt, wie er kam
  function fieldOrder(t, list) {
    const o = t.fields || [], rank = (k) => (o.indexOf(k) < 0 ? o.length : o.indexOf(k));
    return list.slice().sort((a, b) => rank(a.k || a.key) - rank(b.k || b.key));
  }
  // Gesagtes lesen, passend zur Art des Eintrags
  // Erneutes Einlesen nach der Prüfung (Text geändert, Art geändert) – eine Regel, nichts wird still zusammengeführt:
  // Hat der Nutzer in der Prüfung nichts geändert (Stand gleich dem Gelesenen, revRead), wird alles neu gelesen.
  // Hat er etwas geändert und ändert danach den Text, entscheidet er selbst: neu lesen (Korrekturen verworfen)
  // oder die Prüfung behalten (die Textänderung trägt er in der Prüfung nach). Nur die Art geändert: Geprüftes bleibt,
  // fehlende Felder der neuen Art erscheinen leer zum Eintragen. Ohne revRead (ältere Version) gilt die Prüfung als geändert.
  const revSig = (r) => JSON.stringify(r);
  const revEdited = (d) => !!d.rev && (d.revKept || d.revRead !== revSig(d.rev)); // revKept: „Prüfung behalten“ gewählt, gilt danach immer als geprüft
  function freshRev(d) {
    const ex = readDraft(d);
    d.rev = { component: ex.component, place: ex.place, fields: ex.fields, materials: ex.materials, status: ex.status, route: ex.route };
    d.revRead = revSig(d.rev); d.revKept = false;
  }
  // true: Nutzer muss entscheiden (Text nach Korrekturen geändert)
  function rereadDraft(d, oldText, oldType) {
    if (!d.rev || !revEdited(d)) { freshRev(d); return false; }
    return oldText !== d.text; // nur die Art geändert: Geprüftes bleibt, fehlende Felder der neuen Art erscheinen leer zum Eintragen
  }
  function readDraft(d) {
    const j = job(), t = typeOf(d.type);
    const ex = extract(d.text, P, { learned: S.learned, defaultComponent: j.asset.component, materialMode: !!t.materialMode, defaultRoute: t.route, defaultStatus: t.defaultStatus || "erledigt", extraFields: t.fields || [], type: d.type });
    // true: Entwurf aus einer früheren Fassung, dort galt der Vermerk für den ganzen Entwurf
    const cutNow = d.speechCut === true || (typeof d.speechCut === "string" && d.speechCut === d.text);
    if (cutNow) for (const item of [ex.component, ex.place, ...ex.fields, ...ex.materials]) if (item) item.sure = false;
    // Hinweis je Textstand nur einmal; der genauere Hinweis zum Material geht vor
    if ((cutNow || ex.materialUnclear) && d.toldFor !== d.text) {
      d.toldFor = d.text;
      toast(ex.materialUnclear ? T("Artikelgröße unklar. Bitte Material prüfen.") : T("Diktat unterbrochen. Bitte alle Angaben prüfen."));
    }
    // Personen nicht gesagt: so viele, wie beim Einsatz eingetragen sind
    if ((t.fields || []).includes("personen") && !ex.fields.some((f) => f.key === "personen")) ex.fields.push(Object.assign({}, FIELD_DEFS.personen, { value: String(Times.crew(j, P.crewRoles).length), sure: true, raw: "" }));
    return ex;
  }
  function missingReq(d) {
    const t = typeOf(d.type), r = d.rev;
    return (t.required || []).filter((k) => {
      if (k === "material") return !r.materials.length;
      const f = r.fields.find((x) => x.key === k);
      return !f || !String(f.value).trim();
    });
  }
  function vReview() {
    const d = S.draft, r = d.rev, j = job(), t = typeOf(d.type);
    // grün = passt, gelb = bitte nachsehen; antippen ändert das Feld
    const chip = (a, attrs, lab, val, sure, empty, optional) =>
      '<button class="chip' + (sure ? "" : " unsure") + (empty ? " empty" : "") + (optional ? " opt" : "") + '" data-a="' + a + '" ' + attrs + '><span class="tx"><span class="lab">' + esc(lab) + '</span><span class="val">' + val + "</span></span>" +
      '<span class="ck" aria-label="' + esc(T(empty ? "fehlt" : sure ? "passt" : "bitte prüfen")) + '">' + ic(empty ? "plus" : sure ? "check" : "q") + "</span></button>";
    const miss = missingReq(d);
    const chips = [];
    chips.push(chip("sheet", 'data-kind="type"', T("Art"), typeName(t), true));
    chips.push(chip("sheet", 'data-kind="component"', T("Bauteil"), r.component ? esc(r.component.label) : esc(T("antippen zum Wählen")), !r.component || r.component.sure, !r.component));
    if (r.place) chips.push(chip("sheet", 'data-kind="place"', P.labels.place, esc(r.place.label), r.place.sure));
    const fchips = r.fields.map((f, i) => {
      const empty = !String(f.value).trim();
      return { k: f.key, html: chip("sheet", 'data-kind="field" data-i="' + i + '"', f.label, empty ? esc(T("antippen und eintragen")) : esc(f.value) + (f.unit ? " <small>" + esc(f.unit) + "</small>" : ""), f.sure && !empty, empty) };
    });
    // Felder der Eintragsart ohne Wert (z. B. Zeit nicht gesagt): leerer Chip. Pflichtfelder sperren das Speichern
    Array.from(new Set((t.fields || []).concat(miss))).filter((k) => k !== "material" && !r.fields.some((f) => f.key === k)).forEach((k) => {
      // Pflichtfeld gelb, optionales Feld ruhig
      const opt = !miss.includes(k);
      fchips.push({ k, html: chip("addfield", 'data-k="' + esc(k) + '"', fieldDef(k).label, esc(T("antippen und eintragen")), opt, true, opt) });
    });
    fieldOrder(t, fchips).forEach((x) => chips.push(x.html));
    r.materials.forEach((m, i) => chips.push(chip("sheet", 'data-kind="material" data-i="' + i + '"', T("Material"), '<span class="num">' + esc(fmtQty(m.qty)) + "</span> <small>" + esc(m.unit) + "</small> " + esc(m.label), m.sure)));
    if (miss.includes("material")) chips.push(chip("sheet", 'data-kind="addmaterial"', T("Material"), esc(T("Artikel wählen")), false, true));
    const unsure = (r.component && !r.component.sure ? 1 : 0) + (r.place && !r.place.sure ? 1 : 0) + r.fields.filter((f) => !f.sure).length + r.materials.filter((m) => !m.sure).length;
    return {
      top: '<button class="iconbtn" data-a="backcapture" aria-label="' + esc(T("Zurück zum Erfassen")) + '">' + ic("back") + '</button><div class="title"><h1>' + esc(T("Prüfen")) + '</h1><div class="sub">' + esc(j.customer.name) + "</div></div>" + syncPill(),
      main:
        (miss.length ? '<div class="banner">' + esc(miss.length === 1 ? T("Eine Angabe fehlt noch. Antippen und eintragen, dann speichern.") : T("{n} Angaben fehlen noch. Antippen und eintragen, dann speichern.", { n: miss.length })) + "</div>"
          : unsure ? '<div class="banner">' + esc(unsure === 1 ? T("1 Feld ist gelb markiert. Kurz prüfen, antippen zum Ändern.") : T("{n} Felder sind gelb markiert. Kurz prüfen, antippen zum Ändern.", { n: unsure })) + "</div>" : "") +
        (d.photos.length ? '<div class="thumbs">' + d.photos.map((p) => '<img alt="' + esc(T("Foto")) + '" src="' + srcOf(p.data) + '">').join("") + "</div>" : "") +
        '<section class="chips">' + chips.join("") + "</section>" +
        '<div class="row"><button class="btn" data-a="sheet" data-kind="addfield">' + ic("gauge") + esc(T("Messwert")) + '</button><button class="btn" data-a="sheet" data-kind="addmaterial">' + ic("box") + esc(T("Material")) + "</button>" +
        (!r.place && (P.places || []).length ? '<button class="btn" data-a="sheet" data-kind="place">' + ic("door") + esc(P.labels.place) + "</button>" : "") + "</div>" +
        '<section class="section"><h3>' + esc(T("Status")) + '</h3><div class="toggles">' +
        ["erledigt", "offen"].map((s) => '<button class="toggle st-' + s + '" data-a="setstatus" data-s="' + s + '" aria-pressed="' + (r.status === s) + '">' + (s === "erledigt" ? ic("check") + esc(T("Erledigt")) : ic("clock") + esc(T("Offen"))) + "</button>").join("") + "</div></section>" +
        '<section class="section"><h3>' + esc(T("Weiterleiten an")) + '</h3><div class="toggles">' +
        P.recipients.map((x) => '<button class="toggle" data-a="route" data-r="' + esc(x.id) + '" aria-pressed="' + r.route.includes(x.id) + '">' + ic("send") + esc(x.label) + "</button>").join("") + "</div></section>" +
        (d.text/*WEB-ANFANG*/ || (d.audio || []).length/*WEB-ENDE*/ ? '<section class="card"><h3>' + esc(T("Original-Sprachnotiz")) + "</h3>" + (d.text ? '<div class="text muted" style="font-style:italic">' + esc(quote(d.text.trim())) + "</div>" : "")/*WEB-ANFANG*/ + audioList(d.audio)/*WEB-ENDE*/ + "</section>" : ""),
      dock: '<button class="btn xl" style="flex:.6" data-a="backcapture">' + ic("pen") + esc(T("Ändern")) + "</button>" +
        '<button class="btn primary xl" data-a="saveentry">' + ic(r.route.length ? "send" : "check") + esc(r.route.length ? T("Passt · senden") : T("Passt")) + "</button>",
    };
  }

  function vSheet() {
    const sh = S.sheet; if (!sh) return "";
    const d = S.draft, r = d && d.rev;
    let title = "", body = "";
    const opt = (a, attrs, label, cur) => '<button class="opt' + (cur ? " cur" : "") + '" data-a="' + a + '" ' + attrs + ">" + esc(label) + "</button>";
    const talk = Speech.available() ? talkBtn("field", T("Nur dieses Feld neu einsprechen"), true) + '<div class="partial" id="partial"></div>' : "";
    if (sh.kind === "reread") {
      title = T("Text nach deinen Korrekturen geändert");
      body = '<p class="hint">' + esc(T("Neu lesen: Korrekturen gehen verloren. Behalten: Änderung hier selbst nachtragen.")) + "</p>" +
        '<div class="row"><button class="btn" data-a="rereadkeep">' + esc(T("Prüfung behalten")) + '</button><button class="btn primary" data-a="rereadfresh">' + esc(T("Neu lesen")) + "</button></div>";
    } else if (sh.kind === "type") {
      title = T("Art des Eintrags");
      body = '<div class="opts">' + P.entryTypes.map((t) => opt("pick", 'data-v="' + esc(t.id) + '"', t.label, t.id === d.type)).join("") + "</div>";
    } else if (sh.kind === "component") {
      title = T("Bauteil");
      // zuerst das Gerät des Einsatzes, dann zuletzt benutzt, dann der Rest
      const list = byUse("component", P.components, job().asset.component);
      body = talk + '<div class="opts">' + list.map((c) => opt("pick", 'data-v="' + esc(c.id) + '"', c.label, r.component && r.component.id === c.id)).join("") + "</div>";
    } else if (sh.kind === "place") {
      title = P.labels.place;
      body = talk + '<div class="opts">' + byUse("place", P.places || []).map((c) => opt("pick", 'data-v="' + esc(c.id) + '"', c.label, r.place && r.place.id === c.id)).join("") +
        (r.place ? opt("pick", 'data-v=""', T("Kein {place}", { place: P.labels.place, placel: P.labels.place.toLowerCase() })) : "") + "</div>";
    } else if (sh.kind === "field") {
      const f = r.fields[sh.i]; title = f.label;
      const def = fieldDef(f.key);
      // Auswahl aus dem Pack (z. B. ein Prüfwert) oder Schnellwerte (z. B. ½, 1, 1½ Stunden): ein Tipp trägt ein und schließt
      const choices = def.options ? def.options.map((o) => [o.value, o.value]) : def.presets ? def.presets.map((v) => [fmtNum(v), fmtNum(v) + (def.unit ? " " + def.unit : "")]) : [];
      const presets = choices.length ? '<div class="toggles presets">' + choices.map(([v, l]) => '<button class="toggle" data-a="fpreset" data-v="' + esc(v) + '" aria-pressed="' + (String(f.value) === v) + '">' + esc(l) + "</button>").join("") + "</div>" : "";
      // Einheit umschalten, wenn das Pack mehrere kennt
      const units = def.altUnits ? '<div class="toggles">' + [def.unit].concat(def.altUnits.map((u) => u.unit)).map((u) => '<button class="toggle" data-a="funit" data-u="' + esc(u) + '" aria-pressed="' + (f.unit === u) + '">' + esc(u) + "</button>").join("") + "</div>" : "";
      const numeric = !def.options && !!(f.unit || FIELD_DEFS[f.key]);
      body = talk + presets + units + '<div class="valrow"><input class="field' + (numeric ? " num" : "") + '" id="fv" inputmode="' + (numeric ? "decimal" : "text") + '" value="' + esc(sh.typed != null ? sh.typed : f.value) + '" aria-label="' + esc(f.label) + '"' + (def.options ? ' placeholder="' + esc(T("oder selbst eintragen")) + '"' : "") + '><span class="unit">' + esc(f.unit) + "</span></div>" +
        '<div class="row"><button class="btn" data-a="delfield">' + ic("trash") + esc(T("Entfernen")) + '</button><button class="btn primary" data-a="savefield">' + ic("check") + esc(T("Übernehmen")) + "</button></div>";
    } else if (sh.kind === "addfield") {
      title = T("Messwert hinzufügen");
      const used = r.fields.map((f) => f.key);
      body = '<div class="opts">' + P.measures.filter((m) => !used.includes(m.key) && (!m.types || m.types.includes(d.type))).map((m) => opt("addfield", 'data-k="' + esc(m.key) + '"', m.label + (m.unit ? " (" + m.unit + ")" : ""))).join("") +
        (used.includes("code") ? "" : opt("addfield", 'data-k="code"', P.code.label)) + "</div>";
    } else if (sh.kind === "material" || sh.kind === "addmaterial") {
      const m = sh.kind === "material" ? r.materials[sh.i] : sh.tmp;
      title = sh.kind === "material" ? T("Material") : T("Material hinzufügen");
      body = talk +
        '<div class="qty"><button class="btn" data-a="qty" data-d="-1" aria-label="' + esc(T("weniger")) + '">−</button><output class="num" id="qtyout">' + esc(fmtQty(m.qty)) + '</output><button class="btn" data-a="qty" data-d="1" aria-label="' + esc(T("mehr")) + '">+</button></div>' +
        '<div class="toggles">' + P.quantityPresets.map((q) => '<button class="toggle" data-a="qtyset" data-q="' + q + '" aria-pressed="' + (m.qty === q) + '">' + q + "</button>").join("") +
        '<span style="flex:1"></span>' + P.units.map((u) => '<button class="toggle" data-a="unit" data-u="' + esc(u) + '" aria-pressed="' + (m.unit === u) + '">' + esc(u) + "</button>").join("") + "</div>" +
        artPicker(m) +
        '<div class="row">' + (sh.kind === "material" ? '<button class="btn" data-a="delmaterial">' + ic("trash") + esc(T("Entfernen")) + "</button>" : "") + '<button class="btn primary" data-a="closesheet"' + (m.id ? "" : " disabled") + ">" + ic("check") + esc(T("Fertig")) + "</button></div>";
    } else if (sh.kind === "plate") {
      const pl = S.plate, a = job().asset;
      title = P.labels.assetPhoto;
      body = '<div class="hint">' + ic("info") + "<span>" + esc(P.plate.hint) + "</span></div>" +
        (a.photo ? '<div class="thumbs"><img alt="' + esc(P.labels.assetPhoto) + '" src="' + srcOf(a.photo.data) + '"></div>' : "") +
        (Speech.available() ? talkBtn("plate", T("Vorlesen · halten und sprechen"), true) + '<div class="partial" id="partial"></div>' : "") +
        '<textarea class="say short" id="plate-say" data-bind="plate.text" placeholder="' + esc(T("z. B. {ex}", { ex: quote(P.plate.example) })) + '">' + esc(pl.text) + "</textarea>" +
        '<div class="platef">' + plateFields().map((f) => '<label class="pf' + (pl.hit[f.key] ? " hit" : "") + '"><span class="lbl">' + esc(f.label) + (f.unit ? " · " + esc(f.unit) : "") + "</span>" +
          '<input class="field' + (f.unit ? " num" : "") + '" data-bind="plate.f" data-k="' + esc(f.key) + '" value="' + esc(pl.vals[f.key] || "") + '"' + (f.unit ? ' inputmode="decimal"' : "") + "></label>").join("") + "</div>" +
        '<div class="row"><button class="btn" data-a="assetphoto">' + ic("camera") + esc(a.photo ? T("Neues Foto") : T("Foto")) + '</button><button class="btn primary" data-a="platesave">' + ic("check") + esc(T("Übernehmen")) + "</button></div>";
    }
    return '<div class="sheet-back" data-a="closesheet"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '" data-stop="1"><div class="grab"></div><div class="section-head"><h2>' + esc(title) + '</h2><button class="iconbtn" data-a="closesheet" aria-label="' + esc(T("Schließen")) + '">' + ic("x") + "</button></div>" + body + "</div></div>";
  }

  // Artikel wählen: Vorschläge (Favoriten des Betriebs, zuletzt benutzt) als große Kacheln, dann alle, dann selbst anlegen
  function artPicker(m) {
    const all = byUse("article", P.articles);
    const sugg = all.filter((a) => isFav("article", a.id) || used("article", a.id) > 0).slice(0, 6);
    const art = (a) => '<button class="opt' + (m.id === a.id ? " cur" : "") + '" data-a="pickart" data-v="' + esc(a.id) + '">' +
      (isFav("article", a.id) ? '<span class="fav" role="img" aria-label="' + esc(T("Favorit")) + '">' + ic("star") + "</span>" : "") + esc(a.label) + (a.own ? ' <small class="muted">' + esc(T("eigener")) + "</small>" : "") + "</button>";
    return (sugg.length ? "<h3>" + esc(T("Vorschläge")) + '</h3><div class="opts big">' + sugg.map(art).join("") + "</div>" : "") +
      "<h3>" + esc(sugg.length ? T("Alle Artikel") : T("Artikel")) + '</h3><div class="opts">' + all.filter((a) => !sugg.includes(a)).map(art).join("") + "</div>" +
      '<div class="newart"><input class="field" data-bind="extNew.article" value="' + esc(S.extNew.article) + '" placeholder="' + esc(T("Fehlt ein Artikel? Hier eintragen")) + '" aria-label="' + esc(T("Neuer Artikel")) + '">' +
      '<button class="btn" data-a="newart">' + ic("plus") + esc(T("Anlegen")) + "</button></div>";
  }

  // Einheit, die im gesagten Text ausdrücklich vorkommt (Messgröße des Packs: Grundeinheit und altUnits mit ihren Wörtern)
  function spokenUnit(key, text) {
    const m = (P.measures || []).find((x) => x.key === key); if (!m || !m.unit) return null;
    const t = " " + String(text).toLowerCase() + " ", word = (w) => new RegExp("(^|[^\\p{L}])" + w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}])", "u").test(t);
    for (const a of m.altUnits || []) if ((a.words || [a.unit]).some(word)) return a.unit;
    return word(m.unit) ? m.unit : null;
  }
  // gesprochene Einheitswörter (Deutsch und Englisch) je Einheit; dazu die Wörter aus altUnits des Packs
  const UNIT_WORDS = { "°C": ["grad", "°c", "degrees", "degree"], "%": ["prozent", "%", "percent"], ppm: ["ppm"], min: ["min", "minute", "minuten", "minutes"],
    bar: ["bar"], mbar: ["mbar", "millibar"], "Std.": ["std", "stunde", "stunden", "hours", "hour"], h: ["std", "stunde", "stunden", "hours", "hour"], kW: ["kw", "kilowatt"], l: ["liter", "litre", "litres"] };
  const unitWords = (d) => d ? [].concat(UNIT_WORDS[d.unit] || (d.unit ? [d.unit.toLowerCase()] : []), ...(d.altUnits || []).map((u) => u.words || [u.unit.toLowerCase()])) : [];
  // Feldkorrektur per Sprache: neuer Wert und, nur wenn beim Wert gesagt, neue Einheit. null = unklar (Feld bleibt zur Prüfung offen)
  const labelAt = (t, l) => { const m = l ? t.match(new RegExp("(^|[^\\p{L}])" + l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\p{N}])", "u")) : null; return m ? m.index + m[1].length : -1; };
  // Feldkorrektur per Sprache, streng: Übernommen wird nur, wenn das Diktat (nach dem eigenen Feldnamen) GENAU aus dem Wert besteht –
  // Zahl mit optionalem Vorzeichen und optionaler eigener Einheit („6 bar“, „minus 5 Grad“), oder ein vom Parser vollständig erkannter
  // Ausdruck („anderthalb Stunden“, „kein …“, „3 Personen“). Jedes weitere Wort lässt das Feld zur Prüfung offen; wer erfasst, sieht
  // den Wert und bestätigt selbst. Rückgabe: value null = alter (bzw. getippter) Wert bleibt; sure false = Text eingetragen, aber offen
  function fieldFromSpeech(f, text, ex) {
    const same = ex.fields.find((x) => x.key === f.key);
    const md = (P.measures || []).find((x) => x.key === f.key) || FIELD_DEFS[f.key];
    const lab = String(f.label || (md && md.label) || "").toLowerCase();
    // Rest nach dem eigenen Feldnamen am Anfang und Füllwörtern der Gegenwart („ist“, „beträgt“, „liegt bei“; „war“ bleibt – Vergangenes ist kein aktueller Wert)
    const rest = (s0) => { let r = String(s0).trim(); if (lab && labelAt(r.toLowerCase(), lab) === 0) r = r.slice(lab.length);
      return r.replace(/^(?:[\s:=]|[,.](?!\d))+/, "").replace(/^(?:ist|sind|beträgt|liegt bei|is|are)\s+/i, "").replace(/[\s.,;:!?]+$/, "").trim(); };
    const said = rest(text), t = rest(normalize(text, P)).toLowerCase();
    // Text- und Auswahlfeld: ganzer gesagter Wert; Auswahlwert (und dessen Status) nur bei genauem Treffer.
    // Erkannter Code u. Ä. gilt sicher nur, wenn das Diktat genau daraus besteht
    if (!md || (!md.unit && !FIELD_DEFS[f.key])) {
      const w = said.toLowerCase(), opt = ((md && md.options) || []).find((x) => w === x.value.toLowerCase() || (x.syn || []).includes(w));
      if (opt) return { value: opt.value, unit: null, sure: true, option: opt };
      // Teiltreffer (z. B. zwei Codes): ganzer Text bleibt sichtbar, Feld offen
      if (same && !(md && md.options)) return String(same.raw || "").toLowerCase().trim() === t ? { value: same.value, unit: null, sure: same.sure !== false } : { value: said || String(text).trim(), unit: null, sure: false };
      if (f.key === "code") return { value: said || String(text).trim(), unit: null, sure: false };
      const otherField = (P.measures || []).concat(Object.values(FIELD_DEFS)).some((x) => x.key !== f.key && x.label && labelAt(said.toLowerCase(), x.label.toLowerCase()) >= 0);
      return { value: said || String(text).trim(), unit: null, sure: !otherField };
    }
    // Zahlenfeld. Tausenderpunkt („1.500“) ist mehrdeutig: offen
    if (/\d\.\d{3}(?!\d)/.test(text)) return { value: null, unit: null };
    const own = unitWords(md), m = t.match(/^(minus\s*|[-−–]\s*)?(\d+(?:[.,]\d+)?|[.,]\d+)(?:\s*(.+))?$/u);
    if (m && (!m[3] || own.includes(m[3].trim()))) return { value: fmtNum((m[1] ? -1 : 1) * toNum(m[2])), unit: md.unit && m[3] ? spokenUnit(f.key, m[2] + " " + m[3]) : null };
    // Parserausdruck nur in zugelassenen Formen: Nullangabe ohne Ziffer und ohne Verneinung des Werts („kein <Feld>“),
    // Dauer mit Zeitwort („anderthalb Stunden“), Personenzahl („3 Personen“) – und nur, wenn er das ganze Diktat ist
    const sraw = same ? String(same.raw || "").toLowerCase().trim() : "";
    const allowed = same && sraw === t && !/(?:^|[^\p{L}])(?:nicht|noch|not|yet)(?![\p{L}])/u.test(t) && (
      (!/\d/.test(sraw) && toNum(same.value) === 0) ||
      (md.kind === "duration" || f.key === "zeit") && /(?:^|[^\p{L}])(?:std|stunden?|min|minuten?|h|hours?|minutes?)(?![\p{L}])/u.test(sraw) ||
      f.key === "personen");
    if (allowed) return { value: same.value, unit: md.unit ? spokenUnit(f.key, same.raw || "") : null };
    return { value: null, unit: null };
  }
  // Menge im Materialdialog nur, wenn das Diktat genau aus Zahl und höchstens einem Mengenwort der Einheit der Position besteht
  // (kein Tausenderpunkt, keine andere Einheit); sonst null: die Menge bleibt zur Prüfung
  const QTY_WORDS = [["stück", "stk", "stk.", "pcs", "piece", "pieces"], ["m", "meter", "metre", "metres", "meters"], ["l", "liter", "litre", "litres", "liters"], ["kg", "kilo", "kilogramm"], ["pkg.", "pkg", "packung", "packungen", "pack", "packs"], ["rolle", "rollen", "roll", "rolls"]];
  function qtyFromSpeech(text, unit) {
    if (/\d\.\d{3}(?!\d)/.test(text)) return null;
    const q = normalize(text, P).trim().toLowerCase().replace(/[.!?]+$/, "").match(/^(\d+(?:[.,]\d+)?|[.,]\d+)(?:\s+(\S+))?$/);
    if (!q) return null;
    if (q[2]) { const k = QTY_WORDS.findIndex((ws) => ws.includes(q[2])); if (k < 0 || (P.units || [])[k] !== unit) return null; }
    return toNum(q[1]);
  }
  // Checklisten-Diktat, streng wie die Messfelder (fieldFromSpeech), ohne allgemeinen Parser: EIN Diktat = EIN Prüfpunkt.
  // Übernommen wird nur ein Diktat, das genau „Bezeichnung Wert [eigene Einheit]“ ist. Die Bezeichnung muss am Anfang stehen
  // und als ganzes Wort enden (CO2 ist nicht CO); ein Kurzname (erstes Wort) zählt nur, wenn er genau einen Prüfpunkt meint.
  // Alles andere (zweiter Messwert, „Sollwert“, Verneinung, Tausenderpunkt …) bleibt offen.
  // Rückgabe: { vals: {Prüfpunkt-ID: Wert}, off: 1 wenn offen gelassen }
  function checkValues(text, items) {
    const t = normalize(text, P).toLowerCase().replace(/\s+/g, " ").trim().replace(/[.!?]+$/, ""), vals = {};
    if (/\d\.\d{3}(?!\d)/.test(text)) return { vals, off: 1 };
    const names = [], short = {};
    items.forEach((x) => {
      const md = (P.measures || []).find((m) => m.key === x.measure) || FIELD_DEFS[x.measure] || {};
      [x.label, md.label].filter(Boolean).forEach((l) => { const w = String(l).toLowerCase(), f = w.split(/[\s-]+/)[0]; names.push({ x, w }); (short[f] = short[f] || new Set()).add(x.id); names.push({ x, w: f, short: true }); });
    });
    const fit = names.filter((nm) => (!nm.short || short[nm.w].size === 1) && t.startsWith(nm.w) && !/^[\p{L}\p{N}]/u.test(t.slice(nm.w.length)))
      .sort((a, b) => b.w.length - a.w.length)[0];
    if (!fit) return { vals, off: /\d/.test(t) ? 1 : 0 };
    const seg = t.slice(fit.w.length).replace(/^[\s:]+/, "").trim();
    const nv = seg ? fieldFromSpeech({ key: fit.x.measure, unit: fit.x.unit, label: "" }, seg, { fields: [] }) : { value: null };
    if (nv.value == null || nv.sure === false || (nv.unit && fit.x.unit && nv.unit !== fit.x.unit)) return { vals, off: 1 };
    vals[fit.x.id] = nv.value;
    return { vals, off: 0 };
  }
  function applyFieldSpeech(text, cut) {
    const sh = S.sheet, r = S.draft.rev, j = job();
    // Sitzung brach ab (cut): nur ein Zwischenstand. Nichts übernehmen, Wert und Status bleiben; das Feld wird zur Prüfung markiert
    if (cut) {
      if (sh.kind === "field") { sh.heard = true; sh.unclear = true; r.fields[sh.i].sure = false; } // Eingabefeld und bisheriger Wert bleiben unverändert
      toast(T("Wert nicht eindeutig. Bitte prüfen.")); return;
    }
    const ex = extract(text, P, { learned: S.learned, materialMode: true, defaultComponent: null, extraFields: Object.keys(FIELD_DEFS), type: S.draft.type });
    if (sh.kind === "component" && ex.component) { r.component = Object.assign({}, ex.component, { sure: ex.component.sure !== false }); S.sheet = null; }
    else if (sh.kind === "place") {
      // eine nur gelernte Zuordnung bleibt Vorschlag: sie wird erst durch einen Tipp bestätigt (Codex, Lauf 8e)
      if (ex.place) { r.place = Object.assign({}, ex.place, { sure: ex.place.sure !== false }); S.sheet = null; }
      else toast(T("Wert nicht eindeutig. Bitte prüfen."));
    }
    else if (sh.kind === "field") {
      const f = r.fields[sh.i];
      sh.heard = true; const nv = fieldFromSpeech(f, text, ex);
      if (nv.value == null) { const vis = document.getElementById("fv"); if (vis) f.value = vis.value.trim(); f.sure = false; sh.unclear = true; toast(T("Wert nicht eindeutig. Bitte prüfen.")); }
      else {
        f.value = nv.value; if (nv.unit) f.unit = nv.unit; f.sure = nv.sure !== false; sh.unclear = !f.sure;
        if (!f.sure) toast(T("Wert nicht eindeutig. Bitte prüfen."));
        // Status nur bei genau gesagtem Katalogwert (Synonym eines Auswahlwerts mit Status), wie beim Auswahltipp
        if (nv.option && nv.option.status) r.status = nv.option.status;
      }
      sh.typed = null; const inp = document.getElementById("fv"); if (inp) inp.value = f.value;
    } else if (sh.kind === "material" || sh.kind === "addmaterial") {
      const m = sh.kind === "material" ? r.materials[sh.i] : sh.tmp;
      // Name der eigenen Position geht vor einem gleichlautenden Katalogwort (eigener Artikel mit demselben Namen wie ein Synonym)
      if (ex.materialUnclear) { m.sure = false; toast(T("Artikelgröße unklar. Bitte Material prüfen.")); render(); return; }
      const ownRx = m.id && m.label ? new RegExp("(^|[^\\p{L}])" + String(m.label).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}])", "u") : null;
      let hit = ex.materials[0];
      if (ownRx && ownRx.test(normalize(text, P).toLowerCase()) && (!hit || hit.id !== m.id)) hit = { id: m.id, label: m.label, unit: m.unit, raw: String(m.label).toLowerCase() };
      // Artikel: neben dem Artikelwort darf nur eine vollständig erkannte Menge stehen (qtyFromSpeech, gleiche Regel wie ohne Artikel).
      // Nur der Artikelname: Artikel wechselt, die bisherige Menge bleibt, wenn die Einheit gleich ist. Sonst bleibt die Position zur Prüfung
      const rest = hit ? (hit.raw ? normalize(text, P).toLowerCase().replace(String(hit.raw).toLowerCase(), " ") : normalize(text, P).toLowerCase()).replace(/[.!?,;:]+(?!\d)/g, " ").trim() : ""; // Dezimalzeichen vor einer Ziffer bleibt („,5“)
      // Menge nur vor dem Artikelwort („zwei <Artikel>“); eine Zahl dahinter kann ein Maß sein (Zoll, Grad, Nennweite).
      // Tausenderpunkt oder Maßzeichen im Original: offen
      // Mengeneinheit des Artikels aus dem Pack, nicht die gesagte (eine gesagte Baugröße wie „25 Liter“ vor einem Stück-Artikel ist keine Menge)
      const tn = normalize(text, P).toLowerCase().trim(), numFirst = /^(?:[.,]?\d)/.test(tn) && hit && hit.raw && tn.indexOf(String(hit.raw).toLowerCase()) > 0;
      const art = hit ? ((P.articles || []).find((a) => a.id === hit.id) || hit) : null, measure = /\d\.\d{3}(?!\d)|["“”″'′°]|zoll|grad|inch/i.test(text);
      const hq = hit && rest && numFirst && !measure ? qtyFromSpeech(rest, art.unit) : null;
      if (hit && hq != null) Object.assign(m, { id: hit.id, label: hit.label, unit: art.unit, sure: true, qty: hq });
      else if (hit && !rest && art.unit === m.unit) Object.assign(m, { id: hit.id, label: hit.label, unit: art.unit, sure: true });
      else if (hit) { m.sure = false; toast(T("Wert nicht eindeutig. Bitte prüfen.")); }
      else {
        // reine Mengenkorrektur: nur, wenn die Position in der Einheit des Artikels aus dem Pack geführt wird
        const packUnit = ((P.articles || []).find((a) => a.id === m.id) || {}).unit;
        const qv = measure || (packUnit && packUnit !== m.unit) ? null : qtyFromSpeech(text, m.unit);
        if (qv != null) { m.qty = qv; m.sure = true; }
        else { m.sure = false; toast(T("Wert nicht eindeutig. Bitte prüfen.")); }
      }
    }
    void j;
    render();
  }

  /* ---------- Bildschirm: Checkliste ---------- */
  // photo: true im Pack = Foto-Pflicht. Abhaken öffnet dann gleich die Kamera, ohne Foto bleibt „Foto fehlt“ stehen
  function vChecklist() {
    const j = job(); const cl = Checklists.forJob(j, P);
    if (!j.checklist || j.checklist.id !== cl.id) j.checklist = { id: cl.id, items: {} };
    const it = j.checklist.items;
    const done = cl.items.filter((x) => it[x.id] && it[x.id].s).length;
    const lack = Checklists.missingPhotos(j, P).length;
    return {
      top: '<button class="iconbtn" data-a="backjob" aria-label="' + esc(T("Zurück")) + '">' + ic("back") + '</button><div class="title"><h1>' + esc(cl.label) + '</h1><div class="sub">' + esc(j.customer.name) + " · " + esc(T("{n} von {m}", { n: done, m: cl.items.length })) + "</div></div>" + syncPill(),
      main:
        '<div class="progress" aria-hidden="true"><i style="width:' + Math.round(done / cl.items.length * 100) + '%"></i></div>' +
        (lack ? '<div class="banner">' + esc(lack === 1 ? T("Bei einem Punkt fehlt das Pflicht-Foto.") : T("Bei {n} Punkten fehlt das Pflicht-Foto.", { n: lack })) + " " + esc(T("Kamera beim Punkt antippen.")) + "</div>" : "") +
        (Speech.available() ? talkBtn("check", P.examples.checklist, true) + '<div class="partial" id="partial"></div>' : "") +
        cl.items.map((x) => {
          const v = it[x.id] || {}, phs = v.photos || [];
          const lacks = x.photo && (v.s === "ok" || v.s === "bad") && !phs.length;
          return '<div class="check' + (lacks ? " lacks" : "") + '"><div class="q"><span>' + esc(x.label) + "</span>" +
            (x.photo ? '<span class="pill' + (lacks ? " warn" : phs.length ? " ok" : "") + '">' + ic("camera") + esc(lacks ? T("Foto fehlt") : phs.length ? T("Foto da") : T("Foto Pflicht")) + "</span>" : "") + "</div>" +
            (x.unit ? '<div class="valrow"><input class="field num" inputmode="decimal" data-bind="check" data-item="' + esc(x.id) + '" value="' + esc(v.v || "") + '" aria-label="' + esc(x.label) + '" placeholder="' + esc(T("Wert")) + '"><span class="unit">' + esc(x.unit) + "</span></div>" : "") +
            (phs.length ? '<div class="photos">' + phs.map((p, pi) => '<div class="ph"><button class="phbtn" data-a="viewcheck" data-item="' + esc(x.id) + '" data-p="' + pi + '" aria-label="' + esc(T("Foto ansehen")) + '"><img alt="" src="' + srcOf(p.data) + '"></button>' +
              '<button class="del" data-a="delcheckphoto" data-item="' + esc(x.id) + '" data-p="' + pi + '" aria-label="' + esc(T("Foto entfernen")) + '">' + ic("x") + "</button></div>").join("") + "</div>" : "") +
            '<div class="tri cam">' + [["ok", T("In Ordnung")], ["bad", T("Mangel")], ["na", T("entfällt")]].map(([s, l]) => '<button class="' + s + '" data-a="checkset" data-item="' + esc(x.id) + '" data-s="' + s + '" aria-pressed="' + (v.s === s) + '">' + (s === "bad" ? ic("alert") : "") + l + "</button>").join("") +
            '<button class="camb" data-a="checkphoto" data-item="' + esc(x.id) + '" aria-label="' + esc(T("Foto zu: {x}", { x: x.label })) + '">' + ic("camera") + "</button></div></div>";
        }).join(""),
      dock: '<button class="btn primary xl" data-a="backjob">' + ic("check") + esc(T("Fertig")) + "</button>",
    };
  }
  // Neuer Messwert: eine frühere Bewertung gilt nicht mehr, die Fachkraft bewertet neu
  function setCheckVal(j, id, v) {
    const old = j.checklist.items[id] || {};
    const it = Object.assign({}, old, { v });
    if (String(old.v == null ? "" : old.v).trim() !== String(v == null ? "" : v).trim()) delete it.s;
    j.checklist.items[id] = it;
  }
  function applyChecklistSpeech(text, j) {
    if (!j.checklist) return;
    const cl = Checklists.forJob(j, P);
    const { vals, off } = checkValues(text, cl.items.filter((x) => x.measure));
    let n = 0;
    Object.keys(vals).forEach((id) => { setCheckVal(j, id, vals[id]); n++; }); // nur der Wert: „In Ordnung“ oder „Mangel“ wählt die Fachkraft selbst
    if (off) { save(); render(); toast(T("Wert nicht eindeutig. Bitte prüfen.")); return; }
    save(); render();
    toast(n ? (n === 1 ? T("1 Wert eingetragen") : T("{n} Werte eingetragen", { n })) : T("Keinen Messwert erkannt. Bitte mit Einheit sagen, z. B. „1,6 bar“."));
  }

  /* ---------- Bildschirm: Abschluss ---------- */
  function vFinish() {
    const j = job(); const k = kindOf(j.kind);
    const mats = aggregateMaterials(j.entries);
    const open = j.entries.filter((e) => e.status === "offen");
    const cl = j.checklist ? P.checklists.find((c) => c.id === j.checklist.id) : null;
    const bad = cl ? cl.items.filter((x) => (j.checklist.items[x.id] || {}).s === "bad") : [];
    const lack = Checklists.missingPhotos(j, P);
    // Messwert eingetragen, aber noch nicht bewertet: das entscheidet die Fachkraft, nicht das Diktat
    const unrated = cl ? cl.items.filter((x) => { const v = j.checklist.items[x.id] || {}; return v.v != null && v.v !== "" && !v.s; }) : [];
    const docs = Reports.forJob(j, P);
    return {
      top: '<button class="iconbtn" data-a="backjob" aria-label="' + esc(T("Zurück")) + '">' + ic("back") + '</button><div class="title"><h1>' + esc(T("Abschluss")) + '</h1><div class="sub">' + esc(k.report) + " · " + esc(j.customer.name) + "</div></div>" + syncPill(),
      main:
        (unrated.length ? '<div class="banner">' + esc(T("Wert eingetragen, aber noch nicht bewertet:")) + " " + unrated.map((x) => esc(quote(x.label))).join(", ") + '. <button class="linkbtn" data-a="checklist">' + esc(T("Zur Checkliste")) + "</button></div>" : "") +
        (lack.length ? '<div class="banner">' + esc(T("Pflicht-Foto fehlt in der Checkliste:")) + " " + lack.map((x) => esc(quote(x.label))).join(", ") + '. <button class="linkbtn" data-a="checklist">' + esc(T("Zur Checkliste")) + "</button></div>" : "") +
        '<section class="card"><dl class="kv">' +
        (j.departedAt ? "<dt>" + esc(T("Losgefahren")) + "</dt><dd class=\"num\">" + tFmt(j.departedAt) + "</dd><dt>" + esc(T("Fahrzeit")) + "</dt><dd class=\"num\"><b>" + dur(j.departedAt, j.arrivedAt) + "</b></dd>" : "") +
        "<dt>" + esc(T("Angekommen")) + "</dt><dd class=\"num\">" + tFmt(j.arrivedAt) + "</dd><dt>" + esc(T("Arbeit fertig")) + "</dt><dd class=\"num\">" + tFmt(j.leftAt || (j.arrivedAt ? new Date().toISOString() : null)) + "</dd>" +
        "<dt>" + esc(T("Arbeitszeit")) + "</dt><dd class=\"num\"><b>" + dur(j.arrivedAt, j.leftAt || new Date().toISOString()) + "</b></dd>" +
        "<dt>" + esc(T("Einträge")) + "</dt><dd>" + j.entries.length + " · " + esc(T("Fotos")) + " " + j.entries.reduce((s, e) => s + e.photos.length, 0) + "</dd>" +
        (cl ? "<dt>" + esc(T("Checkliste")) + "</dt><dd>" + esc(T("{n} von {m}", { n: Object.values(j.checklist.items).filter((x) => x.s).length, m: cl.items.length })) + (bad.length ? ' · <span class="pill bad">' + ic("alert") + bad.length + " " + esc(T("Mangel")) + "</span>" : "") + (lack.length ? ' · <span class="pill warn">' + ic("camera") + lack.length + " " + esc(T("Foto fehlt")) + "</span>" : "") + "</dd>" : "") +
        "</dl>" + (j.arrivedAt ? "" : '<div class="banner">' + esc(T("Ankunftszeit fehlt. Oben im Einsatz „Angekommen“ antippen.")) + "</div>") + "</section>" +
        crewCard(j) +
        (mats.length ? '<section class="card"><h3>' + esc(T("Material")) + '</h3><dl class="kv">' + mats.map((m) => '<dt class="num">' + esc(fmtQty(m.qty)) + " " + esc(m.unit) + "</dt><dd>" + esc(m.label) + (m.open ? ' <span class="pill warn">' + esc(T("zu bestellen")) + "</span>" : "") + "</dd>").join("") + "</dl></section>" : "") +
        (open.length ? '<section class="card"><h3>' + esc(T("Noch offen")) + "</h3>" + open.map((e) => "<div>• " + typeName(typeOf(e.type)) + (e.component ? " · " + esc(e.component.label) : "") + (e.fields.find((f) => f.key === "folge") ? " · " + esc(T("Folgetermin")) + " " + esc(e.fields.find((f) => f.key === "folge").value) : "") + "</div>").join("") + "</section>" : "") +
        docsCard(j) +
        custCard(j) +
        '<section class="section"><h3>' + esc(T("Unterschrift {who}", { who: P.labels.customer })) + "</h3>" +
        '<div class="confirm small"><span>' + esc(T("Mit der Unterschrift bestätigt der {who}:", { who: P.labels.customer, whol: P.labels.customer.toLowerCase() })) + "</span><ul>" + docs.map((t) => "<li>" + esc(t.confirm || Reports.title(j, P, t)) + "</li>").join("") + "</ul></div>" +
        (j.absent
          // Kunde nicht da (Hausverwaltung, Schlüssel): Abschluss ohne Unterschrift, mit Grund, im PDF deutlich ausgewiesen
          ? '<input class="field" id="absentReason" data-bind="absentReason" placeholder="' + esc(T("Grund, z. B. Schlüssel von der Hausverwaltung")) + '" value="' + esc(j.absentReason || "") + '">'
          : '<input class="field" id="signer" data-bind="signer" placeholder="' + esc(T("Name in Blockschrift")) + '" value="' + esc(j.signer || "") + '">' +
            '<div class="sig" id="sigbox">' + (j.signature ? '<img alt="' + esc(T("Unterschrift")) + '" src="' + srcOf(j.signature) + '">' : '<canvas id="sigpad"></canvas><div class="lbl">' + esc(T("Hier mit dem Finger unterschreiben")) + "</div>") + "</div>") +
        '<div class="row">' + (j.absent ? "" : '<button class="btn" data-a="sigclear">' + ic("x") + esc(T("Unterschrift löschen")) + "</button>") +
        '<button class="toggle" data-a="absent" aria-pressed="' + !!j.absent + '">' + esc(T("{who} nicht anwesend", { who: P.labels.customer, whol: P.labels.customer.toLowerCase() })) + "</button></div></section>",
      dock: '<button class="btn water xl" style="flex:.6" data-a="pdf">' + ic("file") + 'PDF</button><button class="btn primary xl" data-a="close">' + ic("send") + esc(T("Bericht senden")) + "</button>",
    };
  }
  // Bericht direkt an den Kunden: Adresse eintragen, Schalter an, dann geht er mit „Bericht senden“ in den Postausgang
  const toCust = (j) => (j.toCustomer != null ? j.toCustomer : validEmail(j.customer.email));
  function custCard(j) {
    const to = P.labels.toCustomer || T("an {who}", { who: P.labels.customer, whol: P.labels.customer.toLowerCase() });
    const bad = toCust(j) && !validEmail(j.customer.email);
    return '<section class="card"><div class="section-head"><h3>' + esc(T("Bericht {to}", { to })) + "</h3>" + ics("mail", 22) + "</div>" +
      '<input class="field" type="email" inputmode="email" autocomplete="off" data-bind="custmail" placeholder="' + esc(T("E-Mail-Adresse")) + '" aria-label="' + esc(T("E-Mail-Adresse")) + " " + esc(P.labels.customer) + '" value="' + esc(j.customer.email || "") + '">' +
      '<button class="toggle" data-a="tocust" aria-pressed="' + toCust(j) + '">' + ic("send") + esc(T("Bericht auch {to} schicken", { to })) + "</button>" +
      '<p class="small muted" id="custhint" style="margin:0">' + esc(bad ? T("Bitte eine gültige E-Mail-Adresse eintragen.") : T("Mit allen PDFs, gleichzeitig mit dem Bericht ans Büro.")) + "</p></section>";
  }
  // Wer war vor Ort, wie lange: Zeit des Einsatzes, mit −15/+15 anpassbar (Handschuhe: keine Tastatur nötig)
  function crewCard(j) {
    const now = new Date().toISOString();
    const crew = Times.crew(j, P.crewRoles);
    const total = crew.reduce((a, p) => a + Times.person(p, j, now), 0);
    const rows = crew.map((p, i) => {
      const me = p.id === "me";
      const name = me ? S.settings.tech : p.name;
      return '<div class="crew"><div class="who">' + (me
        ? "<b>" + esc(name || T("Ich")) + "</b>" + (name ? "" : '<span class="small muted">' + esc(T("Name unter „Mehr“")) + "</span>")
        : '<input class="field" data-bind="crewname" data-i="' + i + '" value="' + esc(name || "") + '" placeholder="' + esc(T("Name (optional)")) + '" aria-label="' + esc(T("Name")) + " " + esc(roleLabel(p.role)) + '">') +
        '<span class="pill">' + esc(roleLabel(p.role)) + "</span></div>" +
        '<div class="tm"><button class="btn" data-a="crewmin" data-i="' + i + '" data-d="-15" aria-label="' + esc(T("15 Minuten weniger")) + '">−15</button><output class="num" aria-live="polite">' + fmtMin(Times.person(p, j, now)) + "</output>" +
        '<button class="btn" data-a="crewmin" data-i="' + i + '" data-d="15" aria-label="' + esc(T("15 Minuten mehr")) + '">+15</button>' +
        (me ? '<span aria-hidden="true"></span>' : '<button class="iconbtn" data-a="crewdel" data-i="' + i + '" aria-label="' + esc(T("{x} entfernen", { x: roleLabel(p.role) })) + '">' + ic("trash") + "</button>") + "</div></div>";
    }).join("");
    return '<section class="card"><div class="section-head"><h3>' + esc(T("Personal und Arbeitszeit")) + "</h3>" + (crew.length > 1 ? '<span class="small num">' + esc(T("gesamt")) + " <b>" + fmtMin(total) + "</b></span>" : "") + "</div>" + rows +
      '<div class="crewadd">' + (P.crewRoles || []).map((r) => '<button class="btn ghost sm" data-a="crewadd" data-r="' + esc(r.id) + '" aria-label="' + esc(T("{x} dazu", { x: r.label })) + '">' + ic("plus") + esc(r.label) + "</button>").join("") + "</div></section>";
  }
  // Welche Berichte entstehen (Hauptbericht + z. B. eigener Bericht für Arbeit nach Aufwand oder Mängel)
  function docSummary(j, tpl) {
    const es = Reports.entries(j, tpl);
    const parts = [es.length === 1 ? T("1 Eintrag") : T("{n} Einträge", { n: es.length })];
    const h = es.reduce((a, e) => a + Reports.hours(e), 0);
    if (h > 0 && Reports.sections(j, P, tpl).includes("hours")) parts.push(fmtH(h) + " " + T("Std."));
    if (tpl.when && tpl.when.checklistBad) { const n = Reports.defects(j, P, tpl).length - es.length; if (n > 0) parts.push(T("{n} aus der Checkliste", { n })); }
    return parts.join(" · ");
  }
  function docsCard(j) {
    const docs = Reports.forJob(j, P);
    return '<section class="card"><h3>' + esc(T("Berichte")) + "</h3>" + docs.map((tpl) => '<div class="doc">' + ic("file") + '<div class="tx"><b>' + esc(Reports.title(j, P, tpl)) + '</b><span class="small muted">' + esc(docSummary(j, tpl)) + "</span></div>" +
      '<button class="btn" data-a="pdf" data-job="' + esc(j.id) + '" data-doc="' + esc(tpl.id) + '">' + ic("file") + "PDF</button></div>").join("") +
      (docs.length > 1 && !j.closedAt ? '<p class="small muted" style="margin:0">' + esc(T("Gehen mit „Bericht senden“ gemeinsam hinaus.")) + "</p>" : "") + "</section>";
  }
  function aggregateMaterials(entries) {
    const map = {};
    entries.forEach((e) => e.materials.forEach((m) => {
      const key = m.id + "|" + m.unit;
      const total = map[key] || (map[key] = { label: m.label, unit: m.unit, qty: 0, open: false, decimals: 0 });
      const qty = Number(m.qty) || 0;
      const [mantissa, exponent = 0] = String(qty).split("e");
      const fraction = mantissa.split(".")[1] || "";
      total.decimals = Math.max(total.decimals, fraction.length - Number(exponent));
      total.qty += qty;
      if (e.status === "offen") total.open = true;
    }));
    return Object.values(map).map(({ decimals, ...total }) => {
      if (decimals <= 100) total.qty = Number(total.qty.toFixed(decimals));
      return total;
    });
  }

  /* ---------- Bildschirm: Postausgang ---------- */
  function outboxPdfs(m) {
    const j = m.attach && S.jobs.find((x) => x.id === m.attach); if (!j) return "";
    const docs = msgDocs(m, j);
    return docs.map((t) => '<button class="btn" data-a="pdf" data-job="' + esc(j.id) + '" data-doc="' + esc(t.id) + '">' + ic("file") + (docs.length > 1 ? esc(Reports.title(j, P, t)) : "PDF") + "</button>").join("");
  }
  function vOutbox() {
    const items = S.outbox.map((m) => { const addr = msgAddr(m); return '<article class="msg"><div class="section-head"><b>' + esc(T("An:")) + " " + esc(recip(m.to).label) + (m.email ? " · " + esc(m.email) : "") + "</b>" +
      (m.state === "übergeben" ? '<span class="pill ok">' + ic("check") + esc(T("übergeben")) + "</span>" : '<span class="pill">' + esc(T("wartet")) + "</span>") + "</div>" +
      '<div class="small muted num">' + tFmt(m.at) + " · " + esc(m.subject) + "</div><pre>" + esc(m.body) + "</pre>" +
      (addr && canShare() && m.state !== "übergeben" ? '<p class="small muted" style="margin:0">' + esc(T("Beim Teilen wird {addr} kopiert. Im Mail-Programm bei „An“ einfügen.", { addr })) + "</p>" : "") +
      '<div class="row"><button class="btn" data-a="sendmsg" data-id="' + esc(m.id) + '">' + ic("send") + esc(canShare() ? T("Teilen / Mail") : T("Text kopieren")) + "</button>" +
      outboxPdfs(m) +
      (m.state === "übergeben" ? "" : '<button class="btn ghost" data-a="markdone" data-id="' + esc(m.id) + '">' + ic("check") + esc(T("Ist erledigt")) + "</button>") + "</div></article>"; }).join("");
    return {
      top: '<div class="title"><h1>' + esc(T("Postausgang")) + '</h1><div class="sub">' + esc(S.online ? T("Online") : T("Offline · alles ist am Gerät gespeichert")) + "</div></div>",
      main: '<div class="hint">' + ic("info") + "<span>" + esc(T("Nachrichten gehen per Teilen (Mail, WhatsApp, Outlook) oder werden kopiert. Die Adressen von Büro und Lager stehen unter „Mehr“. Die Adresse für den Bericht {to} wird beim Abschluss eingetragen.", { to: P.labels.toCustomer || T("an {who}", { who: P.labels.customer, whol: P.labels.customer.toLowerCase() }) })) + "</span></div>" +
        (items || '<div class="empty-state">' + esc(T("Der Postausgang ist leer.")) + "</div>"),
      dock: "",
      tabs: "outbox",
    };
  }

  /* ---------- Bildschirm: Einstellungen ---------- */
  function vSettings() {
    const s = S.settings;
    const inp = (k, l, t, ph) => '<label class="section"><span class="lbl">' + esc(T(l)) + '</span><input class="field" type="' + (t || "text") + '" data-bind="settings.' + k + '" value="' + esc(s[k] || "") + '" placeholder="' + esc(ph ? T(ph) : "") + '"></label>';
    const themes = [["auto", T("Wie am Handy")], ["light", T("Hell")], ["dark", T("Keller (dunkel)")], ["sun", T("Sonne")]];
    return {
      top: '<div class="title"><h1>' + esc(T("Mehr")) + '</h1><div class="sub">' + esc(T("Einstellungen, Sicherung, Anzeige")) + "</div></div>",
      main: langCard() + '<section class="card"><h3>' + esc(T("Anzeige")) + '</h3><div class="seg">' + themes.map(([id, l]) => '<button class="toggle" data-a="theme" data-t="' + id + '" aria-pressed="' + ((s.theme || "auto") === id) + '">' + esc(l) + "</button>").join("") + "</div>" +
        '<p class="small muted" style="margin:0">' + esc(T("Keller schont in dunklen Räumen Augen und Akku. Sonne ist für draußen, mit schwarzen Rahmen und kräftiger Schrift.")) + "</p></section>" +
        '<section class="card"><h3>' + esc(T("Ihr Betrieb")) + "</h3>" + inp("company", "Name (steht auf dem Bericht)") + inp("companyAddress", "Anschrift (steht auf dem Bericht)", "text", "Straße Nr, PLZ Ort") +
        inp("companyPhone", "Telefon (steht auf dem Bericht)", "tel", "") + inp("companyUid", "UID-Nummer / Steuernummer", "text", "") +
        '<div class="section"><span class="lbl">' + esc(T("Logo (steht oben rechts auf dem Bericht)")) + "</span>" +
        (s.logo && s.logo.data ? '<img class="logoprev" src="' + esc(s.logo.data) + '" alt="' + esc(T("Ihr Logo")) + '"><div class="row"><button class="btn" data-a="logopick">' + esc(T("Anderes Logo wählen")) + '</button><button class="btn ghost" data-a="logodel">' + ic("trash") + esc(T("Logo entfernen")) + "</button></div>"
          : '<button class="btn" data-a="logopick">' + ic("plus") + esc(T("Logo wählen")) + "</button>") + "</div>" +
        inp("tech", leadRole(), "text", "Vor- und Nachname") +
        inp("officeEmail", "E-Mail Büro", "email", "buero@…") + inp("stockEmail", "E-Mail Lager / Einkauf", "email", "lager@…") + "</section>" +
        licCard() + extCard() +
        '<section class="card"><h3>' + esc(T("Gerät")) + "</h3><dl class=\"kv\"><dt>" + esc(T("Speicher")) + "</dt><dd>" + esc({ idb: T("IndexedDB (groß, dauerhaft)"), ls: T("Browser-Speicher (klein)"), ram: T("Nur im Arbeitsspeicher") }[Store.kind] || Store.kind) + "</dd><dt>" + esc(T("Spracherkennung")) + "</dt><dd>" +
        esc({ /*WEB-ANFANG*/dictation: T("claude.ai-Diktat"), /*WEB-ENDE*/native: T("Spracherkennung des Handys"), /*WEB-ANFANG*/webspeech: T("Spracherkennung des Browsers"), /*WEB-ENDE*/none: T("Mikrofon der Tastatur") }[Speech.kind]) +
        "</dd><dt>" + esc(T("Version")) + "</dt><dd>" + esc(APP_VERSION) + " · " + esc(P.name) + " " + esc(P.version) + "</dd><dt>" + esc(T("Gelernt")) + "</dt><dd>" + esc(T("{n} Korrekturen", { n: Object.keys(S.learned).length })) + "</dd></dl>" +
        /*WEB-ANFANG*/
        (Recorder.supported ? '<button class="toggle" data-a="togglerec" aria-pressed="' + (s.recordAudio === true) + '">' + ic("mic") + esc(T("Original-Aufnahme mitspeichern")) + "</button>" +
          '<p class="small muted" style="margin:0">' + esc(T("Speichert beim Sprechen auch den Ton. Falls die Erkennung dann nicht mehr geht, hier ausschalten.")) + "</p>" : "") +
/*WEB-ENDE*/
        "</section>" +
        '<section class="card"><h3>' + esc(T("Sichern und an das Büro geben")) + "</h3>" +
        '<div class="row"><button class="btn" data-a="exportjson">' + ic("file") + esc(T("Sicherung speichern")) + '</button><button class="btn" data-a="exportcsv">' + ic("box") + esc(T("Materialliste (CSV)")) + "</button></div>" +
        (S.importData ? "<p>" + esc(T("Sicherung vom {d} mit {n} Einsätzen einspielen? Die Daten auf diesem Gerät werden dabei ersetzt.", { d: dShort(S.importData.at), n: S.importData.jobs.length })) + "</p>" +
          '<div class="row"><button class="btn" data-a="import0">' + esc(T("Abbrechen")) + '</button><button class="btn primary" data-a="import2">' + esc(T("Ja, einspielen")) + "</button></div>"
          : '<button class="btn ghost" data-a="import1">' + ic("tray") + esc(T("Sicherung einspielen")) + "</button>") + "</section>" +
        '<section class="card"><h3>' + esc(T("Daten")) + "</h3>" + (S.confirmReset
          ? "<p>" + esc(T("Alle Einsätze, Einträge, Fotos, Nachrichten im Postausgang, Entwürfe, eigenen Listen, gelernten Wörter und Einstellungen auf diesem Gerät löschen? Sprache und Anzeige bleiben.")) + '</p><div class="row"><button class="btn" data-a="reset0">' + esc(T("Abbrechen")) + '</button><button class="btn primary" data-a="reset2">' + esc(T("Ja, alles löschen")) + "</button></div>"
          : (S.jobs.some((j) => j.demo) ? "" : '<button class="btn ghost" data-a="demosload">' + ic("plus") + esc(T("Beispiel-Einsätze laden")) + "</button>") +
            '<button class="btn" data-a="reset1">' + ic("trash") + esc(T("Alles löschen")) + "</button>") + "</section>" +
        legalCard() +
        '<div class="about">' + wordmark() + '<span class="small muted">' + esc((P.brand && P.brand.sub) || P.name) + " · Pack v" + esc(P.version) + "</span></div>",
      dock: "",
      tabs: "more",
    };
  }

  // Hilfe und Rechtliches: eigene Seiten in rechtliches/, in der App mit „Zurück zur App“ (?app)
  // Vollversion: Zeile auf Heute, Karte unter Mehr, eigene Ansicht mit Kauf und Wiederherstellen
  function licLine() {
    const l = Lic.s; if (!l.active || l.full) return "";
    return '<p class="small muted licline">' + esc(Lic.left() ? T("Noch {n} von {m} eigenen Einsätzen frei.", { n: Lic.left(), m: Core.License.FREE }) : T("Die drei freien Einsätze sind verbraucht.")) +
      ' <button class="linkbtn" data-a="upgrade">' + esc(T("Vollversion")) + "</button></p>";
  }
  function licCard() {
    const l = Lic.s; if (!l.active) return "";
    return '<section class="card"><h3>' + esc(T("Vollversion")) + "</h3><p style=\"margin:0\">" +
      esc(l.full ? T("Die Vollversion ist freigeschaltet: unbegrenzt eigene Einsätze.") : Lic.left() ? T("Noch {n} von {m} eigenen Einsätzen frei.", { n: Lic.left(), m: Core.License.FREE }) : T("Die drei freien Einsätze sind verbraucht.")) + "</p>" +
      '<button class="btn' + (l.full ? " ghost" : "") + '" data-a="upgrade">' + esc(l.full ? T("Kauf ansehen") : T("Vollversion ansehen")) + "</button></section>";
  }
  function vUpgrade() {
    const l = Lic.s, en = P.lang === "en";
    const link = (file, label) => '<a class="btn ghost" href="rechtliches/' + file + '.html?app">' + esc(label) + "</a>";
    const state = l.full ? T("Die Vollversion ist freigeschaltet: unbegrenzt eigene Einsätze.")
      : Lic.left() ? T("Noch {n} von {m} eigenen Einsätzen frei.", { n: Lic.left(), m: Core.License.FREE }) : T("Die drei freien Einsätze sind verbraucht.");
    return {
      top: '<button class="iconbtn" data-a="home" aria-label="' + esc(T("Zurück")) + '">' + ic("back") + '</button><div class="title"><h1>' + esc(T("Vollversion")) + "</h1></div>",
      main: '<section class="card"><h3>' + esc(state) + "</h3>" +
        (l.full ? "" : "<p>" + esc(T("Mit der Vollversion legen Sie unbegrenzt weitere eigene Einsätze an. Einmaliger Kauf, kein Abo.")) + "</p>") +
        "<p>" + esc(T("Begonnene Einsätze lassen sich immer fertigstellen. Alle bisherigen Berichte bleiben lesbar, teilbar und sicherbar, auch ohne Vollversion.")) + "</p>" +
        (l.full ? "" : (l.price
          ? '<button class="btn block primary" data-a="licbuy"' + (l.busy ? " disabled" : "") + ">" + esc(l.busy === "buy" ? T("Kauf läuft …") : T("Vollversion kaufen · einmalig {p}", { p: l.price })) + "</button>"
          : '<p class="small muted">' + esc(Lic.android() ? T("Der Preis lässt sich gerade nicht laden. Bitte prüfen, ob Google Play auf diesem Gerät eingerichtet und das Internet verbunden ist.") : T("Der Preis lässt sich gerade nicht laden. Bitte die Internetverbindung prüfen.")) + '</p><button class="btn block" data-a="upgrade">' + esc(T("Noch einmal versuchen")) + "</button>")) +
        '<button class="btn block ghost" data-a="licrestore"' + (l.busy ? " disabled" : "") + ">" + esc(l.busy === "restore" ? T("Wird geprüft …") : T("Käufe wiederherstellen")) + "</button>" +
        (l.note ? '<p role="status"><b>' + esc(l.note) + "</b></p>" : "") +
        '<p class="small muted">' + esc(Lic.android() ? T("Der Kauf gilt für Ihr Google-Konto und lässt sich auf Ihren Geräten wiederherstellen. Die Einsätze selbst liegen nur auf diesem Gerät; für ein neues Gerät unter Mehr eine Sicherung speichern.") : T("Der Kauf gilt für Ihre Apple-ID und lässt sich auf Ihren Geräten wiederherstellen. Die Einsätze selbst liegen nur auf diesem Gerät; für ein neues Gerät unter Mehr eine Sicherung speichern.")) + "</p></section>" +
        '<section class="card"><div class="row wrap">' + link(en ? "terms" : "nutzungsbedingungen", T("Nutzungsbedingungen")) + link(en ? "privacy" : "datenschutz", T("Datenschutz")) + "</div></section>" +
        '<button class="btn block ghost" data-a="home">' + esc(T("Zurück zu den Einsätzen")) + "</button>",
      dock: "",
      tabs: "",
    };
  }
  function legalCard() {
    const en = P.lang === "en";
    const l = (file, label) => '<a class="btn ghost" href="rechtliches/' + file + '.html?app">' + esc(label) + "</a>";
    return '<section class="card"><h3>' + esc(T("Hilfe und Rechtliches")) + '</h3><div class="row wrap">' +
      l(en ? "help" : "support", T("Hilfe und Kontakt")) + l(en ? "privacy" : "datenschutz", T("Datenschutz")) + l(en ? "terms" : "nutzungsbedingungen", T("Nutzungsbedingungen")) +
      "</div></section>";
  }

  // Sprache: nur zeigen, wenn es mehr als ein Pack gibt. Namen jeweils in der eigenen Sprache
  function langCard() {
    const ls = Object.keys(PACKS); if (ls.length < 2) return "";
    return '<section class="card"><h3>' + esc(T("Sprache · Language")) + "</h3><div class=\"seg\">" + ls.map((l) => '<button class="toggle" data-a="lang" data-l="' + esc(l) + '" lang="' + esc((window.I18N.LANGS[l] || {}).html || l) + '" aria-pressed="' + (P.lang === l) + '">' + esc((window.I18N.LANGS[l] || { label: l }).label) + "</button>").join("") + "</div>" +
      '<p class="small muted" style="margin:0">' + esc(T("Gilt für Oberfläche, Spracherkennung, Fachbegriffe und Berichte. Schon gespeicherte Einträge bleiben, wie sie sind.")) + "</p></section>";
  }

  // Erweiterung des Betriebs: eigene Artikel und Räume, Favoriten (Stern). Lässt sich als Datei an die anderen Handys geben
  function extCard() {
    const e = S.ext, unit = S.extNew.articleUnit || P.units[0];
    const own = (kind, list) => (list.length ? '<div class="ownlist">' + list.map((a) => '<div class="own"><span>' + esc(a.label) + (a.unit ? ' <small class="muted">' + esc(a.unit) + "</small>" : "") + "</span>" +
      '<button class="iconbtn" data-a="extdel" data-k="' + kind + '" data-id="' + esc(a.id) + '" aria-label="' + esc(T("{x} löschen", { x: a.label })) + '">' + ic("trash") + "</button></div>").join("") + "</div>" : "");
    const favs = (kind, list) => '<details class="favs"><summary>' + esc(T("Favoriten wählen")) + " · " + ((e.fav || {})[kind] || []).filter((id) => list.some((a) => a.id === id)).length + '</summary><div class="toggles">' +
      list.map((a) => '<button class="toggle sm" data-a="extfav" data-k="' + kind + '" data-id="' + esc(a.id) + '" aria-pressed="' + isFav(kind, a.id) + '">' + (isFav(kind, a.id) ? ic("star") : "") + esc(a.label) + "</button>").join("") + "</div></details>";
    return '<section class="card"><div class="section-head"><h3>' + esc(T("Eigene Artikel und {x}", { x: P.labels.places || P.labels.place, xl: (P.labels.places || P.labels.place).toLowerCase() })) + "</h3>" + ics("star", 22) + "</div>" +
      '<p class="small muted" style="margin:0">' + esc(T("Ergänzen die Listen auf diesem Gerät und werden auch beim Sprechen erkannt. Favoriten mit Stern stehen bei der Auswahl ganz oben.")) + "</p>" +
      "<h3>" + esc(T("Artikel")) + "</h3>" + own("article", e.articles) +
      '<div class="newart"><input class="field" data-bind="extNew.article" value="' + esc(S.extNew.article) + '" placeholder="' + esc(T("Bezeichnung wie im Betrieb")) + '" aria-label="' + esc(T("Neuer Artikel")) + '"><button class="btn" data-a="extadd" data-k="article">' + ic("plus") + esc(T("Anlegen")) + "</button></div>" +
      '<div class="toggles" role="group" aria-label="' + esc(T("Einheit")) + '">' + P.units.map((u) => '<button class="toggle sm" data-a="extunit" data-u="' + esc(u) + '" aria-pressed="' + (unit === u) + '">' + esc(u) + "</button>").join("") + "</div>" +
      favs("article", P.articles) +
      "<h3>" + esc(P.labels.places || P.labels.place) + "</h3>" + own("place", e.places) +
      '<div class="newart"><input class="field" data-bind="extNew.place" value="' + esc(S.extNew.place) + '" placeholder="' + esc(T("Neuer {x}", { x: P.labels.place, xl: P.labels.place.toLowerCase() })) + '" aria-label="' + esc(T("Neuer {x}", { x: P.labels.place, xl: P.labels.place.toLowerCase() })) + '"><button class="btn" data-a="extadd" data-k="place">' + ic("plus") + esc(T("Anlegen")) + "</button></div>" +
      favs("place", P.places || []) +
      '<div class="row"><button class="btn" data-a="extexport">' + ic("file") + esc(T("Liste weitergeben")) + '</button><button class="btn ghost" data-a="extimport">' + ic("tray") + esc(T("Liste einspielen")) + "</button></div></section>";
  }

  /* ---------- Bildschirm: Einsatz anlegen ---------- */
  function vNewJob() {
    const n = S.newJob;
    return {
      top: '<button class="iconbtn" data-a="home" aria-label="' + esc(T("Abbrechen")) + '">' + ic("x") + '</button><div class="title"><h1>' + esc(T("{job} anlegen", { job: P.labels.job, jobl: P.labels.job.toLowerCase() })) + "</h1></div>",
      main: '<section class="section"><h3>' + esc(T("Art")) + '</h3><div class="toggles">' + P.jobKinds.map((k) => '<button class="toggle" data-a="njkind" data-k="' + esc(k.id) + '" aria-pressed="' + (n.kind === k.id) + '">' + esc(k.label) + "</button>").join("") + "</div></section>" +
        '<label class="section"><span class="lbl">' + esc(P.labels.customer) + '</span><input class="field" data-bind="nj.name" value="' + esc(n.name) + '" placeholder="' + esc(T("Name")) + '"></label>' +
        '<label class="section"><span class="lbl">' + esc(T("Adresse")) + '</span><input class="field" data-bind="nj.address" value="' + esc(n.address) + '" placeholder="' + esc(T("Straße Nr/Tür, PLZ Ort")) + '"></label>' +
        '<label class="section"><span class="lbl">' + esc(T("Telefon")) + '</span><input class="field" type="tel" data-bind="nj.phone" value="' + esc(n.phone) + '"></label>' +
        '<label class="section"><span class="lbl">' + esc(T("E-Mail (für den Bericht)")) + '</span><input class="field" type="email" inputmode="email" autocomplete="off" data-bind="nj.email" value="' + esc(n.email || "") + '"></label>' +
        ((P.trades || []).length ? '<section class="section"><h3>' + esc(T("Gewerk")) + '</h3><div class="toggles">' + P.trades.map((t) => '<button class="toggle" data-a="njtrade" data-t="' + esc(t.id) + '" aria-pressed="' + (n.trade === t.id) + '"' + mkStyle(t) + ">" + mkIcon(t) + esc(t.label) + "</button>").join("") + "</div></section>" : "") +
        '<section class="section"><h3>' + esc(P.labels.asset) + '</h3><div class="opts">' + P.components.filter((c) => !n.trade || !c.trade || c.trade === n.trade).map((c) => '<button class="opt' + (n.component === c.id ? " cur" : "") + '" data-a="njcomp" data-v="' + esc(c.id) + '">' + esc(c.label) + "</button>").join("") + "</div>" +
        '<input class="field" data-bind="nj.maker" value="' + esc(n.maker) + '" placeholder="' + esc(plateLabel("maker") + " / " + plateLabel("type") + " " + T("(optional)")) + '"></section>' +
        '<section class="section"><h3>' + esc(T("Anliegen")) + "</h3>" + (Speech.available() ? talkBtn("issue", T("Anliegen einsprechen"), true) + '<div class="partial" id="partial"></div>' : "") +
        '<textarea class="say" id="nj-issue" data-bind="nj.issue" placeholder="' + esc(T("Was hat der {who} gemeldet?", { who: P.labels.customer, whol: P.labels.customer.toLowerCase() })) + '">' + esc(n.issue) + "</textarea></section>",
      dock: '<button class="btn primary xl" data-a="njsave">' + ic("check") + esc(T("{job} speichern", { job: P.labels.job, jobl: P.labels.job.toLowerCase() })) + "</button>",
    };
  }

  /* ---------- Rendern ---------- */
  const views = { today: vToday, job: vJob, capture: vCapture, review: vReview, checklist: vChecklist, finish: vFinish, outbox: vOutbox, settings: vSettings, newjob: vNewJob, upgrade: vUpgrade };
  function render() {
    const v = (views[S.view] || vToday)();
    $app.className = (v.dock ? "has-dock" : "") + (v.tabs ? " has-tabs" : "");
    $app.innerHTML = '<header class="top">' + v.top + "</header><main>" + v.main + "</main>" +
      (v.dock || v.tabs ? '<div class="bottom">' + (v.dock ? '<div class="dock">' + v.dock + "</div>" : "") + (v.tabs ? tabBar(v.tabs) : "") + "</div>" : "") +
      vSheet() + vMarkup() + vViewer() + '<div id="toastbox"></div>';
    renderToast(); paintTalk(); markScrolled();
    if (S.view === "finish") initSig();
    if (S.view === "capture") {
      const b = $app.querySelector('.typebar [aria-pressed="true"]'), bar = b && b.parentElement;
      if (bar && b.offsetLeft + b.offsetWidth > bar.clientWidth) bar.scrollLeft = b.previousElementSibling ? b.previousElementSibling.offsetLeft : b.offsetLeft;
    }
    if (S.markup) initMarkup();
  }
  // Leiste unten auf den Hauptseiten: Heute · Postausgang · Mehr
  function tabBar(cur) {
    const waiting = S.outbox.filter((m) => m.state !== "übergeben").length;
    const tab = (id, action, icon, label, count) => '<button data-a="' + action + '"' + (cur === id ? ' aria-current="page"' : "") + ">" + ic(icon) + "<span>" + label + "</span>" +
      (count ? '<i class="count num" aria-label="' + esc(T("{n} warten", { n: count })) + '">' + count + "</i>" : "") + "</button>";
    return '<nav class="tabs" aria-label="' + esc(T("Bereiche")) + '">' + tab("today", "home", "calendar", esc(T("Heute"))) + tab("outbox", "outbox", "tray", esc(T("Postausgang")), waiting) + tab("more", "settings", "more", esc(T("Mehr"))) + "</nav>";
  }
  // Kopfzeile bekommt erst beim Scrollen eine Linie
  function markScrolled() { const t = $app.querySelector(".top"); if (t) t.classList.toggle("scrolled", window.scrollY > 4); }
  window.addEventListener("scroll", markScrolled, { passive: true });
  // Anzeige: Hell, Keller (dunkel), Sonne oder wie am Handy
  let themeSet = false;
  function applyTheme() {
    const t = S.settings.theme || "auto", root = document.documentElement;
    if (t === "auto") { if (themeSet) { root.removeAttribute("data-theme"); themeSet = false; } }
    else { root.setAttribute("data-theme", t); themeSet = true; }
    let m = document.getElementById("tc");
    if (t === "auto") { if (m) m.remove(); return; }
    if (!m) { m = document.createElement("meta"); m.name = "theme-color"; m.id = "tc"; document.head.prepend(m); }
    m.content = getComputedStyle(root).getPropertyValue("--bg").trim() || "#ffffff";
  }
  function renderToast() {
    const b = document.getElementById("toastbox"); if (!b) return;
    b.innerHTML = S.toast ? '<div class="toast" role="status"><span>' + esc(S.toast.text) + "</span>" + (S.toast.undo ? '<button data-a="undo">' + esc(T("Rückgängig")) + "</button>" : "") + "</div>" : "";
  }
  function updateDock() {
    const b = document.getElementById("to-review");
    if (b && S.draft) b.disabled = !(S.draft.text.trim() || S.draft.photos.length/*WEB-ANFANG*/ || (S.draft.audio || []).length/*WEB-ENDE*/);
  }

  /* ---------- Foto markieren ---------- */
  function vMarkup() {
    const m = S.markup; if (!m || !S.draft) return "";
    const p = S.draft.photos[m.i];
    const tool = (t, label, icon) => '<button class="toggle" data-a="mkTool" data-t="' + t + '" aria-pressed="' + (m.tool === t) + '">' + ic(icon) + esc(T(label)) + "</button>";
    return '<div class="overlay" role="dialog" aria-modal="true" aria-label="' + esc(T("Foto markieren")) + '">' +
      '<div class="ov-top"><button class="iconbtn" data-a="mkCancel" aria-label="' + esc(T("Abbrechen")) + '">' + ic("x") + "</button><h2>" + esc(T("Markieren")) + '</h2><span style="flex:1"></span><button class="iconbtn" data-a="mkUndo" aria-label="' + esc(T("Letzten Strich zurück")) + '">' + ic("undo") + "</button></div>" +
      '<div class="ov-stage"><canvas id="mkcanvas"></canvas></div>' +
      '<div class="ov-bar"><div class="toggles">' + tool("pen", "Einkreisen", "pen") + tool("arrow", "Pfeil", "arrow") +
      (p.orig ? '<button class="toggle" data-a="mkReset">' + ic("undo") + esc(T("Original")) + "</button>" : "") + "</div>" +
      '<button class="btn primary xl" data-a="mkSave">' + ic("check") + esc(T("Übernehmen")) + "</button></div></div>";
  }
  let mk = null;
  function initMarkup() {
    const c = document.getElementById("mkcanvas"); if (!c) return;
    const p = S.draft.photos[S.markup.i];
    const img = new Image();
    img.onload = () => {
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      mk = { c, g: c.getContext("2d"), img, lw: Math.max(6, Math.round(Math.max(c.width, c.height) / 110)) };
      sizeMarkup(); drawMarkup();
    };
    img.src = p.data;
    const pos = (e) => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * (c.width / r.width), y: (e.clientY - r.top) * (c.height / r.height) }; };
    let cur = null;
    c.addEventListener("pointerdown", (e) => {
      e.preventDefault(); c.setPointerCapture(e.pointerId);
      const pt = pos(e); cur = S.markup.tool === "arrow" ? { type: "arrow", a: pt, b: pt } : { type: "pen", pts: [pt] };
      S.markup.strokes.push(cur); drawMarkup();
    });
    c.addEventListener("pointermove", (e) => { if (!cur) return; const pt = pos(e); if (cur.type === "arrow") cur.b = pt; else cur.pts.push(pt); drawMarkup(); });
    const end = () => { if (cur && cur.type === "pen" && cur.pts.length < 2) S.markup.strokes.pop(); cur = null; drawMarkup(); };
    c.addEventListener("pointerup", end); c.addEventListener("pointercancel", end);
  }
  // Bild so groß wie möglich, aber ganz sichtbar zwischen Kopfzeile und Werkzeugleiste
  function sizeMarkup() {
    if (!mk || !mk.c.isConnected) return;
    const st = mk.c.parentElement; const sw = st.clientWidth - 16, sh = st.clientHeight - 16;
    const sc = Math.min(sw / mk.c.width, sh / mk.c.height);
    mk.c.style.width = Math.floor(mk.c.width * sc) + "px"; mk.c.style.height = Math.floor(mk.c.height * sc) + "px";
  }
  window.addEventListener("resize", () => { if (S.markup) sizeMarkup(); });
  function drawMarkup() {
    if (!mk || !S.markup) return;
    const { g, img, lw, c } = mk;
    g.drawImage(img, 0, 0, c.width, c.height);
    g.lineCap = "round"; g.lineJoin = "round";
    S.markup.strokes.forEach((st) => {
      // weißer Rand unter Rot, damit die Markierung auf jedem Hintergrund lesbar bleibt
      [["#ffffff", lw + Math.round(lw * 0.6)], ["#e3120b", lw]].forEach(([col, w]) => {
        g.strokeStyle = col; g.fillStyle = col; g.lineWidth = w;
        if (st.type === "pen") {
          g.beginPath(); st.pts.forEach((pt, i) => (i ? g.lineTo(pt.x, pt.y) : g.moveTo(pt.x, pt.y))); g.stroke();
        } else {
          const { a, b } = st; const ang = Math.atan2(b.y - a.y, b.x - a.x); const head = lw * 4;
          g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
          g.beginPath(); g.moveTo(b.x, b.y);
          g.lineTo(b.x - head * Math.cos(ang - 0.45), b.y - head * Math.sin(ang - 0.45));
          g.lineTo(b.x - head * Math.cos(ang + 0.45), b.y - head * Math.sin(ang + 0.45));
          g.closePath(); g.fill(); if (col === "#ffffff") g.stroke();
        }
      });
    });
  }
  function vViewer() {
    const v = S.viewer; if (!v) return "";
    return '<div class="overlay" role="dialog" aria-modal="true" aria-label="' + esc(T("Foto")) + '"><div class="ov-top"><button class="iconbtn" data-a="viewClose" aria-label="' + esc(T("Schließen")) + '">' + ic("x") + "</button><h2>" + esc(v.showOrig ? T("Original") : T("Foto")) + '</h2><span style="flex:1"></span>' +
      (v.orig ? '<button class="toggle" data-a="viewOrig" aria-pressed="' + v.showOrig + '">' + esc(T("Original zeigen")) + "</button>" : "") + '</div><div class="ov-stage"><img alt="' + esc(T("Foto")) + '" src="' + srcOf((v.showOrig ? v.orig : v.src)) + '"></div></div>';
  }

  /* ---------- Unterschrift ---------- */
  function initSig() {
    const c = document.getElementById("sigpad"); if (!c) return;
    const box = c.parentElement; const ratio = window.devicePixelRatio || 1;
    c.width = box.clientWidth * ratio; c.height = box.clientHeight * ratio;
    const g = c.getContext("2d"); g.scale(ratio, ratio); g.lineWidth = 2.6; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#0b1a2a";
    let drawing = false, last = null, dirty = false;
    const pos = (e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    c.addEventListener("pointerdown", (e) => { drawing = true; last = pos(e); c.setPointerCapture(e.pointerId); const l = box.querySelector(".lbl"); if (l) l.hidden = true; });
    c.addEventListener("pointermove", (e) => { if (!drawing) return; const p = pos(e); g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(p.x, p.y); g.stroke(); last = p; dirty = true; });
    const end = () => {
      if (!drawing) return; drawing = false;
      if (dirty) { const j = job(); if (!j.leftAt) j.leftAt = new Date().toISOString(); j.signature = c.toDataURL("image/png"); j.signedAt = new Date().toISOString(); j.sigFor = contentKey(j); save(); }
    };
    c.addEventListener("pointerup", end); c.addEventListener("pointercancel", end);
  }

  /* ---------- Fotos ---------- */
  let photoTarget = null;
  const fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = "image/*"; fileInput.setAttribute("capture", "environment"); fileInput.multiple = true; fileInput.hidden = true; fileInput.id = "file-cap";
  document.body.appendChild(fileInput);
  // vorhandene Fotos: ohne capture öffnet das Handy die Galerie bzw. Dateien
  const galleryInput = document.createElement("input");
  galleryInput.type = "file"; galleryInput.accept = "image/*"; galleryInput.multiple = true; galleryInput.hidden = true; galleryInput.id = "file-gal";
  document.body.appendChild(galleryInput);
  let photoWait = 0;
  const onPhotos = async (input) => {
    const files = Array.from(input.files || []); input.value = ""; photoWait = 0;
    for (const f of files) {
      try {
        const p = await compressImage(f);
        if (photoTarget === "draft" && S.draft) S.draft.photos.push(p);
        if (photoTarget === "asset") { job().asset.photo = p; save(); }
        if (photoTarget && photoTarget.indexOf("check:") === 0) {
          const j = job(), id = photoTarget.slice(6);
          const v = (j.checklist.items[id] = Object.assign({}, j.checklist.items[id])); v.photos = (v.photos || []).concat([p]); save();
        }
      } catch (e) { toast(T("Foto konnte nicht gelesen werden.")); }
    }
    render();
  };
  fileInput.addEventListener("change", () => onPhotos(fileInput));
  // Firmenlogo für den Berichtskopf: auf weißem Grund (PDF ohne Transparenz), höchstens 600 px
  const logoInput = document.createElement("input");
  logoInput.type = "file"; logoInput.accept = "image/*"; logoInput.hidden = true; logoInput.id = "file-logo";
  document.body.appendChild(logoInput);
  logoInput.addEventListener("change", () => {
    const f = (logoInput.files || [])[0]; logoInput.value = ""; if (!f) return;
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      const before = S.settings.logo;
      S.settings.logo = { data: c.toDataURL("image/jpeg", 0.9), w, h };
      save().then((ok) => { if (!ok) { S.settings.logo = before; toast(T("Logo nicht gespeichert. Ist der Speicher des Handys voll?")); } render(); });
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast(T("Foto konnte nicht gelesen werden.")); };
    img.src = url;
  });
  galleryInput.addEventListener("change", () => onPhotos(galleryInput));
  // Kommt nach dem Öffnen der Kamera nichts zurück (Kamera verweigert, abgebrochen), einen Hinweis zeigen statt still nichts zu tun
  window.addEventListener("focus", () => { if (photoWait && Date.now() - photoWait > 600) setTimeout(() => { if (photoWait) { photoWait = 0; toast(T("Kein Foto übernommen. Falls die Kamera nicht aufgeht: Kamera-Zugriff in den Einstellungen des Handys erlauben oder „Aus der Galerie“ wählen.")); } }, 1200); });
  const importInput = document.createElement("input");
  importInput.type = "file"; importInput.accept = "application/json,.json"; importInput.hidden = true;
  document.body.appendChild(importInput);
  importInput.addEventListener("change", async () => {
    const f = importInput.files && importInput.files[0]; importInput.value = ""; if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (d.app === "feldapp-ext" && d.ext) {
        if (d.pack !== P.id) { toast(T("Diese Liste gehört zu einem anderen Pack ({x}).", { x: d.pack })); return; }
        const n = mergeExt(d.ext); applyExt(); await save(); render(); toast(T("Liste eingespielt: {n} neu", { n })); return;
      }
      if (d.app !== "feldapp" || !validBackup(d)) throw new Error("falsches Format");
      if (d.pack !== P.id) { toast(T("Diese Sicherung gehört zu einem anderen Pack ({x}).", { x: d.pack })); return; }
      S.importData = d; render();
    } catch (e) { toast(T("Diese Datei ist keine gültige Sicherung dieser App.")); }
  });
  // Sicherung vor dem Einspielen ganz prüfen: Aufbau, Textfelder, und Fotos, Ton und Unterschrift nur als eingebettete Bilder bzw. Töne
  function validBackup(d) {
    const str = (v) => v == null || typeof v === "string";
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    // Bilder nur als Bild, Ton nur als Ton
    const isImg = (v) => MEDIA.test(v || "") && /^data:image\//.test(v), isAud = (v) => MEDIA.test(v || "") && /^data:audio\//.test(v);
    const media = (m) => m == null || (obj(m) && isImg(m.data) && (m.orig == null || isImg(m.orig)));
    const medias = (l) => l == null || (Array.isArray(l) && l.length <= 500 && l.every(media));
    const audios = (l) => l == null || (Array.isArray(l) && l.length <= 500 && l.every((a) => obj(a) && isAud(a.data)));
    const labelled = (l) => l == null || (Array.isArray(l) && l.every((a) => obj(a) && typeof a.id === "string" && typeof a.label === "string" && str(a.unit)));
    if (!Array.isArray(d.jobs) || d.jobs.length > 5000) return false;
    if (d.outbox != null && !Array.isArray(d.outbox)) return false;
    for (const o of [d.learned, d.usage, d.settings, d.ext]) if (o != null && !obj(o)) return false;
    for (const j of d.jobs) {
      if (!obj(j) || typeof j.id !== "string" || !obj(j.customer) || !Array.isArray(j.entries)) return false;
      if (!["name", "address", "phone", "email"].every((k) => str(j.customer[k]))) return false;
      if (!(j.signature == null || isImg(j.signature))) return false;
      if (!obj(j.asset) || typeof j.asset.label !== "string" || !media(j.asset.photo)) return false;
      if (!["issue", "kind", "trade", "scheduled", "arrivedAt", "leftAt", "departedAt", "closedAt", "signer", "absentReason", "sigFor"].every((k) => str(j[k]))) return false;
      if (j.crew != null && !(Array.isArray(j.crew) && j.crew.every(obj))) return false;
      if (j.checklist != null && (!obj(j.checklist) || !obj(j.checklist.items || {}) || !Object.values(j.checklist.items || {}).every((v) => obj(v) && medias(v.photos)))) return false;
      if (j.frozen != null && (!obj(j.frozen) || !Object.values(j.frozen).every((f) => obj(f) && typeof f.name === "string" && /^data:application\/pdf;[^,]*base64,[A-Za-z0-9+/=]+$/.test(f.data || "") && f.data.split(",")[1].length % 4 === 0))) return false;
      for (const e of j.entries) {
        if (!obj(e) || typeof e.id !== "string" || typeof e.type !== "string" || typeof e.at !== "string" || !str(e.text) || !str(e.status) || !medias(e.photos) || !audios(e.audio)) return false;
        if (!(e.fields == null || (Array.isArray(e.fields) && e.fields.every((f) => obj(f) && typeof f.key === "string")))) return false;
        if (!(e.materials == null || (Array.isArray(e.materials) && e.materials.every((m) => obj(m) && typeof m.label === "string")))) return false;
        if (!(e.route == null || Array.isArray(e.route)) || !(e.log == null || Array.isArray(e.log))) return false;
      }
    }
    const ids = new Set(d.jobs.map((j) => j.id)); if (ids.size !== d.jobs.length) return false;
    // Erweiterung (eigene Artikel und Räume) und Gelerntes: Form prüfen, sonst scheitert später die Erkennung
    const x = d.ext || {};
    if (!labelled(x.articles) || !labelled(x.places) || !(x.fav == null || (obj(x.fav) && Object.values(x.fav).every((v) => Array.isArray(v) && v.every((i) => typeof i === "string"))))) return false;
    if (d.learned != null && !Object.values(d.learned).every((l) => obj(l) && typeof l.kind === "string" && typeof l.id === "string")) return false;
    if (d.usage != null && !Object.values(d.usage).every(obj)) return false;
    if (d.outbox != null && new Set(d.outbox.map((m) => m && m.id)).size !== d.outbox.length) return false;
    const st = d.settings || {};
    if (!(st.logo == null || (obj(st.logo) && typeof st.logo.data === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/]{100,}={0,2}$/.test(st.logo.data) && st.logo.data.length < 1500000 && Number.isInteger(st.logo.w) && Number.isInteger(st.logo.h) && st.logo.w > 0 && st.logo.h > 0 && st.logo.w <= 600 && st.logo.h <= 600))) return false;
    if (!["company", "companyAddress", "companyPhone", "companyUid", "tech", "officeEmail", "stockEmail", "lang"].every((k) => str(st[k])) || !(st.theme == null || ["auto", "light", "dark", "sun"].includes(st.theme))/*WEB-ANFANG*/ || !(st.recordAudio == null || typeof st.recordAudio === "boolean")/*WEB-ENDE*/) return false;
    return d.outbox == null || d.outbox.every((m) => obj(m) && typeof m.id === "string" && str(m.subject) && str(m.body) && str(m.to) && str(m.attach) && (m.docs == null || Array.isArray(m.docs)));
  }
  // Liste eines anderen Handys dazunehmen: Neues anhängen (gleiche Bezeichnung = gleicher Eintrag), Favoriten vereinen
  function mergeExt(x) {
    let n = 0; const map = {};
    [["articles", "article", P.articles], ["places", "place", P.places || []]].forEach(([key, kind, cur]) => {
      (x[key] || []).forEach((it) => {
        const same = cur.find((c) => c.label.toLowerCase() === String(it.label || "").toLowerCase());
        if (same) { map[it.id] = same.id; return; }
        if (!it.label) return;
        S.ext[key].push({ id: it.id, label: it.label, unit: it.unit, syn: it.syn || [String(it.label).toLowerCase()] }); map[it.id] = it.id; n++;
      });
      ((x.fav || {})[kind] || []).forEach((id) => { const real = map[id] || id; const f = (S.ext.fav[kind] = S.ext.fav[kind] || []); if (!f.includes(real)) f.push(real); });
    });
    return n;
  }
  // Foto oder Galerie aus der Erfassung
  function photoDuringTalk(gallery) {
    if (justStarted() || (S.listen && S.listen.hold)) return; // gehaltene Sprechtaste: ein zweiter Finger zählt nicht
    // während des Diktats: erst nur beenden, damit der Schlusstext sicher im Entwurf landet (Kamera bzw. Galerie würden die App
    // sonst in den Hintergrund schicken, bevor er ankommt). Der nächste Tipp öffnet sie – das Handy lässt sie nur direkt aus
    // einem Tipp heraus öffnen, nicht automatisch danach
    if (S.listen && S.listen.target === "draft") { stopListening(); toast(T("Diktat beendet. Für das Foto nochmal tippen.")); return; }
    pickPhoto("draft", gallery);
  }
  function pickPhoto(target, gallery) {
    photoTarget = target; const inp = gallery ? galleryInput : fileInput;
    inp.multiple = target === "draft"; photoWait = gallery ? 0 : Date.now(); inp.click();
  }

  // Abschluss: PDFs einfrieren, Nachrichten einreihen, alles in einem Zug speichern; scheitert etwas, bleibt der Einsatz offen
  async function closeJob(j, undoClose) {
      if (j.absent) { j.signature = null; j.signedAt = null; }
      if (!j.leftAt) j.leftAt = new Date().toISOString();
      j.closedAt = new Date().toISOString();
      const docs = Reports.forJob(j, P);
      // Die unterschriebenen Berichte werden jetzt einmal erzeugt und unverändert aufbewahrt: spätere Änderungen an Name, Betrieb oder Sprache ändern sie nicht mehr
      const frozen = {}; sigFail = false; imgFail = false;
      try { for (const t of docs) { const uri = makePdf(j, t, true); if (!uri) break; frozen[t.id] = { name: pdfName(j, t), data: uri }; } }
      catch (e) { /* z. B. zu wenig Arbeitsspeicher: dann gilt es als nicht erzeugt */ }
      if (!docs.length || Object.keys(frozen).length !== docs.length || sigFail || imgFail) {
        undoClose(); render(); toast(sigFail ? T("Die Unterschrift ließ sich nicht in den Bericht übernehmen. Bitte nochmal unterschreiben lassen.") : imgFail ? T("Ein Foto ließ sich nicht in den Bericht übernehmen. Bitte das Foto prüfen oder neu aufnehmen. Es ist noch nichts abgeschlossen.") : T("Der Bericht konnte nicht erzeugt werden. Es ist noch nichts abgeschlossen.")); return;
      }
      j.frozen = frozen;
      const mats = aggregateMaterials(j.entries); const k = kindOf(j.kind);
      const crew = Times.crew(j, P.crewRoles);
      const crewTxt = crew.length > 1 || crew.some((p) => p.min != null) ? "\n" + T("Personal") + ": " + crew.map((p) => ((p.id === "me" ? S.settings.tech : p.name) || roleLabel(p.role)) + " (" + roleLabel(p.role) + ") " + fmtMin(Times.person(p, j, j.leftAt))).join(", ") : "";
      const extra = docs.filter((t) => t.types).map((t) => Reports.title(j, P, t) + ": " + docSummary(j, t));
      const body = jobHead(j) + "\n\n" + (j.departedAt ? T("Losgefahren") + " " + tFmt(j.departedAt) + " · " + T("Fahrzeit") + " " + dur(j.departedAt, j.arrivedAt) + "\n" : "") + T("Angekommen") + " " + tFmt(j.arrivedAt) + " · " + T("fertig") + " " + tFmt(j.leftAt) + " · " + T("Arbeitszeit") + " " + dur(j.arrivedAt, j.leftAt) + crewTxt +
        (extra.length ? "\n\n" + extra.join("\n") : "") +
        "\n\n" + j.entries.map(entryText).join("\n\n") + (mats.length ? "\n\n" + T("Material gesamt") + ":\n" + mats.map((m) => "• " + fmtQty(m.qty) + " " + m.unit + " " + m.label + (m.open ? " (" + T("zu bestellen") + ")" : "")).join("\n") : "") +
        "\n\n" + (j.absent
          ? T("Ohne Unterschrift ({who} nicht anwesend: {why}). Im Anhang als PDF: {docs}.", { who: P.labels.customer, whol: P.labels.customer.toLowerCase(), why: (j.absentReason || "").trim(), docs: docs.map((t) => Reports.title(j, P, t)).join(", ") })
          : T("Unterschrieben von {who} um {t}. Im Anhang als PDF: {docs}.", { who: j.signer || P.labels.customer, t: tFmt(j.signedAt), docs: docs.map((t) => Reports.title(j, P, t)).join(", ") }));
      queue("buero", k.report + ": " + j.customer.name + " · " + T("zur Verrechnung"), body, j.id, j.id, docs.map((t) => t.id));
      const cust = toCust(j);
      if (cust) queueCustomer(j, k, docs);
      const ok = await save(true);
      if (!ok) { undoClose(); render(); toast(T("Abschluss nicht gespeichert. Ist der Speicher des Handys voll? Es ist noch nichts abgeschlossen.")); return; }
      go("job");
      toast(T("{x} liegt im Postausgang", { x: k.report }) + (cust ? " · " + T("für Büro und {who}", { who: P.labels.customer, whol: P.labels.customer.toLowerCase() }) : ""));
  }
  /* ---------- Teilen, Kopieren, PDF ---------- */
  // App aus dem Store (Capacitor): Teilen über das Teilen-Menü des Handys, Dateien vorher in den Cache schreiben
  const nativeShare = () => { const C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.Share && C.Plugins.Filesystem ? C.Plugins : null; };
  const b64 = (blob) => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = bad; r.readAsDataURL(blob); });
  async function shareAny(d) {
    const N = nativeShare();
    if (!N) return navigator.share(d);
    const files = [];
    // alte Freigabe-Ordner räumt erst der nächste Start: ein noch offenes Mail-Programm braucht seine Datei vielleicht noch
    const dir = "teilen/" + uid();
    for (const f of d.files || []) files.push((await N.Filesystem.writeFile({ path: dir + "/" + f.name, data: await b64(f), directory: "CACHE", recursive: true })).uri);
    try { await N.Share.share(Object.assign({ title: d.title, text: d.text, dialogTitle: d.title }, files.length ? { files } : {})); }
    catch (e) { const a = new Error(e && e.message); a.name = /cancel/i.test(String(e && e.message)) ? "AbortError" : "Error"; throw a; }
  }
  // Kopien, die nur zum Teilen angelegt wurden, und (Android) Originale der Kamera-App wieder entfernen. Fehler sind hier egal
  // liefert false, wenn ein vorhandener Ordner nicht entfernt werden konnte
  async function clearFiles() {
    const N = isNative() && window.Capacitor.Plugins.Filesystem; if (!N) return true;
    const rm = async (path, directory) => {
      try { await N.stat({ path, directory }); } catch (e) { return true; } // nicht vorhanden
      try { await N.rmdir({ path, directory, recursive: true }); return true; } catch (e) { return false; }
    };
    let ok = await rm("teilen", "CACHE");
    // nur Android: Originale der Kamera-App im app-eigenen Bilderordner (auf iOS wäre EXTERNAL der Dokumente-Ordner)
    if (window.Capacitor.getPlatform() === "android") ok = (await rm("Pictures", "EXTERNAL")) && ok;
    return ok;
  }
  function canShare() { return /*WEB-ANFANG*/!window.claude && /*WEB-ENDE*/(!!navigator.share || !!nativeShare()); }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast(T("Text kopiert. In Mail oder WhatsApp einfügen.")); return true; }
    catch (e) { toast(T("Kopieren nicht möglich. Text bitte markieren.")); return false; }
  }
  async function deliverFile(blob, filename, text) {
    try {
/*WEB-ANFANG*/
      if (window.claude && window.claude.use) {
        const dl = await window.claude.use("downloads");
        if (dl) { await dl.save({ filename, data: blob }); toast(T("PDF gespeichert")); return true; }
      }
/*WEB-ENDE*/
      const file = new File([blob], filename, { type: blob.type });
      if (nativeShare() || (navigator.canShare && navigator.canShare({ files: [file] }))) { await shareAny({ files: [file], title: filename, text: text || "" }); return true; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
      return true;
    } catch (e) {
      if (e && (e.name === "AbortError" || e.code === "declined")) return false;
      toast(/\.pdf$/i.test(filename) ? T("PDF konnte nicht gespeichert werden.") : T("Datei konnte nicht gespeichert werden.")); return false;
    }
  }

  // PDF-Bericht aus einer Vorlage des Packs. Der Kern liefert die Bausteine, das Pack Reihenfolge, Titel und Überschriften.
  // Unterschriebener Bericht: die beim Abschluss erzeugte Datei, sonst neu erzeugen
  function pdfFile(j, t) {
    const f = j.frozen && j.frozen[t.id];
    if (f && /^data:application\/pdf;[^,]*base64,/.test(f.data)) {
      let bin; try { bin = atob(f.data.split(",")[1]); } catch (e) { return null; }
      const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      return { blob: new Blob([u], { type: "application/pdf" }), name: f.name };
    }
    // abgeschlossener Einsatz ohne aufbewahrtes PDF: nicht neu erzeugen, das wäre nicht mehr das Unterschriebene
    if (j.closedAt && j.frozen) return null;
    const blob = makePdf(j, t); return blob ? { blob, name: pdfName(j, t) } : null;
  }
  let sigFail = false, imgFail = false;
  function makePdf(j, tpl, asUri) {
    tpl = tpl || Reports.forJob(j, P)[0];
    const J = window.jspdf && window.jspdf.jsPDF;
    if (!J) { toast(T("PDF-Baustein fehlt. Bitte die App einmal schließen und neu öffnen.")); return null; }
    const doc = new J({ unit: "mm", format: "a4" });
    const W = 210, M = 16, CW = W - 2 * M; let y = M;
    const title = Reports.title(j, P, tpl), heads = tpl.heads || {};
    const entries = Reports.entries(j, tpl);
    const now = new Date().toISOString();
    const crew = Times.crew(j, P.crewRoles);
    const realName = (p) => (p.id === "me" ? S.settings.tech : p.name) || "";
    const crewName = (p) => realName(p) || roleLabel(p.role);
    const crewLine = (p) => realName(p) ? realName(p) + " (" + roleLabel(p.role) + ")" : roleLabel(p.role);
    const stLabel = (e) => (e.status === "offen" ? T("offen") : T("erledigt"));
    const H = T("Std.");
    const need = (h) => { if (y + h > 297 - M) { doc.addPage(); y = M; } };
    const INK = "#14181f", MUTED = "#535b68";
    const css = getComputedStyle(document.documentElement);
    const brandA = css.getPropertyValue("--brand-a").trim() || INK, brandB = css.getPropertyValue("--brand-b").trim() || MUTED;
    const txt = (s, size, bold, color, width) => {
      doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size || 10); doc.setTextColor(color || INK);
      // zeilenweise, damit auch ein sehr langer Absatz auf der nächsten Seite weitergeht statt unten abgeschnitten zu werden
      const lines = doc.splitTextToSize(String(s), width || CW), lh = (size || 10) * 0.42;
      lines.forEach((l) => { need(lh + 1); doc.text(l, M, y + (size || 10) * 0.35); y += lh; }); y += 1.5;
    };
    const rule = () => { need(4); doc.setDrawColor("#d5dae2"); doc.line(M, y, W - M, y); y += 4; };
    const kv = (pairs) => pairs.forEach(([a, b]) => { need(6); doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(MUTED); doc.text(a, M, y + 3.5); doc.setTextColor(INK); doc.splitTextToSize(String(b), CW - 45).forEach((l, i) => { if (i) need(4.3); doc.setTextColor(INK); doc.text(l, M + 45, y + 3.5); y += 4.3; }); y += 1.2; });
    const h2 = (s) => { rule(); need(14); txt(s, 13, true); };
    // Belegfotos klein in einer Reihe (z. B. zu einem Checklisten-Punkt), Seitenverhältnis bleibt
    const imgRow = (list) => {
      if (!list || !list.length) return;
      const BH = 30, BW = 44, gap = 3; let x = M + 6;
      need(BH + gap);
      list.forEach((p) => {
        const r = p.w && p.h ? p.h / p.w : 0.75; let w = BW, h = BW * r; if (h > BH) { h = BH; w = BH / r; }
        if (x + w > W - M) { y += BH + gap; x = M + 6; need(BH + gap); }
        try { doc.addImage(p.data, "JPEG", x, y, w, h); } catch (e) { imgFail = true; }
        x += w + gap;
      });
      y += BH + gap;
    };
    // Tabelle mit Kopfzeile; Zeilen brechen um, auf einer neuen Seite kommt die Kopfzeile wieder
    const table = (cols, rows) => {
      const sum = cols.reduce((a, c) => a + (c.w || 1), 0), ws = cols.map((c) => ((c.w || 1) / sum) * CW);
      const row = (cells, head) => {
        doc.setFont("helvetica", head ? "bold" : "normal"); doc.setFontSize(9);
        const lines = cells.map((c, i) => doc.splitTextToSize(String(c == null ? "" : c), ws[i] - 2));
        const h = Math.max(...lines.map((l) => l.length)) * 3.8 + 2.6;
        if (y + h > 297 - M) { doc.addPage(); y = M; if (!head) row(cols.map((c) => c.label), true); }
        doc.setFont("helvetica", head ? "bold" : "normal"); doc.setFontSize(9); doc.setTextColor(head ? MUTED : INK);
        let x = M; lines.forEach((l, i) => { doc.text(l, x + 1, y + 3.7); x += ws[i]; });
        y += h; doc.setDrawColor(head ? INK : "#d5dae2"); doc.line(M, y, W - M, y);
      };
      row(cols.map((c) => c.label), true);
      rows.forEach((r) => row(r));
      y += 3;
    };
    const entryBlock = (e) => {
      const t = typeOf(e.type);
      need(12); txt(tFmt(e.at) + "  " + t.label + (e.component ? " · " + e.component.label : "") + (e.place ? " · " + e.place.label : "") + "  [" + stLabel(e) + "]", 10.5, true);
      e.fields.forEach((f) => txt("    " + f.label + ": " + f.value + (f.unit ? " " + f.unit : ""), 10));
      const h = Reports.hours(e); const pers = e.fields.find((f) => f.key === "personen");
      if (h > 0 && pers && toNum(pers.value) > 1) txt("    = " + fmtH(h) + " " + H, 10, true);
      e.materials.forEach((m) => txt("    " + T("Material") + ": " + fmtQty(m.qty) + " " + m.unit + " " + m.label, 10));
      if (e.text) txt("    " + quote(e.text.trim()), 9.5, false, MUTED);
/*WEB-ANFANG*/
      if ((e.audio || []).length) txt("    " + T("Sprachaufnahme liegt vor ({x})", { x: e.audio.map((a) => mmss(a.ms)).join(", ") }), 9, false, MUTED);
/*WEB-ENDE*/
      if ((e.log || []).length > 1) txt("    " + T("Verlauf") + ": " + e.log.map((l) => T(l.s) + " " + dShort(l.at) + " " + tFmt(l.at)).join(T(", dann ")), 9, false, MUTED);
      y += 1.5;
    };
    const sec = {
      head() {
        // Kopfleiste in den zwei Markenfarben
        doc.setFillColor(brandA); doc.rect(0, 0, W * 0.62, 4, "F"); doc.setFillColor(brandB); doc.rect(W * 0.62, 0, W * 0.38, 4, "F");
        y = 12;
        // Firmenlogo oben rechts (höchstens 44 × 18 mm), daneben Name und Angaben des Betriebs
        const lg = S.settings.logo; let logoH = 0, logoW = 0;
        if (lg && lg.data && lg.w > 0 && lg.h > 0) {
          const k = Math.min(44 / lg.w, 18 / lg.h), lw = lg.w * k, lh = lg.h * k;
          try { doc.addImage(lg.data, "JPEG", W - M - lw, 8, lw, lh); logoH = lh; logoW = lw; } catch (e) { /* Logo nicht lesbar: Bericht ohne Logo */ }
        }
        // neben dem Logo ist die Textspalte schmaler: ein langer Firmenname bricht um, statt über das Logo zu laufen (Codex, Lauf 7b)
        const headW = logoW ? CW - logoW - 6 : CW;
        txt(S.settings.company || P.labels.company, 10, true, MUTED, headW);
        const firm = [S.settings.companyAddress, S.settings.companyPhone, S.settings.companyUid].map((v) => (v || "").trim()).filter(Boolean).join(" · ");
        if (firm) txt(firm, 8.5, false, MUTED, headW);
        if (logoH && y < 8 + logoH + 2) y = 8 + logoH + 2;
        if (j.demo) txt(T("BEISPIEL – kein echter Einsatz"), 10, true);
        txt(title, 20, true); txt(dShort(j.arrivedAt || j.scheduled) + (S.settings.tech ? " · " + leadRole() + ": " + S.settings.tech : ""), 10, false, MUTED); rule();
        kv([[P.labels.customer, j.customer.name], [T("Adresse"), j.customer.address], [T("Telefon"), j.customer.phone || "–"], [P.labels.asset, assetLine(j.asset)]]
          .concat(assetExtras(j.asset).map((f) => [f.label, f.value + (f.unit ? " " + f.unit : "")])).concat([[T("Anliegen"), j.issue || "–"]]));
      },
      times() {
        kv([...(j.departedAt ? [[T("Losgefahren"), tFmt(j.departedAt)], [T("Fahrzeit"), dur(j.departedAt, j.arrivedAt)]] : []),
          [T("Angekommen"), tFmt(j.arrivedAt)], [T("Arbeit fertig"), tFmt(j.leftAt)], [T("Arbeitszeit"), dur(j.arrivedAt, j.leftAt)]]);
        // mehrere Personen oder angepasste Zeiten: Zeit pro Person und Summe
        if (crew.length > 1 || crew.some((p) => p.min != null)) {
          kv(crew.map((p) => [crewName(p), fmtMin(Times.person(p, j, j.leftAt || now)) + (realName(p) ? "  (" + roleLabel(p.role) + ")" : "")]));
          if (crew.length > 1) kv([[T("Personal gesamt"), fmtMin(crew.reduce((a, p) => a + Times.person(p, j, j.leftAt || now), 0))]]);
        }
      },
      crew() { h2(heads.crew || T("Personal")); txt(crew.map(crewLine).join(", "), 10); },
      entries() { h2(heads.entries || T("Einträge")); entries.forEach(entryBlock); if (!entries.length) txt(T("Keine Einträge."), 10, false, MUTED); },
      hours() { const tot = entries.reduce((a, e) => a + Reports.hours(e), 0); rule(); txt((heads.hours || T("Stunden gesamt")) + ": " + fmtH(tot) + " " + H, 12, true); },
      materials() { const mats = aggregateMaterials(entries); if (!mats.length) return; h2(T("Material")); mats.forEach((m) => txt(fmtQty(m.qty) + " " + m.unit + "   " + m.label + (m.open ? "  (" + T("zu bestellen") + ")" : ""), 10)); },
      checklist() {
        if (!j.checklist) return;
        const cl = P.checklists.find((c) => c.id === j.checklist.id); if (!cl) return;
        h2(cl.label);
        cl.items.forEach((x) => {
          const v = j.checklist.items[x.id] || {};
          txt((v.s === "ok" ? "[" + T("ok") + "]   " : v.s === "bad" ? "[" + T("MANGEL") + "] " : v.s === "na" ? "[" + T("entf.") + "] " : "[ – ]   ") + x.label + (v.v ? ": " + v.v + " " + (x.unit || "") : "") +
            (x.photo && (v.s === "ok" || v.s === "bad") && !(v.photos || []).length ? "  (" + T("Foto fehlt") + ")" : ""), 10);
          imgRow(v.photos);
        });
      },
      defects() {
        const list = Reports.defects(j, P, tpl);
        h2(heads.defects || title);
        list.forEach((d, i) => {
          if (d.e) {
            const e = d.e, where = [e.component && e.component.label, e.place && e.place.label].filter(Boolean).join(" · ");
            need(12); txt((i + 1) + ". " + (where || typeOf(e.type).label) + "  [" + stLabel(e) + "]", 10.5, true);
            if (e.text) txt("    " + quote(e.text.trim()), 10);
            e.fields.forEach((f) => txt("    " + f.label + ": " + f.value + (f.unit ? " " + f.unit : ""), 10));
            txt("    " + T("festgestellt") + " " + dShort(e.at) + " " + tFmt(e.at) + (e.photos.length ? " · " + T("Fotos") + ": " + e.photos.length : ""), 9, false, MUTED);
          } else {
            const cl = P.checklists.find((c) => c.id === j.checklist.id);
            need(10); txt((i + 1) + ". " + d.check.label + (d.v.v ? ": " + d.v.v + " " + (d.check.unit || "") : ""), 10.5, true);
            txt("    " + T("laut {x}", { x: cl.label }), 9, false, MUTED);
            imgRow(d.v.photos);
          }
          y += 1.5;
        });
        if (!list.length) txt(T("Keine."), 10, false, MUTED);
      },
      photos() {
        const photos = []; entries.forEach((e) => e.photos.forEach((p) => photos.push(p))); if (j.asset.photo && !tpl.types) photos.unshift(j.asset.photo);
        if (!photos.length) return;
        const cols = 3, gap = 4, pw = (CW - gap * (cols - 1)) / cols;
        const fitH = (p) => Math.min(70, pw * (p.h / p.w));
        const rowH = (start) => Math.max(...photos.slice(start - (start % cols), start - (start % cols) + cols).map(fitH));
        need(4 + 8 + rowH(0) + gap); rule(); txt(T("Fotos"), 13, true);
        photos.forEach((p, i) => {
          // Seitenverhältnis behalten: in ein Feld pw x 70 mm einpassen
          const boxH = 70, ratio = p.h / p.w;
          const w = ratio * pw > boxH ? boxH / ratio : pw, h = w * ratio;
          if (i % cols === 0) need(rowH(i) + gap);
          const x = M + (i % cols) * (pw + gap) + (pw - w) / 2;
          try { doc.addImage(p.data, "JPEG", x, y, w, h); } catch (e) { imgFail = true; }
          if (i % cols === cols - 1 || i === photos.length - 1) y += rowH(i - (i % cols)) + gap;
        });
      },
      // Eine Zeile je Eintrag, Spalten aus der Vorlage (nr, component, place, time oder Felder der Eintragsart)
      table() {
        const cols = (tpl.columns || []).map((c) => Object.assign({}, c, { label: c.label || (c.key === "nr" ? T("Nr.") : c.key === "component" ? T("Bauteil") : c.key === "place" ? P.labels.place : c.key === "time" ? T("Uhrzeit") : fieldDef(c.key).label) }));
        const cell = (e, i, c) => {
          if (c.key === "nr") return String(i + 1);
          if (c.key === "component") return [e.component && e.component.label, e.place && e.place.label].filter(Boolean).join(" · ") || "–";
          if (c.key === "place") return e.place ? e.place.label : "–";
          if (c.key === "time") return tFmt(e.at);
          const f = e.fields.find((x) => x.key === c.key);
          return f && String(f.value).trim() ? f.value + (f.unit ? " " + f.unit : "") : "–";
        };
        h2(heads.table || title);
        if (!entries.length) { txt(T("Keine."), 10, false, MUTED); return; }
        table(cols, entries.map((e, i) => cols.map((c) => cell(e, i, c))));
      },
      // Gesprochene Notizen zu den Tabellenzeilen
      notes() {
        const list = entries.map((e, i) => ({ e, i })).filter((x) => (x.e.text || "").trim());
        if (!list.length) return;
        h2(heads.notes || T("Notizen"));
        list.forEach(({ e, i }) => { txt((i + 1) + ".  " + tFmt(e.at) + (e.by ? " · " + e.by : "") + "  [" + stLabel(e) + "]", 10, true); txt("    " + quote(e.text.trim()), 10); y += 1; });
      },
      signature() {
        rule(); need(56);
        if (tpl.confirm) txt(tpl.confirm, 9.5, false, MUTED);
        txt(T("Unterschrift {who}", { who: P.labels.customer }), 11, true);
        if (j.absent) { txt(T("{who} nicht anwesend – ohne Bestätigung.", { who: P.labels.customer, whol: P.labels.customer.toLowerCase() }), 10.5, true); if (j.absentReason) txt(T("Grund") + ": " + j.absentReason, 9.5, false, MUTED); return; }
        // vor dem Abschluss nur eine Unterschrift, die genau zu diesem Inhalt gehört
        // ein abgeschlossener Bericht ohne eingefrorenes Original (z. B. aus einer Sicherung) wird neu erzeugt: auch dann nur mit nachweislich passendem Inhalt (Codex, Läufe 7c und 7d)
        const sigOk = j.signature && !!j.sigFor && j.sigFor === contentKey(j);
        if (j.signature && !sigOk && j.closedAt) txt(T("Die Unterschrift gehört zu einer früheren Fassung dieses Berichts und wird hier nicht gezeigt."), 9.5, false, MUTED);
        if (sigOk) { try { doc.addImage(j.signature, "PNG", M, y, 80, 30); } catch (e) { sigFail = true; } y += 31; }
        else y += 20;
        doc.setDrawColor(INK); doc.line(M, y, M + 80, y); y += 4;
        txt((j.signer || "") + (sigOk && j.signedAt ? " · " + dShort(j.signedAt) + " " + tFmt(j.signedAt) : ""), 9.5, false, MUTED);
      },
    };
    Reports.sections(j, P, tpl).forEach((id) => { if (sec[id]) sec[id](); });
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(MUTED); doc.text((j.closedAt ? "" : T("ENTWURF – noch nicht abgeschlossen") + " · ") + title + " · " + j.customer.name + " · " + T("Erstellt mit {x}", { x: brandName() }) + " · " + T("Seite {i}/{n}", { i, n }), M, 297 - 8); }
    return asUri ? doc.output("datauristring") : doc.output("blob");
  }
  // Excel in Österreich/Deutschland erwartet „;“, im englischen Raum „,“
  const csvSep = () => (fmtNum(1.5).indexOf(",") >= 0 ? ";" : ",");
  const tplById = (id) => (P.reports || []).find((r) => r.id === id) || null;
  const ascii = (s) => String(s).replace(/[äöüÄÖÜß]/g, (c) => ({ ä: "ae", ö: "oe", ü: "ue", Ä: "Ae", Ö: "Oe", Ü: "Ue", ß: "ss" }[c])).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function pdfName(j, tpl) { return ascii(Reports.title(j, P, tpl || Reports.forJob(j, P)[0]) + "_" + j.customer.name + "_" + dShort(j.arrivedAt || j.scheduled)).replace(/[^\w.-]+/g, "_").replace(/_+/g, "_") + ".pdf"; }

  /* ---------- Aktionen ---------- */
  let undoFn = null;
  const A = {
    home: () => go("today"),
    open: (el) => go("job", { jobId: el.dataset.id, entryFilter: "all" }),
    backjob: () => { save(); go("job"); },
    outbox: () => go("outbox"),
    settings: () => go("settings", { confirmReset: false }),
    capture: (el) => {
      const j = S.jobs.find((x) => x.id === (el.dataset.id || S.jobId));
      const type = el.dataset.type || kindOf(j.kind).firstEntry || P.entryTypes[0].id;
      go("capture", { jobId: j.id, draft: { type, photos: [], text: "", jobId: j.id } });
      // gleich loslegen: Diktat läuft bis zum nächsten Tipp auf das Mikrofon oder „Weiter“; Foto öffnet die Kamera
      if (el.dataset.start === "talk" && !startListening("draft")) { const ta = document.getElementById("say"); if (ta) { ta.focus(); toast(T("Mikrofon-Taste der Tastatur antippen und reden.")); } }
      else if (el.dataset.start === "photo") pickPhoto("draft");
    },
    settype: (el) => { S.draft.type = el.dataset.type; render(); },
    photo: () => photoDuringTalk(false),
    gallery: () => photoDuringTalk(true),
    assetphoto: () => pickPhoto("asset"),
    plate: () => {
      const a = job().asset, vals = {};
      if (a.plate) a.plate.fields.forEach((f) => { vals[f.key] = f.value; });
      else {
        readPlate(a.maker || "", P).forEach((f) => { if (f.key === "maker" || f.key === "type") vals[f.key] = f.value; });
        if (!vals.maker && !vals.type && a.maker) vals.type = a.maker;
        if (a.year) vals.year = a.year;
      }
      // gespeicherten Freitext mitladen: unverändertes Übernehmen darf ihn nicht löschen
      // „base“: schon gespeicherter Text wird nicht neu gelesen, sonst überschriebe er von Hand korrigierte Felder
      const base = (a.plate && a.plate.text) || "";
      // gespeicherte Angaben: wird der alte Text bearbeitet statt ergänzt, überschreibt er sie nicht
      // Altdaten ohne Löschvermerk: der gespeicherte Feldstand gilt für alle Felder
      const saved = {}; if (a.plate) { a.plate.fields.forEach((f) => { saved[f.key] = true; }); (a.plate.cleared || plateFields().map((f) => f.key)).forEach((k) => { saved[k] = true; }); }
      S.plate = { text: base, base, saved, vals, hit: {}, manual: {} }; S.sheet = { kind: "plate" }; render();
    },
    platesave: () => {
      const a = job().asset, pl = S.plate; if (!pl) return;
      if (S.listen && S.listen.target === "plate") { S.afterStop = () => { if (S.plate === pl) A.platesave(); }; stopListening(); return; }
      const fields = plateFields().map((f) => ({ key: f.key, label: f.label, value: String(pl.vals[f.key] || "").trim(), unit: f.unit || "" })).filter((f) => f.value);
      const g = (k) => (fields.find((f) => f.key === k) || {}).value || "";
      // bewusst geleerte Angaben merken: erneutes Lesen des alten Texts füllt sie nicht wieder
      const cleared = plateFields().map((f) => f.key).filter((k) => !g(k) && ((pl.saved || {})[k] || pl.hit[k] || pl.manual[k]));
      a.plate = { at: new Date().toISOString(), by: S.settings.tech || "", text: (pl.text || "").trim(), fields, cleared };
      a.maker = [g("maker"), g("type")].filter(Boolean).join(" "); // auch bewusst geleert
      a.year = g("year"); // auch bewusst geleert
      stopListening(); S.plate = null; S.sheet = null; save(); render();
      toast(T("{x} übernommen", { x: P.labels.assetPhoto }));
    },
    delphoto: (el) => {
      const i = +el.dataset.i; const [p] = S.draft.photos.splice(i, 1); render();
      undoFn = () => { S.draft.photos.splice(i, 0, p); render(); }; toast(T("Foto entfernt"), true);
    },
    backcapture: () => go("capture"),
    // Entscheidung nach Textänderung trotz Korrekturen (siehe rereadDraft)
    rereadfresh: () => { const d = S.draft; freshRev(d); d.revFor = d.text + "\u0000" + d.type; S.sheet = null; render(); },
    rereadkeep: () => { const d = S.draft; d.revKept = true; d.revFor = d.text + "\u0000" + d.type; S.sheet = null; render(); },
    review: () => {
      const d = S.draft;
      if (justStarted() || (S.listen && S.listen.hold)) return;
      if (S.listen && S.listen.target === "draft") { S.reviewAfter = true; stopListening(); return; }
      if (!hasContent(d)) { updateDock(); return; }
      // Text unverändert: die Korrekturen aus der Prüfung bleiben; sonst neu lesen
      if (!(d.rev && d.revFor === d.text + "\u0000" + d.type)) {
        const [oldText, oldType] = d.revFor ? String(d.revFor).split("\u0000") : [d.text, d.type];
        if (rereadDraft(d, oldText, oldType)) { go("review"); S.sheet = { kind: "reread" }; render(); return; }
        d.revFor = d.text + "\u0000" + d.type;
      }
      go("review");
    },
    sheet: (el) => {
      const kind = el.dataset.kind;
      S.sheet = { kind, i: el.dataset.i != null ? +el.dataset.i : null };
      if (kind === "addmaterial") S.sheet.tmp = { id: null, label: "", qty: 1, unit: P.units[0], sure: true, raw: "" };
      render();
    },
    closesheet: (el, ev) => {
      if (ev && ev.target.closest("[data-stop]") && el.classList.contains("sheet-back")) return;
      // „Fertig“ während eines Feld-/Material-Diktats: erst den Schlusswert abwarten und anwenden, dann schließen
      if (S.listen && S.listen.target === "field" && S.sheet) { const sh = S.sheet, inp = document.getElementById("fv"), f0 = sh.kind === "field" && S.draft.rev.fields[sh.i]; if (inp && f0) f0.value = inp.value.trim(); S.afterStop = () => { if (S.sheet === sh) A.closesheet(null); }; stopListening(); return; }
      stopListening();
      if (S.sheet && S.sheet.kind === "plate") S.plate = null;
      if (S.sheet && S.sheet.kind === "addmaterial" && S.sheet.tmp.id) S.draft.rev.materials.push(S.sheet.tmp);
      if (S.sheet && S.sheet.kind === "field") { const inp = document.getElementById("fv"); if (inp) { S.draft.rev.fields[S.sheet.i].value = inp.value; } }
      S.sheet = null; render();
    },
    pick: (el) => {
      if (S.listen && S.listen.target === "field") stopListening(); // von Hand gewählt: ein laufendes Diktat beenden (Anzeige verschwindet mit dem Dialog)
      const sh = S.sheet, r = S.draft.rev;
      if (sh.kind === "type" && el.dataset.v !== S.draft.type) {
        // andere Art: Felder, Status und Weiterleitung hängen an der Art und werden neu gelesen; Bauteil, Raum, Material bleiben
        const d = S.draft, oldType = d.type, lastText = d.revFor ? String(d.revFor).split("\u0000")[0] : d.text;
        d.type = el.dataset.v;
        // Text seit der letzten Prüfung geändert und noch nicht entschieden: erst die Rückfrage, nichts ergänzen
        if (lastText !== d.text && revEdited(d)) { S.sheet = { kind: "reread" }; render(); return; }
        rereadDraft(d, d.text, oldType);
        d.revFor = d.text + "\u0000" + d.type;
      }
      if (sh.kind === "component") {
        const c = comp(el.dataset.v);
        if (r.component && r.component.raw && r.component.id !== c.id) learn(r.component.raw, "component", c.id, c.label);
        r.component = { id: c.id, label: c.label, sure: true, raw: r.component ? r.component.raw : "" };
      }
      if (sh.kind === "place") {
        const c = placeById(el.dataset.v);
        if (!c) r.place = null;
        else {
          if (r.place && r.place.raw && r.place.id !== c.id) learn(r.place.raw, "place", c.id, c.label);
          r.place = { id: c.id, label: c.label, sure: true, raw: r.place ? r.place.raw : "" };
        }
      }
      S.sheet = null; render();
    },
    savefield: () => {
      const sh = S.sheet; if (!sh || sh.kind !== "field") return;
      if (S.listen && S.listen.target === "field") {
        // sichtbaren (ggf. getippten) Wert sichern; ein eindeutiger Schlusswert ersetzt ihn, sonst bleibt er im offenen Dialog
        const inp = document.getElementById("fv"), f0 = S.draft.rev.fields[sh.i]; if (inp && f0) f0.value = inp.value.trim();
        S.afterStop = () => {
          if (S.sheet !== sh) return;
          if (sh.heard && !sh.unclear) return A.savefield();
          if (!sh.heard) toast(T("Nichts gehört. Bitte prüfen."));
          render(); // unklar oder nichts gehört: Dialog bleibt offen, Bestätigen erst nach erneutem Tipp
        };
        stopListening(); return; }
      const f = S.draft.rev.fields[S.sheet.i]; f.value = document.getElementById("fv").value.trim(); f.sure = true; S.sheet = null; render(); },
    fpreset: (el) => {
      const r = S.draft.rev, f = r.fields[S.sheet.i]; f.value = el.dataset.v; f.sure = true;
      // eine Auswahl mit Status (Pack: options[].status) setzt den Status wie beim Sprechen
      const o = (fieldDef(f.key).options || []).find((x) => x.value === f.value);
      if (o && o.status) r.status = o.status;
      stopListening(); S.sheet = null; render();
    },
    funit: (el) => { const f = S.draft.rev.fields[S.sheet.i]; const inp = document.getElementById("fv"); if (inp) f.value = inp.value; S.sheet.typed = null; f.unit = el.dataset.u; render(); },
    delfield: () => { stopListening(); const r = S.draft.rev, [g] = r.fields.splice(S.sheet.i, 1); if (g) (r.removed = r.removed || []).push(g.key); S.sheet = null; render(); },
    addfield: (el) => {
      const key = el.dataset.k;
      const m = fieldDef(key);
      S.draft.rev.fields.push({ key: m.key, label: m.label, value: "", unit: m.unit || "", sure: true, raw: "" }); if (S.draft.rev.removed) S.draft.rev.removed = S.draft.rev.removed.filter((k) => k !== m.key);
      S.sheet = { kind: "field", i: S.draft.rev.fields.length - 1 }; render();
      // Tastatur nur, wenn es keine Auswahl zum Antippen gibt
      if (!m.options && !m.presets) setTimeout(() => { const i = document.getElementById("fv"); if (i) i.focus(); }, 50);
    },
    qty: (el) => { const m = curMat(); m.qty = Math.max(0, Math.round((Number(m.qty) + Number(el.dataset.d)) * 100) / 100); m.sure = true; render(); },
    qtyset: (el) => { const m = curMat(); m.qty = +el.dataset.q; m.sure = true; render(); },
    unit: (el) => { const m = curMat(); m.unit = el.dataset.u; render(); },
    pickart: (el) => {
      const m = curMat(); const a = P.articles.find((x) => x.id === el.dataset.v);
      if (m.raw && m.id && m.id !== a.id) learn(m.raw, "article", a.id, a.label);
      Object.assign(m, { id: a.id, label: a.label, unit: m.id ? m.unit : a.unit, sure: true }); render();
    },
    newart: () => {
      const label = (S.extNew.article || "").trim(); if (!label) { toast(T("Bitte zuerst den Artikel eintragen.")); return; }
      const m = curMat();
      let a = P.articles.find((x) => x.label.toLowerCase() === label.toLowerCase());
      if (!a) { a = { id: "own-" + uid(), label, unit: m.unit || P.units[0], syn: [label.toLowerCase()] }; S.ext.articles.push(a); applyExt(); toast(T("{x} ist jetzt in der Artikelliste", { x: quote(label) })); }
      if (m.raw && m.id && m.id !== a.id) learn(m.raw, "article", a.id, a.label);
      Object.assign(m, { id: a.id, label: a.label, unit: m.unit || a.unit, sure: true });
      S.extNew.article = ""; save(); render();
    },
    delmaterial: () => { stopListening(); const r = S.draft.rev, [g] = r.materials.splice(S.sheet.i, 1); S.sheet = null; render(); },
    setstatus: (el) => { S.draft.rev.status = el.dataset.s; render(); },
    route: (el) => { const r = S.draft.rev.route, id = el.dataset.r; const i = r.indexOf(id); if (i >= 0) r.splice(i, 1); else r.push(id); render(); },
    saveentry: () => {
      const d = S.draft, r = d.rev, j = job();
      if (S.closing) return;
      // nach der Prüfung kam noch Text dazu (spätes Diktat): erst neu prüfen, sonst passen Text und Felder nicht zusammen
      if (!r || d.revFor !== d.text + "\u0000" + d.type) { A.review(); toast(T("Der Text hat sich noch geändert. Bitte die Angaben nochmal prüfen.")); return; }
      const outBefore = S.outbox.slice(), firstArrive = !j.arrivedAt, useBefore = JSON.stringify(S.usage);
      const anyField = r && (r.component || (r.materials || []).length || (r.fields || []).some((f) => f && f.value != null && String(f.value).trim()));
      if (!hasContent(d) && !anyField) { toast(T("Noch nichts erfasst. Bitte sprechen, schreiben oder ein Foto aufnehmen.")); go("capture"); return; }
      const miss = missingReq(d);
      if (miss.length) {
        const lab = (k) => (k === "material" ? T("Material") : fieldDef(k).label);
        toast(T("Bitte noch eintragen: {x}", { x: miss.map(lab).join(", ") })); render(); return;
      }
      const now = new Date().toISOString();
      const e = { id: uid(), at: now, by: S.settings.tech || "", type: d.type, photos: d.photos, /*WEB-ANFANG*/audio: d.audio || [], /*WEB-ENDE*/text: d.text, component: r.component, place: r.place || null, fields: fieldOrder(typeOf(d.type), r.fields), materials: r.materials, status: r.status, route: r.route.slice(), log: [{ at: now, s: r.status, by: S.settings.tech || "" }] };
      j.entries.push(e);
      countUse("component", r.component && r.component.id); countUse("place", r.place && r.place.id);
      r.materials.forEach((m) => countUse("article", m.id));
      if (!j.arrivedAt) j.arrivedAt = e.at;
      r.route.forEach((to) => {
        const subj = (to === "lager" ? T("Materialbedarf") : typeOf(e.type).label) + ": " + j.customer.name;
        let body = jobHead(j) + "\n\n" + entryText(e);
        if (to === "lager" && e.materials.length) body = T("Bitte bestellen / herrichten für {x}:", { x: j.customer.name }) + "\n" + e.materials.map((m) => "• " + fmtQty(m.qty) + " " + m.unit + " " + m.label).join("\n") + "\n\n" + jobHead(j) + (e.text ? "\n\n" + T("Notiz {x}", { x: leadRole() }) + ": " + quote(e.text.trim()) : "");
        queue(to, subj, body, j.id);
      });
      S.closing = true;
      const dropWork = !!S.workRef; // gesicherter Entwurf dieses Eintrags: zusammen mit dem Eintrag löschen, sonst käme er nach einem Absturz wieder
      save(true, dropWork ? { work: null } : null).then((ok) => {
        S.closing = false;
        if (ok && dropWork) S.workRef = null;
        if (!ok) {
          // nichts übernehmen: Eintrag und Nachrichten wieder heraus, der Entwurf bleibt offen
          const i = j.entries.indexOf(e); if (i >= 0) j.entries.splice(i, 1);
          S.outbox = outBefore; S.usage = JSON.parse(useBefore);
          if (firstArrive) j.arrivedAt = null;
          render(); toast(T("Nicht gespeichert. Ist der Speicher des Handys voll? Der Eintrag bleibt offen.")); return;
        }
        S.draft = null; go("job");
        toast(r.route.length ? T("Gespeichert") + " · " + T("{n} im Postausgang", { n: r.route.length }) : T("Gespeichert"));
      });
    },
    delentry: (el) => {
      const j = job(), i = +el.dataset.i; const [e] = j.entries.splice(i, 1); save(); render();
      undoFn = () => { j.entries.splice(i, 0, e); save(); render(); }; toast(T("Eintrag gelöscht"), true);
    },
    depart: () => stamp("departedAt"),
    arrive: () => stamp("arrivedAt"),
    resolve: (el) => setStatus(el.dataset.j, +el.dataset.i, "erledigt"),
    reopen: (el) => setStatus(el.dataset.j, +el.dataset.i, "offen"),
    eflt: (el) => { S.entryFilter = el.dataset.f; render(); },
    egroup: (el) => { S.entryGroup = el.dataset.g; render(); },
    crewadd: (el) => {
      const j = job(); j.crew = Times.crew(j, P.crewRoles).map((p) => Object.assign({}, p));
      j.crew.push({ id: uid(), name: "", role: el.dataset.r, min: null }); save(); render();
    },
    crewmin: (el) => {
      const j = job(); j.crew = Times.crew(j, P.crewRoles).map((p) => Object.assign({}, p));
      const p = j.crew[+el.dataset.i]; p.min = Math.max(0, Times.person(p, j, new Date().toISOString()) + Number(el.dataset.d)); save(); render();
    },
    crewdel: (el) => {
      const j = job(), i = +el.dataset.i; const [p] = j.crew.splice(i, 1); save(); render();
      undoFn = () => { j.crew.splice(i, 0, p); save(); render(); }; toast(roleLabel(p.role) + " entfernt", true);
    },
/*WEB-ANFANG*/
    delaudio: (el) => {
      const i = +el.dataset.i; const [a] = S.draft.audio.splice(i, 1); render();
      undoFn = () => { S.draft.audio.splice(i, 0, a); render(); }; toast(T("Aufnahme entfernt"), true);
    },
/*WEB-ENDE*/
    markup: (el) => { S.markup = { i: +el.dataset.i, tool: "pen", strokes: [] }; render(); },
    mkTool: (el) => { S.markup.tool = el.dataset.t; render(); },
    mkUndo: () => { S.markup.strokes.pop(); drawMarkup(); },
    mkCancel: () => { S.markup = null; render(); },
    mkReset: () => { const p = S.draft.photos[S.markup.i]; if (p.orig) { p.data = p.orig; delete p.orig; p.marked = false; } S.markup = null; render(); },
    mkSave: () => {
      const m = S.markup, p = S.draft.photos[m.i];
      if (m.strokes.length) { const c = document.getElementById("mkcanvas"); p.orig = p.orig || p.data; p.data = c.toDataURL("image/jpeg", 0.8); p.marked = true; }
      S.markup = null; render();
    },
    viewphoto: (el) => {
      const j = S.jobs.find((x) => x.id === el.dataset.j); const p = j.entries[+el.dataset.e].photos[+el.dataset.p];
      S.viewer = { src: p.data, orig: p.orig || null, showOrig: false }; render();
    },
    viewOrig: () => { S.viewer.showOrig = !S.viewer.showOrig; render(); },
    viewClose: () => { S.viewer = null; render(); },
    logopick: () => { logoInput.click(); },
    logodel: () => { S.settings.logo = null; save(); render(); },
/*WEB-ANFANG*/
    togglerec: () => { S.settings.recordAudio = S.settings.recordAudio !== true; save(); render(); },
/*WEB-ENDE*/
    exportjson: async () => {
      const data = JSON.stringify({ app: "feldapp", pack: P.id, packVersion: P.version, at: new Date().toISOString(), jobs: S.jobs, outbox: S.outbox, learned: S.learned, usage: S.usage, settings: S.settings, ext: S.ext });
      await deliverFile(new Blob([data], { type: "application/json" }), T("Sicherung") + "_" + P.id + "_" + new Date().toISOString().slice(0, 10) + ".json", T("Sicherung") + " " + brandName());
    },
    exportcsv: async () => {
      const rows = [[T("Datum"), P.labels.customer, T("Adresse"), T("Artikel"), T("Menge"), T("Einheit"), T("Status"), T("Notiz")]];
      S.jobs.forEach((j) => j.entries.forEach((e) => e.materials.forEach((m) => rows.push([dShort(e.at), j.customer.name, j.customer.address, m.label, fmtQty(m.qty), m.unit, e.status === "offen" ? T("offen") : T("erledigt"), (e.text || "").trim()]))));
      if (rows.length === 1) { toast(T("Noch kein Material erfasst.")); return; }
      const csv = "\ufeff" + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(csvSep())).join("\r\n");
      await deliverFile(new Blob([csv], { type: "text/csv" }), T("Material") + "_" + new Date().toISOString().slice(0, 10) + ".csv", T("Materialliste (CSV)"));
    },
    import1: () => { importInput.click(); },
    import0: () => { S.importData = null; render(); },
    import2: async () => {
      const d = S.importData;
      const old = { jobs: S.jobs, outbox: S.outbox, learned: S.learned, usage: S.usage, settings: Object.assign({}, S.settings), ext: S.ext };
      S.importData = null;
      // Probelauf: jede Ansicht muss sich mit dem neuen Bestand aufbauen lassen und die Erkennung laufen, sonst bleibt der alte
      const keepJob = S.jobId;
      try {
        S.jobs = d.jobs; S.outbox = d.outbox || []; S.learned = d.learned || {}; S.usage = d.usage || {}; S.settings = Object.assign({}, old.settings, d.settings || {});
        discardOldCounters(S.jobs, S.settings);
        if (d.ext) S.ext = Object.assign({ articles: [], places: [], fav: { article: [], place: [] } }, d.ext);
        applyExt();
        // Store-Fassungen bewahren keinen Originalton auf: Tonaufnahmen aus einer Web-Sicherung werden nicht übernommen
        if (isNative()) S.jobs.forEach((j) => j.entries.forEach((e) => { e.audio = []; }));
        Object.keys(S.learned).slice(0, 50).forEach((w) => extract(w + " 1,5", P, { learned: S.learned }));
        vToday(); vOutbox(); vSettings(); for (const j of S.jobs) { S.jobId = j.id; vJob(); } S.jobId = keepJob;
      }
      catch (e) { S.jobId = keepJob; Object.assign(S, old); applyExt(); render(); toast(T("Diese Datei ist keine gültige Sicherung dieser App.")); return; }
      // klappt das Speichern nicht, bleibt der bisherige Bestand
      if (!(await save())) { Object.assign(S, old); applyExt(); await save(); render(); toast(T("Sicherung konnte nicht gespeichert werden. Der bisherige Stand bleibt.")); return; }
      go("today"); toast(T("Sicherung eingespielt"));
    },
    leave: () => stamp("leftAt"),
    checklist: () => go("checklist"),
    checkset: (el) => {
      const j = job(); const id = el.dataset.item; const cur = j.checklist.items[id] || {};
      const s = cur.s === el.dataset.s ? null : el.dataset.s;
      j.checklist.items[id] = Object.assign({}, cur, { s }); save(); render();
      // Foto-Pflicht: beim Abhaken gleich die Kamera öffnen
      const x = (Checklists.forJob(j, P) || { items: [] }).items.find((y) => y.id === id);
      if (x && x.photo && (s === "ok" || s === "bad") && !(cur.photos || []).length) pickPhoto("check:" + id);
    },
    checkphoto: (el) => pickPhoto("check:" + el.dataset.item),
    viewcheck: (el) => { const p = ((job().checklist.items[el.dataset.item] || {}).photos || [])[+el.dataset.p]; if (p) { S.viewer = { src: p.data, orig: null, showOrig: false }; render(); } },
    delcheckphoto: (el) => {
      const v = job().checklist.items[el.dataset.item], i = +el.dataset.p; const [p] = v.photos.splice(i, 1); save(); render();
      undoFn = () => { v.photos.splice(i, 0, p); save(); render(); }; toast(T("Foto entfernt"), true);
    },
    finish: () => go("finish"),
    sigclear: () => { const j = job(); j.signature = null; j.signedAt = null; j.sigFor = null; save(); render(); },
    absent: () => { const j = job(); j.absent = !j.absent; save(); render(); },
    pdf: async (el) => {
      const j = el.dataset.job ? S.jobs.find((x) => x.id === el.dataset.job) : job(); if (!j) return;
      const tpl = tplById(el.dataset.doc) || Reports.forJob(j, P)[0];
      const f = pdfFile(j, tpl); if (f) await deliverFile(f.blob, f.name, Reports.title(j, P, tpl) + " " + j.customer.name);
    },
    close: async () => {
      const j = job();
      if (S.closing) return;
      const lack = Checklists.missingPhotos(j, P);
      if (lack.length) { toast(T("Pflicht-Foto fehlt: {x}. Bitte in der Checkliste nachholen.", { x: quote(lack[0].label) })); return; }
      if (toCust(j) && !validEmail(j.customer.email)) { toast(T("E-Mail-Adresse für den Bericht {to} fehlt oder stimmt nicht.", { to: P.labels.toCustomer || T("an {who}", { who: P.labels.customer, whol: P.labels.customer.toLowerCase() }) })); return; }
      if (j.absent && !(j.absentReason || "").trim()) { toast(T("Bitte einen Grund eintragen, warum ohne Unterschrift abgeschlossen wird.")); return; }
      if (!j.signature && !j.absent) { toast(T("Bitte zuerst unterschreiben lassen.")); return; }
      if (j.signature && !j.absent && j.sigFor !== contentKey(j)) {
        j.signature = null; j.signedAt = null; j.sigFor = null; render();
        toast(T("Seit der Unterschrift wurde der Bericht geändert. Bitte nochmal unterschreiben lassen.")); return;
      }
      // Vorher-Stand, falls Erzeugen oder Speichern scheitert: dann bleibt alles, wie es war
      const before = { signature: j.signature, signedAt: j.signedAt, leftAt: j.leftAt, closedAt: j.closedAt, frozen: j.frozen, outbox: S.outbox.slice() };
      const undoClose = () => { Object.assign(j, { signature: before.signature, signedAt: before.signedAt, leftAt: before.leftAt, closedAt: before.closedAt, frozen: before.frozen }); S.outbox = before.outbox; };
      // gesperrt ab hier: kein zweiter Abschluss, kein Zwischenspeichern eines halben Abschlusses (z. B. beim Wechsel in den Hintergrund)
      S.closing = true;
      try { await closeJob(j, undoClose); }
      catch (e) { undoClose(); render(); toast(T("Der Bericht konnte nicht erzeugt werden. Es ist noch nichts abgeschlossen.")); }
      finally { S.closing = false; }
    },
    tocust: () => { const j = job(); j.toCustomer = !toCust(j); save(); render(); },
    sendmsg: async (el) => {
      const m = S.outbox.find((x) => x.id === el.dataset.id);
      const addr = msgAddr(m);
      const full = (addr ? T("An:") + " " + addr + "\n" : "") + T("Betreff:") + " " + m.subject + "\n\n" + m.body;
      if (canShare()) {
        // Teilen kann keinen Empfänger setzen: Adresse vorher kopieren (synchron, sonst verfällt der Tipp)
        if (addr) copySync(addr);
        try {
          const share = { title: m.subject, text: m.body };
          if (m.attach) {
            const j = S.jobs.find((x) => x.id === m.attach);
            const want = j ? msgDocs(m, j) : [];
            const files = want.map((t) => { const f = pdfFile(j, t); return f && new File([f.blob], f.name, { type: "application/pdf" }); }).filter(Boolean);
            // fehlt ein Anhang (oder der Einsatz dazu), bleibt die Nachricht offen statt „übergeben“
            if (!j || !want.length || (m.docs && want.length < m.docs.length) || files.length < want.length || (files.length && !(nativeShare() || (navigator.canShare && navigator.canShare({ files }))))) {
              toast(T("Die PDF-Anhänge lassen sich hier nicht mitgeben. Bitte die Berichte im Einsatz einzeln als PDF speichern.")); copy(full); return;
            }
            if (files.length) share.files = files;
          }
          await shareAny(share); m.state = "übergeben"; save(); render(); toast(T("Übergeben"));
        } catch (e) { if (e.name !== "AbortError") copy(full); }
      } else if (await copy(full)) { /* bleibt „wartet“, bis „Ist erledigt“ getippt wird */ }
    },
    markdone: (el) => { const m = S.outbox.find((x) => x.id === el.dataset.id); m.state = "übergeben"; save(); render(); },
    undo: () => { if (undoFn) { undoFn(); undoFn = null; } S.toast = null; renderToast(); },
    // Erweiterung des Betriebs (Mehr): anlegen, löschen, Favorit, Einheit, weitergeben, einspielen
    extadd: (el) => {
      const kind = el.dataset.k; const label = (S.extNew[kind] || "").trim();
      if (!label) { toast(T("Bitte zuerst die Bezeichnung eintragen.")); return; }
      const list = kind === "article" ? P.articles : (P.places || []);
      if (list.some((x) => x.label.toLowerCase() === label.toLowerCase())) { toast(T("{x} gibt es schon.", { x: quote(label) })); return; }
      const item = { id: "own-" + uid(), label, syn: [label.toLowerCase()] };
      if (kind === "article") item.unit = S.extNew.articleUnit || P.units[0];
      (kind === "article" ? S.ext.articles : S.ext.places).push(item);
      S.extNew[kind] = ""; applyExt(); save(); render(); toast(T("{x} angelegt", { x: quote(label) }));
    },
    extdel: (el) => {
      const kind = el.dataset.k, id = el.dataset.id, list = kind === "article" ? S.ext.articles : S.ext.places;
      const i = list.findIndex((x) => x.id === id); if (i < 0) return;
      const [item] = list.splice(i, 1); const fav = (S.ext.fav[kind] || []).slice();
      S.ext.fav[kind] = fav.filter((x) => x !== id); applyExt(); save(); render();
      undoFn = () => { list.splice(i, 0, item); S.ext.fav[kind] = fav; applyExt(); save(); render(); }; toast(T("{x} gelöscht", { x: quote(item.label) }), true);
    },
    extfav: (el) => {
      const kind = el.dataset.k, id = el.dataset.id, f = (S.ext.fav[kind] = S.ext.fav[kind] || []);
      const i = f.indexOf(id); if (i >= 0) f.splice(i, 1); else f.push(id); save(); render();
    },
    extunit: (el) => { S.extNew.articleUnit = el.dataset.u; render(); },
    extexport: async () => {
      const data = JSON.stringify({ app: "feldapp-ext", pack: P.id, at: new Date().toISOString(), ext: S.ext });
      await deliverFile(new Blob([data], { type: "application/json" }), T("Betriebsliste") + "_" + P.id + "_" + new Date().toISOString().slice(0, 10) + ".json", T("Eigene Artikel und Favoriten"));
    },
    extimport: () => { importInput.click(); },
    demos1: () => { S.confirmDemos = true; render(); },
    demos0: () => { S.confirmDemos = false; render(); },
    demos2: (el) => delDemos(false),
    demoskeep: (el) => delDemos(true),
    demosload: async () => {
      const old = { jobs: S.jobs, settings: S.settings };
      S.jobs = S.jobs.concat(seed().filter((f) => !S.jobs.some((j) => j.id === f.id)));
      S.settings = Object.assign({}, S.settings, { demosOff: false });
      if (!(await save())) { Object.assign(S, old); render(); toast(T("Nicht gespeichert. Ist der Speicher des Handys voll?")); return; }
      go("today"); toast(T("Beispiele geladen"));
    },
    reset1: () => { S.confirmReset = true; render(); },
    reset0: () => { S.confirmReset = false; render(); },
    reset2: async () => {
      // erst speichern, dann Dateien löschen: scheitert das Speichern, bleibt alles, wie es war
      const old = { jobs: S.jobs, outbox: S.outbox, learned: S.learned, usage: S.usage, ext: S.ext, settings: S.settings };
      S.confirmReset = false;
      S.jobs = []; S.outbox = []; S.learned = {}; S.usage = {};
      S.ext = { articles: [], places: [], fav: { article: [], place: [] } }; applyExt();
      // nur Sprache und Anzeige bleiben
      S.settings = { company: P.labels.company, companyAddress: "", companyPhone: "", companyUid: "", logo: null, tech: "", officeEmail: "", stockEmail: "", /*WEB-ANFANG*/recordAudio: false, /*WEB-ENDE*/theme: old.settings.theme || "auto", lang: old.settings.lang, demosOff: true };
      if (!(await save(false, { work: null }))) { Object.assign(S, old); applyExt(); render(); toast(T("Löschen hat nicht geklappt, es ist noch alles da. Ist der Speicher des Handys voll?")); return; }
      Object.assign(S, { draft: null, newJob: null, plate: null, importData: null, jobId: null, extNew: { article: "", articleUnit: "", place: "" } });
      S.workRef = null;
      const filesOk = await clearFiles(true);
      go("today"); toast(filesOk ? T("Alles gelöscht. Jetzt den ersten eigenen Einsatz anlegen.") : T("Daten gelöscht. Einige Dateien zum Teilen ließen sich nicht entfernen; die App versucht es beim nächsten Start wieder."));
    },
    upgrade: () => { Lic.s.note = ""; go("upgrade"); if (Lic.s.active && !Lic.s.price) Lic.ask().then(() => { if (S.view === "upgrade") render(); }); },
    licbuy: () => { Lic.buy(); },
    licrestore: () => { Lic.restore(); },
    newjob: () => {
      if (Lic.wait()) return;
      // drei eigene Einsätze sind frei; vor dem vierten steht die Vollversion – noch bevor etwas eingegeben ist
      if (!Lic.may()) { A.upgrade(); return; }
      const tr = (P.trades || [])[0] || null;
      const c = P.components.find((x) => !tr || x.trade === tr.id) || P.components[0];
      go("newjob", { newJob: { kind: P.jobKinds[0].id, trade: tr ? tr.id : null, name: "", address: "", phone: "", email: "", component: c.id, maker: "", issue: "" } });
    },
    njkind: (el) => { S.newJob.kind = el.dataset.k; render(); },
    njtrade: (el) => {
      S.newJob.trade = el.dataset.t;
      const c = P.components.find((x) => x.trade === el.dataset.t); if (c) S.newJob.component = c.id;
      render();
    },
    theme: (el) => { S.settings.theme = el.dataset.t; save(); applyTheme(); render(); },
    lang: (el) => { if (el.dataset.l === P.lang) return; usePack(el.dataset.l); save(); render(); toast(T("Sprache: {x}", { x: window.I18N.LANGS[P.lang].label })); },
    njcomp: (el) => { S.newJob.component = el.dataset.v; render(); },
    njsave: () => {
      const n = S.newJob; if (!n.name.trim()) { toast(T("Bitte den Namen des Kunden eintragen.")); return; }
      if (Lic.wait()) return;
      // ein wiederhergestellter Entwurf kann hierher führen, obwohl kein freier Einsatz mehr da ist: die Eingaben bleiben stehen
      if (!Lic.may()) { toast(T("Die drei freien Einsätze sind verbraucht. Zum Anlegen weiterer Einsätze braucht es die Vollversion (unter Mehr).")); return; }
      // Anliegen wird noch diktiert: erst den Schlusstext abwarten, dann speichern
      if (S.listen && S.listen.target === "issue") { S.afterStop = () => { if (S.newJob === n) A.njsave(); }; stopListening(); return; }
      const c = comp(n.component);
      const j = { id: uid(), kind: n.kind, trade: n.trade || c.trade || null, scheduled: new Date().toISOString(), customer: { name: n.name.trim(), address: n.address.trim(), phone: n.phone.trim(), email: (n.email || "").trim() }, asset: { component: c.id, label: c.label, maker: n.maker.trim(), year: "" }, issue: n.issue.trim(), entries: [] };
      if (S.njSaving) return; // zweiter Tipp, während der erste noch speichert: derselbe Entwurf wird nur einmal angelegt (Codex, Lauf 7b)
      S.njSaving = true;
      S.jobs.push(j);
      const dropWork = !!S.workRef; // gesicherter Entwurf des neuen Einsatzes: mit dem Einsatz löschen
      const lic = Lic.next(1); // Einsatz und Zähler gehen in derselben Speicherung auf das Gerät
      save(false, Object.assign({ lizenz: lic }, dropWork ? { work: null } : null)).then((ok) => {
        S.njSaving = false;
        if (ok && dropWork) S.workRef = null;
        if (!ok) { S.jobs.splice(S.jobs.indexOf(j), 1); render(); toast(T("Nicht gespeichert. Ist der Speicher des Handys voll? Die Eingaben bleiben stehen.")); return; }
        Lic.took(lic);
        go("job", { jobId: j.id, newJob: null });
      });
    },
  };
  // Zeitstempel: der erste Tipp setzt die Zeit; ist schon eine da, überschreibt erst ein zweiter Tipp (versehentliches Tippen ändert keine abrechenbare Zeit)
  let stampArmed = null;
  function stamp(k) {
    const j = job(); const now = Date.now();
    if (j[k] && !(stampArmed && stampArmed.k === k && stampArmed.id === j.id && now - stampArmed.t < 4000)) {
      stampArmed = { k, id: j.id, t: now }; toast(T("Steht schon auf {t}. Nochmal tippen setzt die Zeit auf jetzt.", { t: tFmt(j[k]) })); return;
    }
    stampArmed = null; j[k] = new Date().toISOString(); save(); render();
  }
  function curMat() { return S.sheet.kind === "material" ? S.draft.rev.materials[S.sheet.i] : S.sheet.tmp; }
  // Status eines Eintrags ändern; jeder Wechsel kommt mit Zeit und Name in den Verlauf
  function setStatus(jobId, i, s) {
    const j = S.jobs.find((x) => x.id === jobId); const e = j && j.entries[i];
    if (!e || e.status === s) return;
    const prev = e.status;
    e.log = (e.log && e.log.length ? e.log : [{ at: e.at, s: e.status, by: e.by || "" }]);
    e.log.push({ at: new Date().toISOString(), s, by: S.settings.tech || "" });
    e.status = s; save(); render(); buzz(15);
    undoFn = () => { e.log.pop(); e.status = prev; save(); render(); };
    toast(s === "erledigt" ? T("Als erledigt gemeldet") : T("Wieder offen"), true);
  }
  const msgDocs = (m, j) => (m.docs && m.docs.length ? m.docs.map(tplById).filter(Boolean) : [Reports.forJob(j, P)[0]]);
  // Adresse einer Nachricht: eigene (Kunde) oder die aus „Mehr“
  const msgAddr = (m) => m.email || (m.to === "lager" ? S.settings.stockEmail : S.settings.officeEmail) || "";
  // Kopieren ohne await: läuft noch im selben Tipp, danach darf das Teilen-Fenster aufgehen
  function copySync(text) {
    try {
      const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.top = "0"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
      const ok = document.execCommand("copy"); ta.remove(); return ok;
    } catch (e) { return false; }
  }
  // Bericht direkt an den Kunden: Text aus dem Pack (customerMail), alle PDFs dieses Einsatzes im Anhang
  function queueCustomer(j, k, docs) {
    const cm = P.customerMail || {};
    const fill = (tpl, map) => String(tpl || "").replace(/\{(\w+)\}/g, (all, key) => (key in map ? map[key] : all));
    const open = [];
    j.entries.filter((e) => e.status === "offen").forEach((e) => {
      const fu = e.fields.find((f) => f.key === "folge");
      const t = fu ? fu.label + " " + fu.value : e.materials.length ? T("Material") + ": " + e.materials.map((m) => m.label).join(", ") : typeOf(e.type).label + (e.component ? " " + e.component.label : "");
      if (!open.includes(t)) open.push(t);
    });
    const map = { report: k.report, date: dShort(j.arrivedAt || j.scheduled), docs: docs.map((t) => Reports.title(j, P, t)).join(", "), tech: S.settings.tech || "", company: S.settings.company || P.labels.company };
    map.open = open.length ? fill(cm.open, { list: open.join("; ") }) : "";
    queue("kunde", fill(cm.subject || T("{report} vom {date}"), map), fill(cm.body || "{docs}", map).replace(/\n{3,}/g, "\n\n"), j.id, j.id, docs.map((t) => t.id), { email: j.customer.email.trim() });
  }
  function learn(raw, kind, id, label) {
    if (!raw) return; S.learned[raw] = { kind, id }; save();
    setTimeout(() => toast(T("Gemerkt: {raw} heißt {x}", { raw: quote(raw), x: label })), 60);
  }

  /* ---------- Ereignisse ---------- */
  let swipedAt = 0;
  document.addEventListener("click", (ev) => {
    if (Date.now() - swipedAt < 400 && !ev.target.closest(".toast")) return; // Klick, der nur das Ende einer Wischbewegung war
    const el = ev.target.closest("[data-a]"); if (!el || el.disabled) return;
    if (el.classList.contains("sheet-back") && ev.target !== el) return;
    const fn = A[el.dataset.a]; if (fn) fn(el, ev);
  });
  document.addEventListener("input", (ev) => {
    // getippter, noch nicht übernommener Feldwert überlebt jeden Neuaufbau (z. B. Wechsel online/offline)
    const el = ev.target; if (el.id === "fv" && S.sheet && S.sheet.kind === "field") { S.sheet.typed = el.value; return; }
    const b = el.dataset && el.dataset.bind; if (!b) return;
    if (b === "draft.text") { S.draft.text = el.value; updateDock(); }
    else if (b.startsWith("settings.")) { S.settings[b.slice(9)] = el.value; save(); }
    else if (b.startsWith("nj.")) { S.newJob[b.slice(3)] = el.value; }
    else if (b === "signer") { job().signer = el.value; save(); }
    else if (b === "absentReason") { job().absentReason = el.value; save(); }
    else if (b === "crewname") { const j = job(); const p = j.crew && j.crew[+el.dataset.i]; if (p) { p.name = el.value; save(); } }
    else if (b === "check") { const j = job(); const id = el.dataset.item; const had = (j.checklist.items[id] || {}).s; setCheckVal(j, id, el.value); save(); if (had && !j.checklist.items[id].s) { render(); const n = document.querySelector('[data-bind="check"][data-item="' + CSS.escape(id) + '"]'); if (n) { n.focus(); try { n.setSelectionRange(n.value.length, n.value.length); } catch (e) { /* number */ } } } }
    else if (b === "plate.text" && S.plate) {
      // Tastatur-Diktat: Felder gleich mitfüllen, ohne neu zu zeichnen (sonst springt der Cursor)
      S.plate.text = el.value; recognizePlate();
      document.querySelectorAll('[data-bind="plate.f"]').forEach((inp) => {
        const k = inp.dataset.k; if (S.plate.vals[k] != null && inp.value !== S.plate.vals[k]) inp.value = S.plate.vals[k];
        inp.closest(".pf").classList.toggle("hit", !!S.plate.hit[k]);
      });
    }
    else if (b === "plate.f" && S.plate) { S.plate.vals[el.dataset.k] = el.value; S.plate.manual[el.dataset.k] = true; }
    else if (b === "custmail") {
      const j = job(); j.customer.email = el.value.trim(); save();
      const t = document.querySelector('[data-a="tocust"]'); if (t) t.setAttribute("aria-pressed", String(toCust(j)));
      const h = document.getElementById("custhint"); if (h) h.textContent = toCust(j) && !validEmail(j.customer.email) ? T("Bitte eine gültige E-Mail-Adresse eintragen.") : T("Mit allen PDFs, gleichzeitig mit dem Bericht ans Büro.");
    }
    else if (b.startsWith("extNew.")) { S.extNew[b.slice(7)] = el.value; }
  });

  // Wischen auf einem Eintrag: ab 96 px zur Seite wechselt der Status (offen ↔ erledigt)
  let sw = null;
  document.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    const w = ev.target.closest(".swipe"); if (!w || ev.target.closest("audio, input, textarea")) return;
    sw = { w, x: ev.clientX, y: ev.clientY, dx: 0, on: false, id: ev.pointerId };
  });
  document.addEventListener("pointermove", (ev) => {
    if (!sw || ev.pointerId !== sw.id) return;
    const dx = ev.clientX - sw.x, dy = ev.clientY - sw.y;
    if (!sw.on) {
      if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.5) { sw.on = true; sw.w.classList.add("dragging"); }
      else if (Math.abs(dy) > 14) { sw = null; return; } else return;
    }
    sw.dx = dx;
    const card = sw.w.querySelector(".entry"); if (card) card.style.transform = "translateX(" + dx + "px)";
    sw.w.classList.toggle("armed", Math.abs(dx) > 96);
  });
  const swEnd = () => {
    if (!sw) return; const s = sw; sw = null;
    if (!s.on) return;
    swipedAt = Date.now();
    const card = s.w.querySelector(".entry"); if (card) card.style.transform = "";
    s.w.classList.remove("dragging", "armed");
    if (Math.abs(s.dx) > 96) {
      const j = S.jobs.find((x) => x.id === s.w.dataset.j); const e = j && j.entries[+s.w.dataset.i];
      if (e) setStatus(j.id, +s.w.dataset.i, e.status === "offen" ? "erledigt" : "offen");
    }
  };
  document.addEventListener("pointerup", swEnd); document.addEventListener("pointercancel", swEnd);

  // Sprechtaste: halten = Funkgerät, kurz tippen = Ein/Aus
  document.addEventListener("pointerdown", (ev) => {
    const b = ev.target.closest("[data-talk]"); if (!b) return;
    ev.preventDefault();
    // ein zweiter Finger, während die Taste gehalten wird: zählt nicht
    if (S.listen && S.listen.hold && S.listen.pid !== ev.pointerId) return;
    // eben erst gestartet (Doppeltipp, Handschuh): nicht gleich wieder beenden
    if (S.listen && Date.now() - S.listen.t0 < 1500) { b.dataset.skipup = String(ev.pointerId); return; }
    if (S.listen) { stopListening(); b.dataset.skipup = String(ev.pointerId); return; }
    if (!startListening(b.dataset.talk)) {
      const ta = document.getElementById("say") || document.getElementById("nj-issue");
      if (ta) { ta.focus(); toast(T("Mikrofon-Taste der Tastatur antippen und reden.")); }
      return;
    }
    b.dataset.skipup = ""; S.listen.hold = true; S.listen.pid = ev.pointerId; // nur ein Diktat, das mit Drücken der Taste begann, endet beim Loslassen
  });
  const talkUp = (ev) => {
    const b = ev.target.closest && ev.target.closest("[data-talk]");
    if (!S.listen) return;
    if (b && b.dataset.skipup === String(ev.pointerId)) { b.dataset.skipup = ""; return; }
    // ein Tipp irgendwo sonst (Text, Blättern, Foto) beendet ein laufendes Diktat nicht; nur der Finger, der die Taste hält, zählt
    if (!S.listen.hold || ev.pointerId !== S.listen.pid) return;
    // bricht das System das Halten ab, endet das Diktat (statt unbemerkt weiterzulaufen)
    if (ev.type === "pointercancel" || Date.now() - S.listen.t0 > 650) stopListening(); else S.listen.hold = false; // kurz getippt: läuft weiter, bis „Fertig“ oder erneut tippen
  };
  document.addEventListener("pointerup", talkUp); document.addEventListener("pointercancel", talkUp);
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && S.markup) { S.markup = null; render(); return; }
    if (ev.key === "Escape" && S.viewer) { S.viewer = null; render(); return; }
    if (ev.key === "Escape" && S.sheet) A.closesheet(null);
    const b = ev.target.closest && ev.target.closest("[data-talk]");
    if (b && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); if (S.listen) stopListening(); else startListening(b.dataset.talk); }
  });
  window.addEventListener("online", () => { S.online = true; render(); });
  window.addEventListener("offline", () => { S.online = false; render(); });

  /* ---------- Start ---------- */
  const demoJobs = () => ((window.DEMOS || {})[P.lang] || window.DEMO_JOBS)();
  function seed() { return demoJobs().map((j) => Object.assign({ entries: [] }, j)); }
  // Name der App, Seitentitel und Sprache des Dokuments kommen aus dem Pack (brand) der gewählten Sprache
  function applyMeta() {
    document.title = brandName();
    document.documentElement.lang = P.lang === "en" ? "en-GB" : "de-AT"; // Vorlesen (VoiceOver/TalkBack) und Hinweise im CSS
    const m = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (m) m.content = (P.brand && P.brand.short) || brandName();
/*WEB-ANFANG*/
    const mf = document.getElementById("manifest"); if (mf) mf.href = P.lang && P.lang !== "de" ? "manifest." + P.lang + ".webmanifest" : "manifest.webmanifest";
/*WEB-ENDE*/
  }
  // Sprache wechseln: Pack, Kern-Regeln und Oberfläche, ohne neu zu laden. Eigene Artikel und Einsätze bleiben
  function usePack(l) {
    const np = PACKS[l]; if (!np) return;
    const oldCompany = P.labels.company;
    // unberührt = genau wie das Beispiel der bisherigen Sprache (ohne Termin); alles andere bleibt, wie es ist
    const oldFresh = demoJobs(), plain = (j) => JSON.stringify(Object.assign({}, j, { scheduled: null, entries: (j.entries || []).length }));
    const untouched = (j) => { const o = oldFresh.find((x) => x.id === j.id); return !!o && plain(j) === plain(Object.assign({ entries: [] }, o)); };
    P = np; baseOf(P);
    window.I18N.set(l); window.Core.setLang(l); window.I18N.remember(l);
    S.settings.lang = l;
    if (!S.settings.company || S.settings.company === oldCompany) S.settings.company = P.labels.company;
    applyExt(); applyMeta();
    // Beispiel-Einsätze, an denen noch nichts gemacht wurde, in der neuen Sprache
    const fresh = demoJobs();
    S.jobs = S.jobs.map((j) => {
      const f = j.demo && !j.entries.length && !j.arrivedAt && !j.closedAt && untouched(j) && fresh.find((x) => x.id === j.id);
      return f ? Object.assign({ entries: [] }, f, { scheduled: j.scheduled }) : j;
    });
  }
  (async function boot() {
    render();
    await Store.init();
    // Speicher als dauerhaft anmelden, damit das System ihn bei Platzmangel nicht still räumt
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* */ }
    // Erststart ohne Beispiele: Johannes 01.12. – „nicht der Startscreen mit den Beispielen“; sie sind auf Heute und unter Mehr ladbar
    S.jobs = await Store.get("jobs", null) || [];
    S.outbox = await Store.get("outbox", []);
    S.learned = await Store.get("learned", {});
    S.usage = await Store.get("usage", {});
    S.settings = Object.assign(S.settings, await Store.get("settings", {}));
    S.ext = Object.assign({ articles: [], places: [], fav: { article: [], place: [] } }, await Store.get("ext", {}));
    S.workRef = await Store.get("work", null); // einmal lesen: für den Startfilter und die Wiederherstellung
    discardOldCounters(S.jobs, S.settings, S.workRef);
    // Vollversion: erst der Stand vom Gerät, dann – ohne die Bedienung aufzuhalten – Besitz und Preis vom Store
    await Lic.load();
    Lic.ask().then(() => { if (S.view === "today" || S.view === "settings" || S.view === "upgrade") render(); });
    if (Store.readFail) toast(T("Die gespeicherten Einsätze ließen sich nicht lesen. Bitte die App neu starten. Bis dahin wird nichts überschrieben."));
    // Einsätze und Nachrichten, die bei einem früheren Speicherproblem nur im Browser-Speicher landeten, übernehmen
    if (Store.lsLeft && !Store.readFail) {
      const lj = Store.lsGet("jobs"), lo = Store.lsGet("outbox");
      let n = 0;
      if (Array.isArray(lj)) lj.forEach((j) => { if (j && j.id && !j.demo && !S.jobs.some((x) => x.id === j.id)) { S.jobs.push(j); n++; } });
      if (Array.isArray(lo)) lo.forEach((m) => { if (m && m.id && !S.outbox.some((x) => x.id === m.id)) S.outbox.push(m); });
      discardOldCounters(S.jobs, S.settings);
      if (await save()) Store.lsClear();
      if (n) toast(T("{n} Einsätze aus dem Ausweichspeicher übernommen.", { n }));
    }
    applyExt();
    applyTheme();
    // Beispiel-Einsätze aus einer älteren Version um neue Beispielfelder und -einsätze ergänzen
    if (S.settings.lang && S.settings.lang !== P.lang && PACKS[S.settings.lang]) usePack(S.settings.lang);
    applyMeta();
    const fresh = demoJobs();
    S.jobs.forEach((j) => {
      const f = j.demo && fresh.find((x) => x.id === j.id); if (!f) return;
      if (!j.asset.history && f.asset.history) j.asset.history = f.asset.history;
      if (!j.customer.email && f.customer.email) j.customer.email = f.customer.email;
    });
    // seit Build 3 nur noch drei Beispiele: unberührte ältere Beispiele (ohne Eintrag, nicht begonnen) fallen weg
    {
      const olds = Object.values(window.DEMOS_OLD || {}).flatMap((f) => f());
      const w = S.workRef, ref = new Set(S.outbox.map((m) => m.jobId).concat(w && w.jobId ? [w.jobId] : []));
      const gone = (j) => j.demo && !fresh.some((x) => x.id === j.id) && !ref.has(j.id) && olds.some((o) => o.id === j.id && demoPlain(j) === demoPlain(Object.assign({ entries: [] }, o)));
      if (!Store.readFail && S.jobs.some(gone)) S.jobs = S.jobs.filter((j) => !gone(j));
    }
    if (S.jobs.some((j) => j.demo) && !S.settings.demosOff) fresh.forEach((f) => { if (!S.jobs.some((j) => j.id === f.id)) S.jobs.push(Object.assign({ entries: [] }, f)); });
    // Beispiel-Einsätze auf heute ziehen, damit „Heute“ nie leer ist
    const today = new Date().toDateString();
    S.jobs.forEach((j) => { if (j.demo && !j.arrivedAt && new Date(j.scheduled).toDateString() !== today) { const d = new Date(j.scheduled), n = new Date(); n.setHours(d.getHours(), d.getMinutes(), 0, 0); j.scheduled = n.toISOString(); } });
    render();
    await Speech.init();
    render();
    nativeBack();
    if (isNative()) await restoreWork();
    clearFiles();
/*WEB-ANFANG*/
    // nicht in der App aus dem Store: dort kommt jede neue Version mit dem Update, ein Cache würde die alte zeigen
    if ("serviceWorker" in navigator && !window.claude && location.protocol === "https:" && !(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) navigator.serviceWorker.register("sw.js").catch(() => {});
/*WEB-ENDE*/
  })();
})();
