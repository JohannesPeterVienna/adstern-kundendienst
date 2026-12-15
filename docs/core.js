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
    // readFail: ein vorhandener Speicher ließ sich nicht lesen -> die App darf dann nichts überschreiben
    readFail: false, lsLeft: false,
    async init() {
      idb = await openIdb();
      // ein vorübergehender Fehler beim Öffnen soll nicht still auf einen zweiten Speicher ausweichen
      if (!idb) { await new Promise((r) => setTimeout(r, 400)); idb = await openIdb(); }
      if (idb) {
        this.kind = "idb";
        // Reste aus einem früheren Ausweichen auf localStorage: die App übernimmt sie beim Start
        try { this.lsLeft = localStorage.getItem("feldapp:jobs") != null; } catch (e) { /* */ }
        return;
      }
      try { localStorage.setItem("__t", "1"); localStorage.removeItem("__t"); this.kind = "ls"; } catch (e) { this.kind = "ram"; }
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
        if (this.kind === "ls") {
          const s = localStorage.getItem("feldapp:" + key);
          return s == null ? fallback : JSON.parse(s);
        }
      } catch (e) { this.readFail = true; return fallback; }
      return key in mem ? mem[key] : fallback;
    },
    // Ausweich-Reste aus localStorage lesen und nach der Übernahme entfernen
    lsGet(key) { try { const s = localStorage.getItem("feldapp:" + key); return s == null ? null : JSON.parse(s); } catch (e) { return null; } },
    lsClear() { try { ["jobs", "outbox", "learned", "settings", "usage", "ext"].forEach((k) => localStorage.removeItem("feldapp:" + k)); } catch (e) { /* */ } },
    async set(key, value) {
      if (this.kind === "ram") { mem[key] = value; return false; }
      try {
        if (idb) {
          await new Promise((res, rej) => {
            const tx = idb.transaction("kv", "readwrite");
            tx.objectStore("kv").put(value, key);
            tx.oncomplete = res; tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error || new Error("abort"));
          });
          mem[key] = value; return true;
        }
        if (this.kind === "ls") { localStorage.setItem("feldapp:" + key, JSON.stringify(value)); mem[key] = value; return true; }
      } catch (e) { return false; }
      return false;
    },
    // Mehrere Schlüssel in einem Zug: in IndexedDB eine Transaktion (alles oder nichts), true erst nach dem Abschluss
    async setMany(obj) {
      if (this.kind === "ram") { Object.assign(mem, obj); return false; }
      try {
        if (idb) {
          await new Promise((res, rej) => {
            const tx = idb.transaction("kv", "readwrite"); const st = tx.objectStore("kv");
            tx.oncomplete = res; tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error || new Error("abort"));
            // wirft ein put (z. B. Wert nicht speicherbar), wird auch das bereits Eingereihte verworfen
            try { for (const k of Object.keys(obj)) st.put(obj[k], k); } catch (e) { try { tx.abort(); } catch (e2) { /* */ } rej(e); }
          });
          Object.assign(mem, obj); return true;
        }
        if (this.kind === "ls") {
          const old = {}; for (const k of Object.keys(obj)) old[k] = localStorage.getItem("feldapp:" + k);
          try { for (const k of Object.keys(obj)) localStorage.setItem("feldapp:" + k, JSON.stringify(obj[k])); Object.assign(mem, obj); return true; }
          catch (e) { for (const k of Object.keys(old)) { try { if (old[k] == null) localStorage.removeItem("feldapp:" + k); else localStorage.setItem("feldapp:" + k, old[k]); } catch (e2) { /* */ } } return false; }
        }
      } catch (e) { return false; }
      return false;
    },
  };

  /* ---------- Erkennung: gesprochener Text -> Felder ---------- */
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  // Sprache der Erkennung (gewerkneutral): Dezimalzeichen, gesprochenes Komma, Zeit, Personen, gesprochene Zeichen.
  // Welche gilt, sagt das Pack (lang). Fachwörter stehen weiter nur im Pack.
  const LANG = {
    de: {
      dec: ",", decWords: ["komma", "beistrich", "punkt"],
      fillers: "neue[nrs]?|alte[nrs]?|stück",
      and: "und|oder|statt|anstatt|nicht", negWide: "nie|niemals|nirgends|weder|keinesfalls|keineswegs|sondern|statt|anstatt|stattdessen", measured: "gemessen|messung|misst|messe", target: "sollte|sollten|sollwert|sollwerte|vorgabewert", none: "kein|keine|keinen|keiner|keinerlei|ohne|nicht|nie", neg: "nicht", negAt: "im|in|am|auf|beim|der|dem|den|die|das", negDirect: "keine[nmr]?|kein",
      spoken: [["schrägstrich", "/"], ["schraegstrich", "/"], ["bindestrich", "-"], ["strich", "-"]],
      labels: { zeit: ["Zeit", "Std."], personen: ["Personen", ""], folge: "Folgetermin" },
      capAll: true,
    },
    en: {
      dec: ".", decWords: ["point"],
      fillers: "new|old|pieces?|pcs|no\\.?|of",
      and: "and|or|instead of|rather than|not", negWide: "never|nowhere|neither|nor|but|instead", measured: "measured|measuring|reading|reads", target: "should be|should read|supposed to be|setpoint|set point|target value|specified value", none: "no|not|without|none|never", neg: "not", negAt: "in|at|on|the|a", negDirect: "no",
      spoken: [["forward slash", "/"], ["slash", "/"], ["stroke", "/"], ["hyphen", "-"], ["dash", "-"]],
      labels: { zeit: ["Time", "h"], personen: ["People", ""], folge: "Follow-up" },
      capAll: false,
    },
  };
  let curLang = "de";
  const Lg = (pack) => LANG[(pack && pack.lang) || curLang] || LANG.de;

  function normalize(text, pack) {
    let t = " " + String(text || "").toLowerCase().replace(/[“”„"]/g, " ") + " ";
    const nw = pack.numberWords || {};
    Object.keys(nw).sort((a, b) => b.length - a.length).forEach((w) => {
      t = t.replace(new RegExp("(^|[\\s,.;])" + escRe(w) + "(?=[\\s,.;])", "g"), "$1" + nw[w]);
    });
    const L = Lg(pack);
    // intern gilt das Komma: im Englischen sind Kommas zwischen Ziffern Tausender (1,200), der Punkt ist das Dezimalzeichen
    if (L.dec === ".") t = t.replace(/(\d),(\d{3})(?!\d)/g, "$1$2");
    t = t.replace(new RegExp("(\\d+)\\s*(?:" + L.decWords.join("|") + ")\\s*(\\d+)", "g"), "$1,$2");
    t = t.replace(/(\d)\.(\d)/g, "$1,$2");
    return t.replace(/\s+/g, " ");
  }

  function toNum(s) { return parseFloat(String(s).replace(",", ".")); }
  // Zahl für die Anzeige: Dezimalzeichen der Sprache (Pack oder setLang)
  function fmtNum(n, lang) { return String(n).replace(".", (LANG[lang || curLang] || LANG.de).dec); }

  function findTerms(t, list, learned, kind) {
    // liefert Treffer {item, start, end, raw}, längste Synonyme zuerst, ohne Überlappung
    const cands = [];
    list.forEach((item) => {
      const syns = [item.label.toLowerCase()].concat(item.syn || []);
      Object.keys(learned || {}).forEach((heard) => {
        const l = learned[heard];
        if (l.kind === kind && l.id === item.id) syns.push(heard);
      });
      // lrn: vom Nutzer für genau dieses Wort gewählte Zuordnung – sie geht einem gleich langen Katalogwort vor (Codex, Lauf 8d)
      syns.forEach((s) => cands.push({ item, s, ownName: kind === "article" && !!item.own && s === item.label.toLowerCase(), lrn: !!(learned && learned[s] && learned[s].kind === kind && learned[s].id === item.id) }));
    });
    cands.sort((a, b) => b.s.length - a.s.length || Number(b.lrn) - Number(a.lrn) || Number(b.ownName) - Number(a.ownName));
    const taken = [];
    const hits = [];
    cands.forEach(({ item, s, lrn }) => {
      const re = new RegExp("(^|[^a-zäöüß])(" + escRe(s) + ")(?:n|en|e|es|s)?(?=[^a-zäöüß]|$)", "g");
      let m;
      while ((m = re.exec(t))) {
        const start = m.index + m[1].length, end = start + m[2].length;
        if (taken.some(([a, b]) => start < b && end > a)) continue;
        taken.push([start, end]);
        const isLearned = lrn || (!(item.syn || []).includes(s) && s !== item.label.toLowerCase());
        hits.push({ item, start, end, raw: s, learned: isLearned });
      }
    });
    return hits.sort((a, b) => a.start - b.start);
  }

  function hasAny(t, words) { return (words || []).some((w) => t.includes(w)); }

  // Auswahlfeld: ein Wert aus einer festen Liste des Packs. Bei mehreren Treffern gilt der letzte,
  // denn der Endstand wird meist zuletzt gesagt
  function findOption(t, options) {
    const items = options.map((o) => ({ id: o.value, label: o.value, syn: o.syn || [], o }));
    const hits = findTerms(t, items, null, "option");
    const h = hits[hits.length - 1];
    return h ? { opt: h.item.o, raw: h.raw, start: h.start, end: h.end } : null;
  }

  /* Felder, die der Kern selbst kennt: Zeit (Stunden) und Personen. Bezeichnung je Sprache (setLang) */
  const FIELD_DEFS = {
    zeit: { key: "zeit", label: "Zeit", unit: "Std.", presets: [0.5, 1, 1.5, 2, 3, 4] },
    personen: { key: "personen", label: "Personen", unit: "", presets: [1, 2, 3, 4] },
  };
  const kernField = (key, pack) => { const l = Lg(pack).labels[key]; return Object.assign({}, FIELD_DEFS[key], { label: l[0], unit: l[1] }); };
  function setLang(lang) {
    if (!LANG[lang]) return;
    curLang = lang;
    Object.keys(FIELD_DEFS).forEach((k) => Object.assign(FIELD_DEFS[k], { label: LANG[lang].labels[k][0], unit: LANG[lang].labels[k][1] }));
  }
  const NB = "(?![a-zäöüß])"; // Wortende
  const HALF = { ein: 1, zwei: 2, drei: 3, vier: 4, "fünf": 5, sechs: 6, sieben: 7, acht: 8 };
  // „1,5 Stunden“, „eineinhalb Stunden“, „eine halbe Stunde“, „dreiviertel Stunde“, „45 Minuten“, „1 Stunde 30 Minuten“
  function extractTime(t, pack) {
    if (Lg(pack) === LANG.en) return extractTimeEn(t);
    const H = "(?:stunden|stunde|std\\.?|h)" + NB;
    let m;
    if ((m = new RegExp("(\\d+(?:,\\d+)?)\\s*" + H + "(?:\\s*(?:und\\s*)?(\\d+)\\s*(?:minuten|min)" + NB + ")?").exec(t))) return { h: toNum(m[1]) + (m[2] ? toNum(m[2]) / 60 : 0), raw: m[0] };
    if ((m = /(ein|zwei|drei|vier|fünf|sechs|sieben|acht)einhalb(?:\s*(?:stunden|stunde|std))?/.exec(t))) return { h: HALF[m[1]] + 0.5, raw: m[0] };
    if ((m = /anderthalb(?:\s*(?:stunden|stunde|std))?/.exec(t))) return { h: 1.5, raw: m[0] };
    if ((m = /(?:3\s*|drei)viertel\s*stunde/.exec(t))) return { h: 0.75, raw: m[0] };
    if ((m = /(?:1\s*|ne\s+)?halbe\s*stunde/.exec(t))) return { h: 0.5, raw: m[0] };
    if ((m = /(?:1\s*)?viertel\s*stunde/.exec(t))) return { h: 0.25, raw: m[0] };
    if ((m = new RegExp("(\\d+)\\s*(?:minuten|min)" + NB).exec(t))) return { h: toNum(m[1]) / 60, raw: m[0] };
    return null;
  }
  // Englisch (nach normalize: „an hour and a half“ -> „1 hour and 1 half“): erst die Halben und Viertel, dann Stunden und Minuten
  function extractTimeEn(t) {
    const HR = "(?:hours?|hrs?)" + NB, A = "(?:an?\\s+|1\\s+)?";
    let m;
    if ((m = new RegExp("(\\d+)\\s*" + HR + "\\s*and\\s*" + A + "half" + NB).exec(t))) return { h: toNum(m[1]) + 0.5, raw: m[0] };
    if ((m = new RegExp("(\\d+)\\s*and\\s*" + A + "half\\s*" + HR).exec(t))) return { h: toNum(m[1]) + 0.5, raw: m[0] };
    if ((m = new RegExp("(?:3|three)\\s*quarters?\\s*(?:of\\s*)?" + A + "hour" + NB).exec(t))) return { h: 0.75, raw: m[0] };
    if ((m = new RegExp(A + "half[-\\s]*" + A + "hour" + NB).exec(t))) return { h: 0.5, raw: m[0] };
    if ((m = new RegExp(A + "quarter\\s*(?:of\\s*)?" + A + "(?:an?\\s+)?hour" + NB).exec(t))) return { h: 0.25, raw: m[0] };
    if ((m = new RegExp("(\\d+(?:,\\d+)?)\\s*(?:" + HR + "|h" + NB + ")(?:\\s*(?:and\\s*)?(\\d+)\\s*(?:minutes?|mins?)" + NB + ")?").exec(t))) return { h: toNum(m[1]) + (m[2] ? toNum(m[2]) / 60 : 0), raw: m[0] };
    if ((m = new RegExp("(\\d+)\\s*(?:minutes?|mins?)" + NB).exec(t))) return { h: toNum(m[1]) / 60, raw: m[0] };
    return null;
  }
  // „zu zweit“, „3 Mann“, „mit dem“ + Rolle aus dem Pack, „allein“
  const ZU = { zweit: 2, dritt: 3, viert: 4, "fünft": 5 };
  function extractPersons(t, pack) {
    if (Lg(pack) === LANG.en) return extractPersonsEn(t, pack);
    let m;
    if ((m = new RegExp("(?:^|[^a-zäöüß])zu\\s+(zweit|dritt|viert|fünft)" + NB).exec(t))) return { n: ZU[m[1]], raw: m[0].trim() };
    if ((m = new RegExp("(\\d+)\\s*(?:mann|personen|leute)" + NB).exec(t))) return { n: +m[1], raw: m[0].trim() };
    let n = 1; const raw = [];
    (pack.crewRoles || []).forEach((r) => {
      const syns = (r.syn || []).slice().sort((a, b) => b.length - a.length);
      for (const s of syns) {
        const mm = new RegExp("(?:^|[^a-zäöüß])mit\\s+(?:dem\\s+|einem\\s+|meinem\\s+|unserem\\s+|1\\s+)?" + escRe(s) + NB).exec(t);
        if (mm) { n++; raw.push(mm[0].trim()); break; }
      }
    });
    if (n > 1) return { n, raw: raw.join(", ") };
    if ((m = new RegExp("(?:^|[^a-zäöüß])(alleine|allein)" + NB).exec(t))) return { n: 1, raw: m[1] };
    return null;
  }
  // „two of us“, „3 men“, „with the“ + Rolle aus dem Pack, „on my own“
  function extractPersonsEn(t, pack) {
    let m;
    if ((m = new RegExp("(?:^|[^a-z])(?:the\\s+)?(\\d)\\s+of\\s+us" + NB).exec(t))) return { n: +m[1], raw: m[0].trim() };
    if ((m = new RegExp("(\\d+)\\s*(?:men|people|persons|guys|lads|blokes|engineers)" + NB).exec(t))) return { n: +m[1], raw: m[0].trim() };
    let n = 1; const raw = [];
    (pack.crewRoles || []).forEach((r) => {
      const syns = (r.syn || []).slice().sort((a, b) => b.length - a.length);
      for (const s of syns) {
        const mm = new RegExp("(?:^|[^a-z])with\\s+(?:the\\s+|my\\s+|our\\s+|1\\s+|another\\s+)?" + escRe(s) + NB).exec(t);
        if (mm) { n++; raw.push(mm[0].trim()); break; }
      }
    });
    if (n > 1) return { n, raw: raw.join(", ") };
    if ((m = new RegExp("(?:^|[^a-z])(alone|on my own|by myself|just me|single[- ]handed)" + NB).exec(t))) return { n: 1, raw: m[1] };
    return null;
  }

  function extract(text, pack, opts) {
    opts = opts || {};
    const learned = opts.learned || {};
    let t = normalize(text, pack);
    const fields = [];
    const out = { fields, materials: [], status: null, statusSure: false, route: [], component: null, place: null };
    if (!t.trim()) return out;

    // Raum / Ort (Liste kommt aus dem Pack)
    const places = findTerms(t, pack.places || [], learned, "place");
    // Verneint ist ein Ort nur, wenn das Verneinungswort direkt an ihm hängt („nicht im …“).
    // Steht es weiter vorn im Satz, verneint es etwas anderes, nicht den Ort (Codex, Lauf 8b)
    // dazwischen dürfen nur Verhältnis- und Geschlechtswörter und danach höchstens ein Beiwort stehen; „nicht mehr im …“ verneint den Ort nicht (Codex, Läufe 8c und 8d)
    const L0 = Lg(pack), one = "(?:\\p{L}+\\s+)?", two = "(?:\\p{L}+\\s+){0,2}";
    const negRx = new RegExp("(?:^|[^\\p{L}])(?:(?:" + L0.neg + ")\\s+(?:(?:(?:" + L0.negAt + ")\\s+){1,2}" + two + ")?|(?:" + L0.negDirect + ")\\s+" + one + ")$", "u");
    const affirmed = places.filter((h) => !negRx.test(t.slice(0, h.start)));
    const place = affirmed[0];
    // steht im selben Satzteil vor dem Ort irgendein Verneinungswort, bleibt der Ort Vorschlag: enge Muster treffen nie jede Formulierung (Läufe 8e, 8f)
    const negAny = new RegExp("(?:^|[^\\p{L}])(?:" + L0.neg + "|" + L0.negDirect + "|" + L0.negWide + ")(?![\\p{L}])", "u");
    const sentence0 = (pos) => { const a = Math.max(t.lastIndexOf(".", pos), t.lastIndexOf(";", pos)) + 1, r = t.slice(pos).search(/[.;]/); return t.slice(a, r < 0 ? t.length : pos + r); };
    const partEnd = (pos) => { const r = t.slice(pos).search(/[.;]|,(?!\d)/); return r < 0 ? t.length : pos + r; };
    const partStart = (pos) => { const b = t.slice(0, pos); return Math.max(b.lastIndexOf("."), b.lastIndexOf(";"), b.search(/,(?!\d)[^,]*$/)) + 1; };
    if (place && affirmed.every((h) => h.item.id === place.item.id)) out.place = { id: place.item.id, label: place.item.label, sure: !place.learned && !negAny.test(t.slice(partStart(place.start), partEnd(place.end))) && !new RegExp("(?:^|[^\\p{L}])(?:" + L0.negWide + ")(?![\\p{L}])", "u").test(sentence0(place.start)), raw: place.raw };

    // Bauteil. Nichts gesagt: das Gerät des Einsatzes als Vorschlag (gelb), außer es wurde ein anderer Raum genannt
    const comps = findTerms(t, pack.components || [], learned, "component");
    // wie beim Ort: ein Verneinungs- oder Berichtigungswort im selben Satz lässt das Bauteil Vorschlag bleiben (Lauf 9a)
    const sentence = (pos) => { const a = Math.max(t.lastIndexOf(".", pos), t.lastIndexOf(";", pos)) + 1, r = t.slice(pos).search(/[.;]/); return t.slice(a, r < 0 ? t.length : pos + r); };
    if (comps.length) out.component = { id: comps[0].item.id, label: comps[0].item.label, sure: !comps[0].learned && !negAny.test(sentence(comps[0].start)), raw: comps[0].raw };
    else if (opts.defaultComponent && !out.place) {
      const c = (pack.components || []).find((x) => x.id === opts.defaultComponent);
      if (c) out.component = { id: c.id, label: c.label, sure: false, raw: "" };
    }

    // Störcode
    let work = t;
    const blank = (w, a, b) => w.slice(0, a) + " ".repeat(b - a) + w.slice(b);
    // mehrere verschiedene Codes im selben Satz: alle bleiben stehen, das Feld gilt nicht als sicher (Codex, Lauf 8d)
    const codes = [];
    for (const p of (pack.code && pack.code.patterns) || []) {
      const re = new RegExp(p, "gi");
      let m;
      while ((m = re.exec(work))) {
        const code = m.length > 2 && m[2] ? (m[1] + m[2]).toUpperCase() : m[1].toUpperCase();
        if (!codes.some((c) => c.code === code)) codes.push({ code, raw: m[0].trim() });
        work = blank(work, m.index, m.index + m[0].length);
      }
    }
    // folgt auf den Code eine Aufzählung mit einem weiteren kurzen Kürzel (Buchstaben und Ziffern), gilt er ebenfalls nicht als sicher
    // steht im selben Satz ein weiteres kurzes Kürzel aus Buchstaben und Ziffern, kann es ein zweiter oder der berichtigte Code sein: nicht sicher (Läufe 8d–9a)
    const more = codes.length === 1 && (() => {
      const at = t.indexOf(codes[0].raw), a = Math.max(t.lastIndexOf(". ", at), t.lastIndexOf(";", at)) + 1, r = t.slice(at + codes[0].raw.length).search(/\.(?:\s|$)|;/);
      const rest = blank(t, at, at + codes[0].raw.length).slice(a, r < 0 ? t.length : at + codes[0].raw.length + r);
      return /(?:^|[^\p{L}\d])(?=\p{L}{0,3}\d)(?=\d{0,3}\p{L})[\p{L}\d]{2,6}(?![\p{L}\d])/u.test(rest);
    })(), moreBefore = false;
    if (codes.length) fields.push({ key: "code", label: pack.code.label, value: codes.map((c) => c.code).join(" / "), unit: "", sure: codes.length === 1 && !more && !moreBefore, raw: codes.map((c) => c.raw).join(" ") });

    // Typangabe am Ende eines Katalogartikels (Zahl mit Einheit). Eine Größe mit derselben Einheit direkt vor oder nach dem Artikelwort
    // wird nie ein sicherer Messwert:
    // – gleich der Typangabe, kein Wort für „gemessen“ im Satzteil: gehört zum Artikel, kein Messwert
    // – sonst: als Messwert zählt sie nur, wenn kein anderer Wert für das Feld gesagt wurde, und dann zur Prüfung
    // – abweichend von der Typangabe: das Material bleibt offen (Codex, Läufe 5w, 8b–8e)
    // Seit Lauf 8f gilt das für jede solche Größe im selben Satz, nicht nur direkt am Wort („mit 6 …“, „(6 …)“, „: 6 …“).
    // Ausgenommen ist ein Wert, vor dem die Bezeichnung eines Messfelds steht.
    const specs = {}, doubtNear = [], doubtFar = [];
    // claimed: ein Messfeld, dessen Muster mit seinem eigenen Stichwort beginnt, liest genau diese Zahl (Rückschritt aus Lauf 9b)
    const claimed = (from, to, unit) => (pack.measures || []).some((ms) => {
      if (!ms.pattern || String(ms.unit || "").toLowerCase() !== unit) return false;
      const rx = new RegExp(ms.pattern, "gi"); let x;
      while ((x = rx.exec(t))) { if (/^\p{L}/u.test(x[0]) && x.index < from && x.index + x[0].length >= from + 1) return true; if (!x[0]) rx.lastIndex++; }
      return false;
    });
    const named = (pos, labels, min) => { const lead = t.slice(Math.max(min || 0, pos - 40), pos).split(/,(?!\d)/).pop(); return labels.some((l) => { const i = lead.lastIndexOf(l); return i >= 0 && !/\p{L}/u.test(lead[i - 1] || " ") && lead.length - (i + l.length) <= 14; }); };
    const measuredRx = new RegExp("(?:^|[^\\p{L}])(?:" + Lg(pack).measured + ")(?![\\p{L}])", "u");
    findTerms(t, pack.articles || [], learned, "article").forEach((h) => {
      const spec = h.item.label.toLowerCase().match(/(?:^|\s)(\d+(?:[.,]\d+)?)\s*([\p{L}%°]+)$/u);
      if (!spec) return;
      const a = Math.max(t.lastIndexOf(".", h.start), t.lastIndexOf(";", h.start)) + 1, rest = t.slice(h.end).search(/[.;]/), b = rest < 0 ? t.length : h.end + rest;
      // das Wort für „gemessen“ gilt für die Zahl am Artikel nur, wenn es im selben Satzteil (zwischen zwei Beistrichen) steht (Codex, Läufe 9b und 9c)
      const pa = Math.max(a, t.slice(0, h.start).search(/,(?!\d)[^,]*$/) + 1), pr = t.slice(h.end).search(/,(?!\d)|[.;]/), pb = pr < 0 ? t.length : h.end + pr;
      const measured = measuredRx.test(t.slice(pa, Math.max(pb, pa)));
      // der volle Artikelname wurde gesagt: seine Typangabe ist ebenfalls kein sicherer Messwert
      if (h.raw === h.item.label.toLowerCase()) {
        const from = h.end - spec[0].trimStart().length;
        if (measured) doubtNear.push([from, h.end]); else work = blank(work, from, h.end);
      }
      const labels = (pack.measures || []).filter((ms) => String(ms.unit || "").toLowerCase() === spec[2] && ms.label).map((ms) => ms.label.toLowerCase());
      const rx = new RegExp("(\\d+(?:,\\d+)?)[\\s-]*" + escRe(spec[2]) + "(?![\\p{L}])", "gu"), seg = t.slice(a, b);
      let m;
      while ((m = rx.exec(seg))) {
        const from = a + m.index, to = from + m[0].length;
        if (from < h.end && to > h.start) continue;
        const near = (from >= h.end && /^\p{L}{0,2}[\s,-]+$/u.test(t.slice(h.end, from))) || (to <= h.start && /^[\s,-]+$/.test(t.slice(to, h.start)));
        // eigens benannter Messwert: die volle Bezeichnung des Felds steht im selben Satzteil vor der Zahl – nie für eine Zahl direkt am Artikel
        if (!near && (named(from, labels, Math.max(a, from >= h.end ? h.end : 0)) || claimed(from, to, spec[2]))) continue;
        const same = toNum(m[1]) === toNum(spec[1]);
        if (!same) specs[h.start] = false;
        // „gemessen“ zählt auch, wenn es im Satzteil der Zahl selbst steht („am …, 3 … gemessen“; Codex, Lauf 9d)
        const na = Math.max(a, t.slice(0, from).search(/,(?!\d)[^,]*$/) + 1), nr = t.slice(to).search(/,(?!\d)|[.;]/), nb = nr < 0 ? t.length : to + nr;
        const meas = measured || measuredRx.test(t.slice(na, Math.max(nb, na)));
        if (same && near && !meas) work = blank(work, from, to); else (near ? doubtNear : doubtFar).push([from, to]);
      }
    });

    // Messwerte (spezifische zuerst, verbrauchter Text wird entfernt).
    // types: gilt nur für diese Eintragsarten. options: Auswahl statt Zahl. kind "duration": Dauer in Minuten.
    // zero: Worte, die „0“ bedeuten. altUnits: andere Einheit, wenn sie so gesagt wurde.
    let forced = null;
    (pack.measures || []).forEach((ms) => {
      if (ms.types && !ms.types.includes(opts.type)) return;
      const push = (value, unit, raw) => fields.push({ key: ms.key, label: ms.label, value, unit: unit || "", sure: true, raw: String(raw || "").trim() });
      if (ms.options) {
        const o = findOption(work, ms.options);
        if (o) {
          push(o.opt.value, ms.unit, o.raw);
          if (o.opt.status) forced = o.opt.status;
          work = work.slice(0, o.start) + " ".repeat(o.end - o.start) + work.slice(o.end);
        }
        return;
      }
      if (ms.kind === "duration") {
        const tm = extractTime(work, pack);
        if (tm) { push(fmtNum(Math.round(tm.h * 60), pack.lang), ms.unit || "min", tm.raw); work = work.replace(tm.raw, " ".repeat(tm.raw.length)); }
        return;
      }
      // Null-Worte zuerst, sonst läse das Muster die nächste Zahl im Satz
      // alle Null-Aussagen zu diesem Feld werden ausgeblendet (längste zuerst), nicht nur die erste (Lauf 10a)
      const zs = (ms.zero || []).filter((w) => work.includes(w)).sort((a, b) => b.length - a.length), z = zs[0];
      let wz = work; zs.forEach((w) => { while (wz.includes(w)) wz = wz.replace(w, " ".repeat(w.length)); });
      // steht daneben eine eigene, benannte Zahl für dieses Feld („zunächst kein …, am Ende … 0,5“), gilt die Zahl, zur Prüfung (Lauf 9b.5)
      // … und nur, wenn diese Nennung nicht selbst verneint ist („kein erkennbarer … bei 6 bar“ bleibt eine Null-Aussage) (Lauf 10b)
      const zm = z && /^(?:\(\?:)?\p{L}/u.test(ms.pattern) ? new RegExp(ms.pattern, "i").exec(wz) : null;
      const zLead = zm ? wz.slice(Math.max(0, zm.index - 40), zm.index) : "";
      const zAlso = !!zm && !new RegExp("(?:^|[^\\p{L}])(?:" + (Lg(pack).none || "\u0000") + ")(?![\\p{L}])", "u").test(zLead.slice(Math.max(zLead.lastIndexOf("."), zLead.lastIndexOf(","), zLead.lastIndexOf(";"), zLead.lastIndexOf("!"), zLead.lastIndexOf("?")) + 1));
      if (z && !zAlso) { push("0", ms.unit, z); work = work.replace(z, " ".repeat(z.length)); return; }
      if (zAlso) work = wz;
      // eine fragliche Artikelgröße zählt nur, wenn sonst kein Wert für dieses Feld gesagt wurde
      const without = (list) => list.reduce((w, r) => blank(w, r[0], r[1]), work);
      let m = new RegExp(ms.pattern, "i").exec(without(doubtNear.concat(doubtFar))), unsure = false;
      const far = new RegExp(ms.pattern, "i").exec(without(doubtNear)), any = new RegExp(ms.pattern, "i").exec(work);
      // gibt es neben einem unbenannten Wert auch eine fragliche Größe, stehen zwei Werte zur Wahl: der erste im Text, zur Prüfung (Codex, Lauf 8g)
      if (m && any && any.index !== m.index && !/^\p{L}/u.test(m[0]) && !named(m.index, [String(ms.label || "\u0000").toLowerCase()])) { m = far && far.index <= m.index ? far : m; unsure = true; }
      else if (!m) { m = far || any; unsure = !!m; }
      if (m) {
        // mehrere verschiedene Zahlen, die auf dieses Feld passen (Ist- und Sollwert, Wert und Artikelgröße): keiner gilt als sicher (Lauf 9a)
        const vals = new Set(); const gx = new RegExp(ms.pattern, "gi"); let x;
        // verschieden heißt auch: gleiche Zahl mit anderem Vorzeichen oder anderer Einheit (Lauf 9b.5)
        const altOf = (txt) => (ms.altUnits || []).find((u) => u.words.some((w) => new RegExp("(^|[^a-zäöüß])" + escRe(w) + NB).test(txt)));
        const minusWord = "(?:^|[^a-zäöüß])(?:" + ((pack.minusWords || ["minus"]).map(escRe).join("|")) + ")";
        const minusRx = new RegExp("(?:[-−]|" + minusWord + ")\\s*$"), minusBefore = new RegExp(minusWord + "\\s*$");
        // Vorzeichen: Zeichen oder Wort im Treffer vor der Zahl; beginnt der Treffer mit der Zahl, zählt nur ein Minus-WORT direkt davor (ein Strich wäre dort auch ein Bereich „2-3“) (Lauf 10a)
        const neg = (hit, at, num) => { const pre = hit.slice(0, hit.indexOf(num)).toLowerCase(); return minusRx.test(pre) || (!pre.trim() && minusBefore.test(work.slice(Math.max(0, at - 12), at))); };
        const all = [];
        while ((x = gx.exec(work))) { const v = x.slice(1).find((y) => y != null); if (v != null) { const al = altOf(x[0]); vals.add((neg(x[0], x.index, v) ? "-" : "") + toNum(v) + "|" + (al ? al.unit : "")); all.push([x.index, x.index + x[0].length, x[0], x[0].slice(0, x[0].indexOf(v))]); } if (!x[0]) gx.lastIndex++; }
        if (vals.size > 1) { unsure = true; if (any && any.index < m.index && !/^\p{L}/u.test(m[0]) && !named(m.index, [String(ms.label || "\u0000").toLowerCase()])) m = any; }
        // ein Vorgabewort am Wert („… sollte … sein“, „Sollwert für … beträgt …“): keine Messung, nur zur Prüfung (Läufe 9b.5, 10a).
        // Es zählt im Treffer selbst oder im selben Satzteil kurz davor – nicht über ein Satzzeichen hinweg und nicht, wenn dort „gemessen“ steht
        if (Lg(pack).target) {
          const tRx = new RegExp("(?:^|[^\\p{L}])(?:" + Lg(pack).target + ")(?![\\p{L}])", "u");
          const lead = work.slice(Math.max(0, m.index - 40), m.index), cut = Math.max(lead.lastIndexOf("."), lead.lastIndexOf(","), lead.lastIndexOf(";"), lead.lastIndexOf(":"), lead.lastIndexOf("!"), lead.lastIndexOf("?"));
          const part = lead.slice(cut + 1), gi = m.slice(1).find((y) => y != null);
          let pe = m.index + m[0].length; const rest = /[.,;:!?]/.exec(work.slice(pe)); pe = rest ? pe + rest.index : work.length;
          if ((tRx.test(m[0].slice(0, m[0].indexOf(gi))) || tRx.test(part)) && !measuredRx.test(work.slice(m.index - part.length, pe))) unsure = true;
        }
        const g = m.slice(1).find((x) => x != null);
        let v = toNum(g);
        // Vorzeichen: „-5“, „− 5“ oder „minus 5“ direkt vor der Zahl (Wörter aus dem Pack, sonst „minus“)
        if (!isNaN(v) && neg(m[0], m.index, g)) v = -v;
        if (!isNaN(v)) {
          const alt = (ms.altUnits || []).find((u) => u.words.some((w) => new RegExp("(^|[^a-zäöüß])" + escRe(w) + NB).test(m[0])));
          push(fmtNum(v, pack.lang), alt ? alt.unit : ms.unit, m[0]);
          if (unsure || zAlso) fields[fields.length - 1].sure = false;
          work = blank(work, m.index, m.index + m[0].length);
          // weitere benannte Nennungen desselben Felds gehören zu diesem Feld und werden nicht als anderes Feld gelesen (Lauf 9b.5)
          // nur, wenn zwischen Name und Zahl kein Satzzeichen und kein anderer Feldname steht (Lauf 10a)
          // … und wenn kein anderes Feld mit seinem eigenen Muster dieselbe Zahl benannt beansprucht („… des Vordrucks Wasserdruck 1,5 bar“) (Lauf 10b)
          const claimedByOther = (r) => (pack.measures || []).some((o) => {
            if (o === ms || o.key === ms.key || !o.pattern || (o.types && !o.types.includes(opts.type))) return false;
            const ox = new RegExp(o.pattern, "gi"); let y;
            while ((y = ox.exec(work))) {
              if (!y[0]) { ox.lastIndex++; continue; }
              if (y.index > r[0] && y.index < r[1] && /^\p{L}/u.test(y[0]) && !/\p{L}/u.test(work.charAt(y.index - 1))) return true;
            }
            return false;
          });
          all.forEach((r) => { if (/^\p{L}/u.test(r[2]) && !/[.,;:!?]/.test(r[3]) && !claimedByOther(r)) work = blank(work, r[0], r[1]); });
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
        if (specs[h.start] === false) { out.materialUnclear = true; return; }
        let qty = null, unit = h.item.unit, sure = !h.learned;
        let m = new RegExp("(\\d+(?:,\\d+)?)\\s*(" + unitAlt + ")?\\s*(?:x\\s*)?(?:" + Lg(pack).fillers + ")?\\s*$").exec(before);
        if (!m) m = new RegExp("^[^\\d]{0,22}?(\\d+(?:,\\d+)?)\\s*(" + unitAlt + ")(?=[^a-zäöüß]|$)").exec(after);
        // Menge danach ohne Einheit („… order two“): nur, wenn der Satzteil dort endet
        if (!m) m = /^[^\d]{0,22}?(\d+)(?=\s*(?:[,.;]|$))/.exec(after);
        if (m) { qty = toNum(m[1]); if (m[2] && unitWords[m[2]]) unit = unitWords[m[2]]; }
        if (qty == null) { qty = 1; sure = false; }
        const existing = out.materials.find((x) => x.id === h.item.id);
        if (existing) return;
        out.materials.push({ id: h.item.id, label: h.item.label, qty, unit, sure, raw: h.raw });
      });
    }

    // Zeit und Personen – nur für Eintragsarten, die das verlangen (z. B. Arbeit nach Aufwand)
    const extra = opts.extraFields || [];
    if (extra.includes("zeit")) {
      const tm = extractTime(t, pack);
      if (tm) fields.push(Object.assign(kernField("zeit", pack), { value: fmtNum(Math.round(tm.h * 100) / 100, pack.lang), sure: true, raw: tm.raw.trim() }));
    }
    if (extra.includes("personen")) {
      const pp = extractPersons(t, pack);
      if (pp) fields.push(Object.assign(kernField("personen", pack), { value: String(pp.n), sure: true, raw: pp.raw }));
    }

    // Folgetermin
    const fu = pack.followUp;
    if (fu) {
      const day = fu.days.find((d) => t.includes(" " + d));
      if (day) {
        const L = Lg(pack), part = fu.parts.find((p) => t.includes(p));
        const up = (x) => x.charAt(0).toUpperCase() + x.slice(1);
        const v = up(day) + (part ? " " + (L.capAll ? up(part) : part) : "");
        fields.push({ key: "folge", label: L.labels.folge, value: v, unit: "", sure: true, raw: day });
      }
    }

    // Status
    const st = pack.status || {};
    const isOpen = hasAny(t, st.open), isDone = hasAny(t, st.done);
    if (isOpen) { out.status = "offen"; out.statusSure = true; }
    else if (isDone) { out.status = "erledigt"; out.statusSure = true; }
    else { out.status = opts.defaultStatus || "erledigt"; out.statusSure = false; }
    // Ein Auswahlwert kann den Status festlegen (ein Wert, der den Eintrag offen hält)
    if (forced) { out.status = forced; out.statusSure = true; }

    // Weiterleitung
    const route = new Set(opts.defaultRoute || []);
    (pack.routeRules || []).forEach((r) => { if (hasAny(t, r.words)) route.add(r.to); });
    if (out.materials.length && out.status === "offen") route.add("lager");
    if (fields.some((f) => f.key === "folge")) route.add("buero");
    out.route = Array.from(route);
    return out;
  }

  /* ---------- Schild am Gerät vorlesen: Marke, Typ und Angaben -> Felder (Liste und Muster aus dem Pack) ---------- */
  // Was beim Vorlesen von Bezeichnungen gesagt wird („206 Schrägstrich 5 Strich 5“, „206 stroke 5 dash 5“): je Sprache
  function readPlate(text, pack) {
    const pl = pack.plate; if (!pl) return [];
    const L = Lg(pack);
    let s = " " + String(text || "").replace(/[“”„"]/g, " ").replace(/\s+/g, " ") + " ";
    L.spoken.forEach(([w, ch]) => { s = s.replace(new RegExp("\\s*\\b" + w + "\\b\\s*", "gi"), ch); });
    s = s.replace(new RegExp("(\\d)\\s*(?:" + L.decWords.join("|") + ")\\s*(\\d)", "gi"), "$1" + L.dec + "$2");
    const found = {};
    (pl.fields || []).forEach((f) => {
      if (!f.pattern) return;
      const m = new RegExp(f.pattern, "i").exec(s); if (!m) return;
      let v = (m.slice(1).find((g) => g != null) || "").trim().replace(/[.,;:]+$/, "");
      if (f.compact) v = v.replace(/\s+/g, "");
      if (f.upper) v = v.toUpperCase();
      if (f.unit) v = v.replace(/[.,]/, L.dec);
      if (v) found[f.key] = { v, start: m.index, end: m.index + m[0].length };
    });
    // Marke aus der Liste des Packs (plate.makers), in dessen Schreibweise
    const makers = (pl.makers || []).map((x) => ({ id: x.label, label: x.label, syn: x.syn || [] }));
    const mh = findTerms(s.toLowerCase(), makers, null, "maker")[0];
    if (mh) found.maker = { v: mh.item.label, start: mh.start, end: mh.end };
    // Typ: nach einem Wort aus plate.typeWords oder gleich nach der Marke, bis zum Komma oder zur nächsten Angabe
    if ((pl.fields || []).some((f) => f.key === "type") && !found.type) {
      const tw = pl.typeWords || [];
      const kw = tw.length ? new RegExp("(^|[^a-zäöüß])(?:" + tw.map(escRe).join("|") + ")" + NB + "\\s*:?\\s*", "i").exec(s) : null;
      const from = kw ? kw.index + kw[0].length : found.maker ? found.maker.end : -1;
      if (from >= 0) {
        let to = s.length;
        const stop = s.slice(from).search(/[,;]|\.\s/); if (stop >= 0) to = from + stop;
        Object.values(found).forEach((x) => { if (x.start >= from && x.start < to) to = x.start; });
        const v = s.slice(from, to).trim().replace(/[.,;:-]+$/, "").trim();
        if (v && v.length <= 48) found.type = { v, sure: !!kw };
      }
    }
    return (pl.fields || []).filter((f) => found[f.key]).map((f) => ({ key: f.key, label: f.label, value: found[f.key].v, unit: f.unit || "", sure: found[f.key].sure !== false }));
  }

  /* ---------- Checklisten: welche gilt, welche Fotos fehlen ---------- */
  const Checklists = {
    // Liste, die zum Gerät des Einsatzes passt; eine Liste mit „kinds“ gilt nur für diese Einsatzarten
    forJob(job, pack) {
      const all = pack.checklists || [];
      if (job.checklist && job.checklist.id) { const cur = all.find((c) => c.id === job.checklist.id); if (cur) return cur; }
      const list = all.filter((c) => (c.for || []).includes(job.asset.component));
      return list.find((c) => (c.kinds || []).includes(job.kind)) || list.find((c) => !c.kinds) || null;
    },
    // Punkte mit Foto-Pflicht, die abgehakt (in Ordnung oder Mangel) sind, aber noch kein Foto haben
    missingPhotos(job, pack) {
      if (!job.checklist) return [];
      const cl = (pack.checklists || []).find((c) => c.id === job.checklist.id); if (!cl) return [];
      return cl.items.filter((x) => { const v = job.checklist.items[x.id] || {}; return x.photo && (v.s === "ok" || v.s === "bad") && !(v.photos || []).length; });
    },
  };

  /* ---------- Sprache: Spracherkennung oder Tastatur ---------- */
  // In der App aus dem Store (Capacitor) liegen die nativen Teile unter window.Capacitor.Plugins
  const native = (name) => { const C = typeof window !== "undefined" && window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins ? C.Plugins[name] || null : null; };
  const Speech = {
    kind: "none",
    /*WEB-ANFANG*/_dict: null, /*WEB-ENDE*/_nat: null, _last: "", _active: false, _sid: null, _ptt: false,
/*WEB-ANFANG*/
    _rec: null,
/*WEB-ENDE*/
    _handlers: null,
    async init() {
/*WEB-ANFANG*/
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
/*WEB-ENDE*/
      try {
        const N = native("SpeechRecognition");
        if (N && (await N.available()).available) {
          this._nat = N; this.kind = "native";
          // Android 13+ hört mit keepListeningMs über Sprechpausen weiter: fertige Abschnitte kommen in „accumulated“, der laufende in matches
          // Formate des Plugins: Schluss/erzwungen mit accumulatedText (ganzer Text), Neustart mit accumulated (enthält den Abschnitt schon),
          // Abschnitt fertig nur accumulated, laufend accumulated (bisherige Abschnitte) + matches (laufender Abschnitt)
          N.addListener("partialResults", (e) => {
            if (!this._active) return;
            const cur = ((e.matches || [])[0] || "").trim();
            if (this._ios) { // iPhone: Text selbst zusammensetzen, siehe _iosText
              const t = this._iosText(cur, !!e.isRestarting);
              if (!t) return;
              this._heard = true; this._last = t; this._handlers && this._handlers.partial(t); return;
            }
            const t = (e.accumulatedText != null ? e.accumulatedText
              : e.isRestarting ? (e.accumulated || cur)
              : [e.accumulated || "", cur].filter(Boolean).join(" ")).trim();
            if (!t) return; // ein leeres Endergebnis löscht den zuletzt erkannten Text nicht
            this._last = t; this._handlers && this._handlers.partial(t);
          });
          N.addListener("listeningState", (e) => {
            const h = this._handlers; if (!h) return;
            // Meldungen eines früheren Versuchs zählen nicht, auch wenn sie erst nach dem neuen Start eintreffen (siehe _owner)
            if (e.sessionId != null && this._owner(e.sessionId) !== this._try) return;
            if (e.sessionId != null && this._dead && this._dead.has(e.sessionId)) return;
            if (e.state === "startingListening" && e.sessionId != null) { this._pend = e.sessionId; return; }
            if (e.status === "started") { if (e.sessionId != null && e.sessionId === this._oldSid) return; this._sid = e.sessionId; if (this._active) h.state("listening"); }
            if (e.status === "stopped") {
              if (e.sessionId != null && this._sid != null && e.sessionId !== this._sid) return; // alte Sitzung
              if (e.sessionId != null && this._sid == null && e.sessionId === this._oldSid) return; // „stopped“ des vorigen Versuchs
              this._finish();
            }
          });
          // Fehlercodes genau zuordnen: Android liefert NO_MATCH/SPEECH_TIMEOUT/NETWORK_TIMEOUT…, iOS DOMAIN_CODE (z. B. KAFASSISTANTERRORDOMAIN_1110 = nichts gehört)
          // iOS nach Apples Liste: 1110 nichts erkannt, 1700/201 nicht erlaubt bzw. Diktat aus, kLSR 301 abgebrochen (kein Fehler)
          N.addListener("error", (e) => {
            const h = this._handlers; if (!h || !this._active) return; const c = String((e && e.code) || "").toUpperCase();
            if (e && e.sessionId != null && this._owner(e.sessionId) !== this._try) return;
            if (e && e.sessionId != null && this._dead && this._dead.has(e.sessionId)) return;
            if (e && e.sessionId != null && this._sid != null && e.sessionId !== this._sid) return; // alte Sitzung
            if (e && e.sessionId != null && this._sid == null && e.sessionId === this._oldSid) return;
            clearTimeout(this._stopT);
            if (/^KLSRERRORDOMAIN_301$/.test(c)) { this._finish(!this._userStop); return; } // 301 nach Nutzerstopp: normales Ende; sonst Abbruch
            const kind = /INSUFFICIENT_PERMISSIONS|PERMISSION|DENIED|NOT_?ALLOWED|^KAFASSISTANTERRORDOMAIN_(1700|201)$|^KLSRERRORDOMAIN_201$/.test(c) ? "not_granted"
              : /^(NO_MATCH|SPEECH_TIMEOUT)$|^KAFASSISTANTERRORDOMAIN_1110$/.test(c) ? "no_speech"
              : /^(AUDIO|RECOGNIZER_BUSY)$/.test(c) ? "audio_conflict"
              : /^(NETWORK|NETWORK_TIMEOUT|SERVER|SERVER_DISCONNECTED)$/.test(c) ? "network" : "upstream_error";
            const t = this._last; this._last = ""; this._active = false; // das folgende „stopped“ gehört zu diesem Fehler
            if (t && kind !== "not_granted") { h.partial(""); h.final(" " + t, true); } // true: nur Zwischenstand, Sitzung brach ab
            h.error(kind);
          });
          return;
        }
      } catch (e) { /* weiter */ }
/*WEB-ANFANG*/
      // in der App aus dem Store nie auf die Browser-Erkennung ausweichen: in der Android-WebView gibt es sie nur zum Schein.
      // Ohne Erkennung am Gerät bleibt die Mikrofon-Taste der Tastatur
      const C = window.Capacitor; if (C && C.isNativePlatform && C.isNativePlatform()) return;
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR && !window.claude) this.kind = "webspeech";
/*WEB-ENDE*/
    },
    available() { return this.kind !== "none"; },
    // Wem gehört eine Sitzungs-ID? Das Plugin vergibt sie (iOS und Android) fortlaufend und nur in start(), in der Reihenfolge
    // der Aufrufe. Vorher abgelehnte Aufrufe bekommen keine; auf iOS kann ein Aufruf nach Vergabe noch abgelehnt werden (dann
    // ist seine ID schon zugeordnet). Darum: jede neue ID gehört zum ältesten Startaufruf ohne ID.
    _nstart(opts, my) {
      (this._calls = this._calls || []).push(my);
      return this._nat.start(opts).catch((err) => {
        const i = this._calls.indexOf(my); if (i >= 0) this._calls.splice(i, 1); // abgelehnt: noch ausstehende Zuordnung entfernen
        throw err;
      });
    },
    _owner(sid) {
      const m = (this._sidTry = this._sidTry || new Map());
      if (!m.has(sid)) { const t = (this._calls || []).shift(); if (t == null) return this._try; m.set(sid, t); } // unbekannt: wie bisher behandeln
      return m.get(sid);
    },
    // iPhone: Apples Erkennung beginnt nach einer Sprechpause oft einen neuen Abschnitt; „matches“ enthält dann nur noch den neuen
    // Teil, das Plugin merkt sich den alten nicht. Darum hier: fertige Abschnitte in _done, der laufende in _seg.
    // Neuer Abschnitt = Text schrumpft auf weniger als die Hälfte, oder er wird kürzer und beginnt mit einem anderen Wort.
    // Eine bloße Korrektur durch Apple ändert einzelne Wörter, halbiert den Text aber nicht.
    _iosText(cur, restarting) {
      const words = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
      const join = (a, b) => [a, b].filter(Boolean).join(" ");
      if (restarting) { this._done = join(this._done, cur || this._seg); this._seg = ""; return this._done; }
      if (!cur) return join(this._done, this._seg);
      // neue Apple-Erkennung (iOS 26): sie meldet den laufenden Abschnitt immer ganz und schließt ihn selbst ab (isRestarting).
      // Darum hier nur ersetzen, nie raten: eine verworfene Hypothese („15 Millibar“ → „Vordruck“) darf nicht im Bericht bleiben
      if (this._modern) { this._seg = cur; return join(this._done, this._seg); }
      const p = words(this._seg || ""), c = words(cur);
      if (p.length && c.length) {
        // Wörter gelten als gleich, wenn eines mit dem anderen beginnt (Ventil/Ventile, 28/F28 nicht) – Apple korrigiert oft nur Endungen
        const same = (x, y) => x === y || (Math.min(x.length, y.length) >= 3 && (x.startsWith(y) || y.startsWith(x)));
        const pool = p.slice(); let hit = 0;
        c.forEach((w) => { const i = pool.findIndex((x) => same(x, w)); if (i >= 0) { hit++; pool.splice(i, 1); } });
        // Fortsetzung oder Korrektur: der bisherige Text steckt großteils im neuen (er wächst), der neue großteils im bisherigen
        // (Apple bessert nach), oder beide beginnen gleich (z. B. „Druck eins Komma vier bar“ → „Druck 1,4 bar“).
        // Neuer Abschnitt: kaum gemeinsame Wörter und anderer Anfang, oder der Text fällt von mindestens drei Wörtern
        // auf weniger als die Hälfte (Apple beginnt nach der Pause von vorn)
        const fresh = (hit / c.length < 0.6 && hit / p.length < 0.6 && !same(c[0], p[0])) || (p.length >= 3 && c.length * 2 < p.length);
        if (fresh) this._done = join(this._done, this._seg);
      }
      this._seg = cur;
      return join(this._done, this._seg);
    },
    // Sitzung beenden und den bis dahin erkannten Text abliefern (genau einmal)
    // neue Apple-Erkennung: zwei Diktate über 4 s ohne ein einziges Wort → auf diesem Gerät die bisherige nehmen
    // (manche iOS-26-Geräte starten sie, liefern aber nie Text)
    legacyOnly() { try { return +localStorage.getItem("feldapp-sprache-leer") >= 2; } catch (e) { return false; } },
    _noteModern() {
      if (!this._modern) return; this._modern = false;
      try {
        if (this._heard) localStorage.removeItem("feldapp-sprache-leer");
        else if (Date.now() - this._t0 > 4000) localStorage.setItem("feldapp-sprache-leer", String((+localStorage.getItem("feldapp-sprache-leer") || 0) + 1));
      } catch (e) { /* ohne Speicher: nichts merken */ }
    },
    // cut: Sitzung endete ohne Stopp durch den Nutzer – der letzte Stand ist nur ein Zwischenstand
    _finish(cut) {
      clearTimeout(this._stopT); this._noteModern(); if (!this._active) return;
      this._active = false; const h = this._handlers, t = this._last; this._last = "";
      // _cutStop: der Stopp kam vom System (App im Hintergrund), nicht vom Nutzer – auch das ist ein Abbruch (Codex, Lauf 8d)
      cut = cut || this._cutStop; this._cutStop = false;
      if (h) { h.partial(""); if (t) h.final(" " + t, !!cut); h.state("idle", "stopped"); }
    },
    // muss synchron aus einem Tipp heraus aufgerufen werden
    start(handlers, lang, hints) {
      this._userStop = false; this._cutStop = false;
      this._handlers = handlers;
/*WEB-ANFANG*/
      if (this.kind === "dictation") {
        this._dict.start().catch((err) => handlers.error(err && err.code || "upstream_error"));
        return;
      }
/*WEB-ENDE*/
      if (this.kind === "native") {
        clearTimeout(this._stopT); // ein Aufräum-Timer des vorigen Versuchs darf diesen nicht beenden
        const N = this._nat; this._last = ""; this._done = ""; this._seg = ""; this._active = true; if (this._sid != null) this._oldSid = this._sid;
        (this._dead = this._dead || new Set()); [this._sid, this._pend].forEach((x) => { if (x != null) this._dead.add(x); }); this._pend = null;
        this._sid = null; handlers.state("starting");
        const my = this._try = (this._try || 0) + 1; const mine = () => this._active && my === this._try; // späte Antworten eines früheren Versuchs zählen nicht
        const opts = { language: lang || "de-AT", partialResults: true, popup: false, maxResults: 1 };
        // Fachwörter des Packs: Apples Erkennung trifft sie damit öfter (Android ignoriert sie)
        if (hints && hints.length) opts.contextualStrings = hints.slice(0, 100);
        const C = window.Capacitor, android = C && C.getPlatform && C.getPlatform() === "android";
        const av = android ? +((navigator.userAgent.match(/Android (\d+)/) || [])[1] || 0) : 0;
        // Android 13+: segmentierte Sitzung bis zu 2 Minuten; sonst neu starten, solange gesprochen wird.
        // Die Kennung im User-Agent ist oft auf „Android 10“ eingefroren: nur eine gemeldete 13+ gilt, alles andere nimmt den sicheren Weg
        this._ios = !android;
        // iPhone: ebenfalls mit Neustart, solange die Aufnahme läuft (Apple beendet eine Erkennung nach Pausen bzw. etwa einer Minute)
        this._ptt = (android && av < 13) || !android;
        if (android && !this._ptt) opts.keepListeningMs = 120000;
        if (this._ptt) opts.continuousPTT = true;
        N.requestPermissions().then((p) => {
          if (my !== this._try) return;
          if (p && p.speechRecognition && p.speechRecognition !== "granted") { if (this._active) { this._active = false; handlers.error("not_granted"); } return; }
          if (!mine()) return; // schon wieder losgelassen
          // Halten-Zustand erst sicher setzen (löscht im Plugin alte Teilergebnisse), dann starten
          // scheitert das, gilt der Start als gescheitert (sonst endete das Diktat bei der ersten Pause)
          return (this._ptt && N.setPTTState ? N.setPTTState({ held: true }) : Promise.resolve()).then(() => {
          if (!mine()) return;
          // iPhone: wenn die Sprache auf dem Gerät erkannt werden kann, dort erkennen (kein Ton an Apple, geht auch ohne Netz).
          // Ab iOS 26 die neue Erkennung von Apple (SpeechAnalyzer): für lange Diktate mit Pausen gebaut und deutlich genauer.
          // Lieferte sie auf diesem Gerät einmal gar nichts, bleibt es bei der bisherigen.
          if (android || !N.isOnDeviceRecognitionAvailable) return this._nstart(opts, my);
          const legacy = this.legacyOnly(), key = opts.language + (legacy ? "|alt" : "|neu");
          // Antwort { available, modern }: „modern“ meldet das Plugin selbst (die Systemversion im User-Agent bleibt ab iOS 26 auf 18)
          const ond = this._ond && key in this._ond ? Promise.resolve(this._ond[key])
            : N.isOnDeviceRecognitionAvailable({ language: opts.language, preferLegacyRecognizer: legacy }).then((r) => ({ on: !!(r && r.available), modern: !!(r && r.modern === true) })).catch(() => null);
          return ond.then((res) => {
            if (res !== null) (this._ond = this._ond || {})[key] = res; // nur eine sichere Antwort merken
            if (!mine()) return;
            const on = !!(res && res.on);
            if (on) { opts.useOnDeviceRecognition = true; opts.preferLegacyRecognizer = legacy; }
            this._modern = on && !legacy && res.modern; this._heard = false; this._t0 = Date.now();
            return this._nstart(opts, my);
          });
          });
        }).catch((err) => {
          // stop() während „Mikrofon startet…“ lehnt den Start ab: das ist kein Fehler
          if (!mine() || /stopped before/i.test(String((err && err.message) || err))) return;
          this._active = false; handlers.error("upstream_error");
        });
        return;
      }
/*WEB-ANFANG*/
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
/*WEB-ENDE*/
    },
    stop(cut) {
      this._cutStop = !!cut;
/*WEB-ANFANG*/
      if (this.kind === "dictation" && this._dict) return this._dict.stop().catch(() => {});
/*WEB-ENDE*/
      if (this.kind === "native" && this._nat) {
        this._userStop = true;
        if (this._ptt && this._nat.setPTTState) this._nat.setPTTState({ held: false }).catch(() => {});
        if (this._active && this._sid == null) this._finish(); // noch nicht gestartet: selbst beenden, das Plugin meldet dann nichts mehr
        // meldet das Plugin kein „stopped“, nach 3 s selbst aufräumen
        else if (this._active) { clearTimeout(this._stopT); const my = this._try; this._stopT = setTimeout(() => { if (my === this._try) this._finish(); }, 3000); }
        return this._nat.stop().catch(() => {});
      }
/*WEB-ANFANG*/
      if (this._rec) { try { this._rec.stop(); } catch (e) {} }
/*WEB-ENDE*/
      return Promise.resolve();
    },
  };

/*WEB-ANFANG*/
  /* ---------- Original-Aufnahme: läuft neben der Erkennung mit (nur eigenständige App) ---------- */
  const Recorder = {
    supported: !!(typeof navigator !== "undefined" && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== "undefined") && !(typeof window !== "undefined" && window.claude) && !native("SpeechRecognition"),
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
/*WEB-ENDE*/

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

  /* ---------- Zeiten: Arbeitszeit pro Person ---------- */
  const Times = {
    minutes(a, b) { if (!a || !b) return 0; return Math.max(0, Math.round((new Date(b) - new Date(a)) / 60000)); },
    // Wer vor Ort war. Ohne Eintrag: nur die Person mit diesem Handy („me“), mit der Zeit des Einsatzes
    crew(job, roles) { return job.crew && job.crew.length ? job.crew : [{ id: "me", name: "", role: roles && roles[0] ? roles[0].id : "", min: null }]; },
    person(p, job, nowIso) { return p.min != null ? p.min : this.minutes(job.arrivedAt, job.leftAt || nowIso); },
  };

  /* ---------- Berichte: welche Vorlagen gelten, was hineinkommt ---------- */
  function fieldNum(e, key) { const f = (e.fields || []).find((x) => x.key === key); return f && String(f.value).trim() !== "" ? toNum(f.value) : NaN; }
  const Reports = {
    // Vorlagen, die für diesen Einsatz gelten (Hauptbericht immer, andere nur bei passenden Einträgen)
    forJob(job, pack) {
      return (pack.reports || []).filter((r) => {
        if (!r.when) return true;
        const byType = (r.when.types || []).length > 0 && job.entries.some((e) => r.when.types.includes(e.type));
        const byCheck = !!r.when.checklistBad && !!job.checklist && Object.values(job.checklist.items || {}).some((x) => x && x.s === "bad");
        return byType || byCheck;
      });
    },
    title(job, pack, tpl) { const k = (pack.jobKinds || []).find((x) => x.id === job.kind) || (pack.jobKinds || [])[0] || {}; return tpl.title || k.report || ""; },
    sections(job, pack, tpl) { const k = (pack.jobKinds || []).find((x) => x.id === job.kind) || {}; return (!tpl.title && k.sections) || tpl.sections || []; },
    entries(job, tpl) { return tpl.types ? job.entries.filter((e) => tpl.types.includes(e.type)) : job.entries.slice(); },
    // Zeit × Personen; ohne Zeitangabe 0
    hours(e) { const h = fieldNum(e, "zeit"); if (isNaN(h)) return 0; const p = fieldNum(e, "personen"); return h * (isNaN(p) || p < 1 ? 1 : p); },
    // Einträge der Vorlage plus Checklisten-Punkte mit „Mangel“
    defects(job, pack, tpl) {
      const list = this.entries(job, tpl).map((e) => ({ e }));
      const cl = job.checklist && (pack.checklists || []).find((c) => c.id === job.checklist.id);
      if (cl && tpl.when && tpl.when.checklistBad) cl.items.forEach((x) => { const v = job.checklist.items[x.id]; if (v && v.s === "bad") list.push({ check: x, v }); });
      return list;
    },
  };

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ---------- Vollversion: drei eigene Einsätze sind frei, danach einmaliger Kauf (Johannes 14.12.2026, Konsortium Lauf 7a) ----------
     Gezählt wird jeder eigene Einsatz beim Anlegen und jedes Beispiel, das als eigener Einsatz behalten wird. Der Zähler geht nie
     zurück – auch nicht durch „Alles löschen“, eine eingespielte Sicherung oder eine Neuinstallation (Schlüsselbund). Die Schranke
     gilt nur, wo der Kauf möglich ist (iPhone-App mit Kaufmodul); begonnene Einsätze und alle Berichte bleiben immer frei. */
  const License = {
    FREE: 3,
    // größter bekannter Stand aus Gerätespeicher und Schlüsselbund; kaputte Werte zählen als 0
    used(...values) { return Math.max(0, ...values.map((v) => (Number.isInteger(v) && v > 0 ? v : 0))); },
    left(used) { return Math.max(0, this.FREE - this.used(used)); },
    // darf ein weiterer eigener Einsatz angelegt werden?
    mayCreate(state) { return !state.active || state.full === true || this.used(state.used) < this.FREE; },
  };

  window.Core = { License, Store, extract, normalize, readPlate, Checklists, Speech, /*WEB-ANFANG*/Recorder, /*WEB-ENDE*/compressImage, uid, Times, Reports, FIELD_DEFS, fmtNum, toNum, setLang, langs: Object.keys(LANG) };
})();
