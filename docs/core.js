/*
 * Universal-Kern: Speicher, Erkennung (Sprache -> Felder), Sprach-Adapter, Bilder.
 * Gewerkneutral. Jedes Fachwort kommt aus window.PACK.
 */
(function () {
  "use strict";

  /* ---------- Speicher: IndexedDB, Fallback localStorage, Fallback RAM ---------- */
  const mem = {};
  let idb = null;
  function openIdb() {
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open("feldapp", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("kv");
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch (e) { resolve(null); }
    });
  }
  const Store = {
    kind: "ram",
    async init() {
      idb = await openIdb();
      if (idb) { this.kind = "Gerät (IndexedDB)"; return; }
      try { localStorage.setItem("__t", "1"); localStorage.removeItem("__t"); this.kind = "Gerät (localStorage)"; } catch (e) { this.kind = "nur Arbeitsspeicher"; }
    },
    async get(key, fallback) {
      try {
        if (idb) {
          const v = await new Promise((res, rej) => {
            const r = idb.transaction("kv").objectStore("kv").get(key);
            r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
          });
          return v === undefined ? fallback : v;
        }
        if (this.kind.includes("localStorage")) {
          const s = localStorage.getItem("feldapp:" + key);
          return s == null ? fallback : JSON.parse(s);
        }
      } catch (e) { /* weiter mit RAM */ }
      return key in mem ? mem[key] : fallback;
    },
    async set(key, value) {
      mem[key] = value;
      try {
        if (idb) {
          await new Promise((res, rej) => {
            const tx = idb.transaction("kv", "readwrite");
            tx.objectStore("kv").put(value, key);
            tx.oncomplete = res; tx.onerror = () => rej(tx.error);
          });
          return true;
        }
        if (this.kind.includes("localStorage")) { localStorage.setItem("feldapp:" + key, JSON.stringify(value)); return true; }
      } catch (e) { return false; }
      return false;
    },
  };

  /* ---------- Erkennung: gesprochener Text -> Felder ---------- */
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function normalize(text, pack) {
    let t = " " + String(text || "").toLowerCase().replace(/[“”„"]/g, " ") + " ";
    const nw = pack.numberWords || {};
    Object.keys(nw).sort((a, b) => b.length - a.length).forEach((w) => {
      t = t.replace(new RegExp("(^|[\\s,.;])" + escRe(w) + "(?=[\\s,.;])", "g"), "$1" + nw[w]);
    });
    t = t.replace(/(\d+)\s*(?:komma|beistrich|punkt)\s*(\d+)/g, "$1,$2");
    t = t.replace(/(\d)\.(\d)/g, "$1,$2");
    return t.replace(/\s+/g, " ");
  }

  function toNum(s) { return parseFloat(String(s).replace(",", ".")); }
  function fmtNum(n) { return String(n).replace(".", ","); }

  function findTerms(t, list, learned, kind) {
    // liefert Treffer {item, start, end, raw}, längste Synonyme zuerst, ohne Überlappung
    const cands = [];
    list.forEach((item) => {
      const syns = [item.label.toLowerCase()].concat(item.syn || []);
      Object.keys(learned || {}).forEach((heard) => {
        const l = learned[heard];
        if (l.kind === kind && l.id === item.id) syns.push(heard);
      });
      syns.forEach((s) => cands.push({ item, s }));
    });
    cands.sort((a, b) => b.s.length - a.s.length);
    const taken = [];
    const hits = [];
    cands.forEach(({ item, s }) => {
      const re = new RegExp("(^|[^a-zäöüß])(" + escRe(s) + ")(?:n|en|e|s)?(?=[^a-zäöüß]|$)", "g");
      let m;
      while ((m = re.exec(t))) {
        const start = m.index + m[1].length, end = start + m[2].length;
        if (taken.some(([a, b]) => start < b && end > a)) continue;
        taken.push([start, end]);
        const isLearned = !(item.syn || []).includes(s) && s !== item.label.toLowerCase();
        hits.push({ item, start, end, raw: s, learned: isLearned });
      }
    });
    return hits.sort((a, b) => a.start - b.start);
  }

  function hasAny(t, words) { return (words || []).some((w) => t.includes(w)); }

  function extract(text, pack, opts) {
    opts = opts || {};
    const learned = opts.learned || {};
    let t = normalize(text, pack);
    const fields = [];
    const out = { fields, materials: [], status: null, statusSure: false, route: [], component: null };
    if (!t.trim()) return out;

    // Bauteil
    const comps = findTerms(t, pack.components || [], learned, "component");
    if (comps.length) out.component = { id: comps[0].item.id, label: comps[0].item.label, sure: !comps[0].learned, raw: comps[0].raw };
    else if (opts.defaultComponent) {
      const c = (pack.components || []).find((x) => x.id === opts.defaultComponent);
      if (c) out.component = { id: c.id, label: c.label, sure: false, raw: "" };
    }

    // Störcode
    let work = t;
    for (const p of (pack.code && pack.code.patterns) || []) {
      const m = new RegExp(p, "i").exec(work);
      if (m) {
        const code = m.length > 2 && m[2] ? (m[1] + m[2]).toUpperCase() : m[1].toUpperCase();
        fields.push({ key: "code", label: pack.code.label, value: code, unit: "", sure: true, raw: m[0].trim() });
        work = work.replace(m[0], " ");
        break;
      }
    }

    // Messwerte (spezifische zuerst, verbrauchter Text wird entfernt)
    (pack.measures || []).forEach((ms) => {
      const m = new RegExp(ms.pattern, "i").exec(work);
      if (m) {
        const v = toNum(m.slice(1).find((g) => g != null));
        if (!isNaN(v)) {
          fields.push({ key: ms.key, label: ms.label, value: fmtNum(v), unit: ms.unit, sure: true, raw: m[0].trim() });
          work = work.replace(m[0], " ");
        }
      }
    });

    // Material – nur wenn Kontext nach Material klingt oder Typ = Material
    const materialContext = opts.materialMode || hasAny(t, pack.materialTriggers || []);
    if (materialContext) {
      const unitWords = pack.unitWords || {};
      const unitAlt = Object.keys(unitWords).sort((a, b) => b.length - a.length).map(escRe).join("|");
      findTerms(work, pack.articles || [], learned, "article").forEach((h) => {
        const before = work.slice(Math.max(0, h.start - 32), h.start);
        const after = work.slice(h.end, h.end + 40);
        let qty = null, unit = h.item.unit, sure = !h.learned;
        let m = new RegExp("(\\d+(?:,\\d+)?)\\s*(" + unitAlt + ")?\\s*(?:x\\s*)?(?:neue[nrs]?|alte[nrs]?|stück)?\\s*$").exec(before);
        if (!m) m = new RegExp("^[^\\d]{0,22}?(\\d+(?:,\\d+)?)\\s*(" + unitAlt + ")(?=[^a-zäöüß]|$)").exec(after);
        if (m) { qty = toNum(m[1]); if (m[2] && unitWords[m[2]]) unit = unitWords[m[2]]; }
        if (qty == null) { qty = 1; sure = false; }
        const existing = out.materials.find((x) => x.id === h.item.id);
        if (existing) return;
        out.materials.push({ id: h.item.id, label: h.item.label, qty, unit, sure, raw: h.raw });
      });
    }

    // Folgetermin
    const fu = pack.followUp;
    if (fu) {
      const day = fu.days.find((d) => t.includes(" " + d));
      if (day) {
        const part = fu.parts.find((p) => t.includes(p));
        const v = (day.charAt(0).toUpperCase() + day.slice(1)) + (part ? " " + part.charAt(0).toUpperCase() + part.slice(1) : "");
        fields.push({ key: "folge", label: "Folgetermin", value: v, unit: "", sure: true, raw: day });
      }
    }

    // Status
    const st = pack.status || {};
    const isOpen = hasAny(t, st.open), isDone = hasAny(t, st.done);
    if (isOpen) { out.status = "offen"; out.statusSure = true; }
    else if (isDone) { out.status = "erledigt"; out.statusSure = true; }
    else { out.status = opts.defaultStatus || "erledigt"; out.statusSure = false; }

    // Weiterleitung
    const route = new Set(opts.defaultRoute || []);
    (pack.routeRules || []).forEach((r) => { if (hasAny(t, r.words)) route.add(r.to); });
    if (out.materials.length && out.status === "offen") route.add("lager");
    if (fields.some((f) => f.key === "folge")) route.add("buero");
    out.route = Array.from(route);
    return out;
  }

  /* ---------- Sprache: claude.ai-Diktat, Browser-Spracherkennung oder Tastatur ---------- */
  const Speech = {
    kind: "none",
    _dict: null,
    _rec: null,
    _handlers: null,
    async init() {
      try {
        if (window.claude && typeof window.claude.use === "function") {
          const d = await window.claude.use("dictation");
          if (d) {
            this._dict = d; this.kind = "dictation";
            d.onPartial((e) => this._handlers && this._handlers.partial(e.text));
            d.onFinal((e) => this._handlers && this._handlers.final(e.text));
            d.onState((e) => this._handlers && this._handlers.state(e.state, e.reason));
            return;
          }
        }
      } catch (e) { /* weiter */ }
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR && !window.claude) this.kind = "webspeech";
    },
    available() { return this.kind !== "none"; },
    // muss synchron aus einem Tipp heraus aufgerufen werden
    start(handlers, lang) {
      this._handlers = handlers;
      if (this.kind === "dictation") {
        this._dict.start().catch((err) => handlers.error(err && err.code || "upstream_error"));
        return;
      }
      if (this.kind === "webspeech") {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        const r = new SR();
        r.lang = lang || "de-AT"; r.continuous = true; r.interimResults = true;
        r.onstart = () => handlers.state("listening");
        r.onresult = (ev) => {
          let interim = "";
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const res = ev.results[i];
            if (res.isFinal) handlers.final((" " + res[0].transcript).replace(/\s+/g, " "));
            else interim += res[0].transcript;
          }
          handlers.partial(interim);
        };
        r.onerror = (e) => handlers.error(e.error === "not-allowed" ? "not_granted" : e.error === "audio-capture" ? "audio_conflict" : e.error === "no-speech" ? "no_speech" : "upstream_error");
        r.onend = () => { handlers.partial(""); handlers.state("idle", "stopped"); this._rec = null; };
        this._rec = r;
        try { r.start(); handlers.state("starting"); } catch (e) { handlers.error("upstream_error"); }
      }
    },
    stop() {
      if (this.kind === "dictation" && this._dict) return this._dict.stop().catch(() => {});
      if (this._rec) { try { this._rec.stop(); } catch (e) {} }
      return Promise.resolve();
    },
  };

  /* ---------- Original-Aufnahme: läuft neben der Erkennung mit (nur eigenständige App) ---------- */
  const Recorder = {
    supported: !!(typeof navigator !== "undefined" && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== "undefined") && !(typeof window !== "undefined" && window.claude),
    _rec: null, _stream: null, _chunks: [], _t0: 0, _starting: null,
    start() {
      if (!this.supported || this._rec || this._starting) return;
      this._chunks = [];
      this._starting = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then((stream) => {
        this._stream = stream;
        const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
        const rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 24000 } : undefined);
        rec.ondataavailable = (e) => { if (e.data && e.data.size) this._chunks.push(e.data); };
        rec.start(1000); this._rec = rec; this._t0 = Date.now();
      }).catch(() => { this._stream = null; }).finally(() => { this._starting = null; });
    },
    // liefert {data (dataURL), mime, ms} oder null
    async stop() {
      if (this._starting) await this._starting;
      const rec = this._rec; if (!rec) return null;
      this._rec = null;
      const done = new Promise((res) => { rec.onstop = res; });
      try { rec.stop(); } catch (e) { /* schon gestoppt */ }
      await done;
      if (this._stream) this._stream.getTracks().forEach((t) => t.stop());
      this._stream = null;
      const ms = Date.now() - this._t0;
      if (!this._chunks.length || ms < 600) return null;
      const blob = new Blob(this._chunks, { type: rec.mimeType || "audio/webm" });
      const data = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(null); fr.readAsDataURL(blob); });
      return data ? { data, mime: blob.type, ms, at: new Date().toISOString() } : null;
    },
  };

  /* ---------- Fotos: verkleinern, bevor sie gespeichert werden ---------- */
  function compressImage(file, maxSide, quality) {
    maxSide = maxSide || 1280; quality = quality || 0.72;
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve({ data: c.toDataURL("image/jpeg", quality), w, h, at: new Date().toISOString() });
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Bild konnte nicht gelesen werden")); };
      img.src = url;
    });
  }

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  window.Core = { Store, extract, normalize, Speech, Recorder, compressImage, uid };
})();
