/*
 * Feld-App · Bildschirme und Abläufe.
 * Liest Fachbegriffe ausschließlich aus window.PACK.
 */
(function () {
  "use strict";
  const P = window.PACK;
  const { Store, extract, Speech, Recorder, compressImage, uid } = window.Core;
  const $app = document.getElementById("app");

  /* ---------- Hilfen ---------- */
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tFmt = (iso) => iso ? new Date(iso).toLocaleTimeString("de-AT", { hour: "2-digit", minute: "2-digit" }) : "–";
  const dFmt = (iso) => new Date(iso).toLocaleDateString("de-AT", { weekday: "long", day: "numeric", month: "long" });
  const dShort = (iso) => new Date(iso).toLocaleDateString("de-AT", { day: "2-digit", month: "2-digit", year: "numeric" });
  const kindOf = (id) => P.jobKinds.find((k) => k.id === id) || P.jobKinds[0];
  const typeOf = (id) => P.entryTypes.find((t) => t.id === id) || P.entryTypes[0];
  const recip = (id) => P.recipients.find((r) => r.id === id) || { id, label: id };
  const comp = (id) => P.components.find((c) => c.id === id);
  const dur = (a, b) => {
    if (!a || !b) return "–";
    const m = Math.max(0, Math.round((new Date(b) - new Date(a)) / 60000));
    return (m >= 60 ? Math.floor(m / 60) + " h " : "") + (m % 60) + " min";
  };
  const fmtQty = (q) => String(q).replace(".", ",");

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
    // Marker-Symbole (welches zu welchem Einsatz gehört, legt das Pack fest)
    flame: '<path fill="currentColor" stroke="none" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/>',
    drop: '<path fill="currentColor" stroke="none" d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z"/>',
    snow: '<path stroke-width="2.6" d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/>',
  };
  const ic = (n) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || "") + "</svg>";
  const ics = (n, px) => ic(n).replace("<svg", '<svg width="' + px + '" height="' + px + '"');

  /* ---------- Marke, Gewerk-Marker, Einsatzart ---------- */
  const brandName = () => (P.brand && P.brand.parts ? P.brand.parts.join("") : P.name);
  const wordmark = () => P.brand && P.brand.parts
    ? '<span class="wordmark"><span class="a">' + esc(P.brand.parts[0]) + '</span><span class="b">' + esc(P.brand.parts.slice(1).join("")) + "</span></span>"
    : '<span class="wordmark">' + esc(P.name) + "</span>";
  const tradeById = (id) => (P.trades || []).find((t) => t.id === id) || null;
  const tradeOf = (j) => tradeById(j.trade) || tradeById((P.components.find((c) => c.id === j.asset.component) || {}).trade);
  const mkStyle = (tr) => (tr ? ' style="--mk:var(--' + esc(tr.marker) + ')"' : "");
  const mkIcon = (tr) => (tr ? '<span class="mk" role="img" aria-label="' + esc(tr.label) + '">' + ic(tr.icon) + "</span>" : "");
  // Fehler-Art (tone "bad"): Magenta und immer mit Warndreieck, nie Farbe allein
  const kindPill = (k) => '<span class="pill' + (k.tone ? " " + esc(k.tone) : "") + '">' + (k.tone === "bad" ? ic("alert") : "") + esc(k.label) + "</span>";

  /* ---------- Zustand ---------- */
  const S = {
    jobs: [], outbox: [], learned: {},
    settings: { company: P.labels.company, tech: "", officeEmail: "", stockEmail: "", recordAudio: true, theme: "auto" },
    view: "today", jobId: null, draft: null, sheet: null, toast: null,
    listen: null, partial: "", online: navigator.onLine, confirmReset: false, newJob: null, markup: null, importData: null,
  };
  const job = () => S.jobs.find((j) => j.id === S.jobId);
  async function save() {
    await Store.set("jobs", S.jobs); await Store.set("outbox", S.outbox);
    await Store.set("learned", S.learned); await Store.set("settings", S.settings);
  }
  function go(view, extra) { Object.assign(S, { view, sheet: null, markup: null, viewer: null }, extra || {}); stopListening(); render(); window.scrollTo(0, 0); }

  let toastTimer = null;
  function toast(text, undo) {
    S.toast = { text, undo }; renderToast();
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { S.toast = null; renderToast(); }, undo ? 6000 : 3000);
  }

  /* ---------- Sprache ---------- */
  function startListening(target) {
    if (!Speech.available()) return false;
    S.listen = { target, t0: Date.now(), state: "starting" };
    S.partial = "";
    paintTalk();
    const withAudio = target === "draft" && S.settings.recordAudio !== false && Recorder.supported;
    const ended = () => { if (withAudio) finishRecording(); };
    Speech.start({
      partial: (t) => { S.partial = t || ""; const el = document.getElementById("partial"); if (el) el.textContent = S.partial; },
      final: (t) => onSpoken(target, t),
      state: (st, reason) => {
        if (!S.listen) return;
        S.listen.state = st;
        if (st === "idle") {
          S.listen = null; S.partial = ""; ended();
          if (reason === "not_granted") toast("Mikrofon nicht erlaubt. Bitte die Mikrofon-Taste der Tastatur nutzen.");
          else if (reason === "unavailable") { Speech.kind = "none"; toast("Sprache ist hier nicht verfügbar. Mikrofon-Taste der Tastatur nutzen."); }
        }
        paintTalk();
      },
      error: (code) => {
        if (!S.listen) return;
        S.listen = null; S.partial = ""; paintTalk(); ended();
        if (code === "audio_conflict" && withAudio) { S.settings.recordAudio = false; save(); toast("Aufnahme und Erkennung zugleich klappt auf diesem Gerät nicht. Aufnahme ist aus, bitte nochmal sprechen."); }
        else if (code === "no_speech") toast("Nichts gehört. Taste halten und deutlich reden.");
        else if (code === "not_granted") toast("Mikrofon nicht erlaubt. Bitte die Mikrofon-Taste der Tastatur nutzen.");
        else if (code === "unavailable") { Speech.kind = "none"; toast("Sprache ist hier nicht verfügbar. Mikrofon-Taste der Tastatur nutzen."); render(); }
        else if (code !== "stopped" && code !== "dismissed") toast("Spracherkennung gerade nicht erreichbar. Text tippen oder später nochmal.");
      },
    }, P.locale);
    if (withAudio) Recorder.start();
    return true;
  }
  function stopListening() { if (S.listen) { Speech.stop(); } }
  async function finishRecording() {
    const clip = await Recorder.stop();
    if (!clip || !S.draft) return;
    S.draft.audio = S.draft.audio || [];
    S.draft.audio.push(clip);
    if (S.view === "capture" || S.view === "review") render();
  }
  const mmss = (ms) => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function audioList(list, delAction) {
    if (!list || !list.length) return "";
    return '<div class="audios">' + list.map((a, i) => '<div class="audio"><span class="small muted num">' + ic("mic").replace("<svg", '<svg width="16" height="16"') + " " + mmss(a.ms) + '</span><audio controls preload="none" src="' + a.data + '"></audio>' +
      (delAction ? '<button class="iconbtn" style="width:44px;height:44px" data-a="' + delAction + '" data-i="' + i + '" aria-label="Aufnahme löschen">' + ic("trash") + "</button>" : "") + "</div>").join("") + "</div>";
  }
  function paintTalk() {
    document.querySelectorAll("[data-talk]").forEach((b) => {
      const live = !!S.listen && S.listen.target === b.dataset.talk;
      b.classList.toggle("live", live);
      const l = b.querySelector(".tl"); if (l) l.textContent = live ? (S.listen.state === "starting" ? "Mikrofon startet…" : "Ich höre zu · loslassen oder tippen zum Beenden") : b.dataset.idle;
    });
    const p = document.getElementById("partial"); if (p) p.textContent = S.partial;
  }
  function onSpoken(target, text) {
    if (target === "draft" && S.draft) {
      S.draft.text = (S.draft.text ? S.draft.text : "") + (S.draft.text ? text : text.replace(/^\s+/, ""));
      const ta = document.getElementById("say"); if (ta) ta.value = S.draft.text;
      updateDock();
    } else if (target === "field" && S.draft && S.sheet) {
      applyFieldSpeech(text.trim());
    } else if (target === "check") {
      applyChecklistSpeech(text);
    } else if (target === "issue" && S.newJob) {
      S.newJob.issue = ((S.newJob.issue || "") + " " + text).trim();
      const ta = document.getElementById("nj-issue"); if (ta) ta.value = S.newJob.issue;
    }
  }

  /* ---------- Postausgang ---------- */
  function queue(to, subject, body, jobId, attach) {
    S.outbox.unshift({ id: uid(), at: new Date().toISOString(), to, subject, body, jobId, attach: attach || null, state: "wartet" });
  }
  function syncPill() {
    const waiting = S.outbox.filter((m) => m.state !== "übergeben").length;
    let cls = "ok", txt = "", label = "Alles übergeben";
    if (waiting) { cls = S.online ? "attn" : "wait"; txt = (S.online ? "" : "Offline · ") + waiting; label = (S.online ? "" : "Offline · ") + waiting + " im Postausgang"; }
    else if (!S.online) { cls = "wait"; txt = "Offline"; label = "Offline · alles am Gerät gespeichert"; }
    return '<button class="sync ' + cls + '" data-a="outbox" title="' + esc(label) + '" aria-label="' + esc(label) + ', Postausgang öffnen"><span class="dot"></span>' + ics("tray", 20) + (txt ? '<span class="num">' + esc(txt) + "</span>" : "") + "</button>";
  }

  function entryText(e) {
    const lines = [];
    lines.push(typeOf(e.type).label + (e.component ? " · " + e.component.label : "") + " · " + (e.status === "offen" ? "OFFEN" : "erledigt"));
    e.fields.forEach((f) => lines.push("  " + f.label + ": " + f.value + (f.unit ? " " + f.unit : "")));
    e.materials.forEach((m) => lines.push("  Material: " + fmtQty(m.qty) + " " + m.unit + " " + m.label));
    if (e.text) lines.push("  Notiz: „" + e.text.trim() + "“");
    if (e.photos.length) lines.push("  Fotos: " + e.photos.length + (e.photos.some((p) => p.marked) ? " (markiert)" : ""));
    if ((e.audio || []).length) lines.push("  Sprachaufnahme: " + e.audio.length);
    return lines.join("\n");
  }
  function jobHead(j) {
    return j.customer.name + "\n" + j.customer.address + "\n" + P.labels.asset + ": " + j.asset.label + (j.asset.maker ? " · " + j.asset.maker : "") + (j.asset.year ? " · Bj. " + j.asset.year : "");
  }

  /* ---------- Bildschirm: Heute ---------- */
  function vToday() {
    const jobs = S.jobs.slice().sort((a, b) => (a.scheduled || "").localeCompare(b.scheduled || ""));
    const next = jobs.find((j) => j.arrivedAt && !j.closedAt) || jobs.find((j) => !j.closedAt);
    const done = jobs.filter((j) => j.closedAt).length;
    // Tagesplan als Zeitleiste: Uhrzeit links, Strich und Symbol in der Gewerk-Farbe aus dem Pack
    const list = jobs.map((j) => {
      const k = kindOf(j.kind), tr = tradeOf(j);
      const st = j.closedAt ? '<span class="pill ok">' + ic("check") + "fertig</span>" : j.arrivedAt ? '<span class="pill water">vor Ort seit ' + tFmt(j.arrivedAt) + "</span>" : "";
      const open = j.entries.filter((e) => e.status === "offen").length;
      return '<span class="h num' + (j === next ? " now" : "") + '">' + tFmt(j.scheduled) + "</span>" +
        '<button class="job' + (j.closedAt ? " done" : "") + (j === next ? " next" : "") + '"' + mkStyle(tr) + ' data-a="open" data-id="' + esc(j.id) + '">' +
        '<span class="who">' + mkIcon(tr) + esc(j.customer.name) + "</span>" +
        '<span class="where">' + esc(j.customer.address) + "</span>" +
        '<span class="what">' + kindPill(k) + '<span class="small muted">' + esc(j.asset.label) + "</span>" + st + (open ? '<span class="pill warn">' + open + " offen</span>" : "") + "</span>" +
        "</button>";
    }).join("");
    return {
      top: '<div class="title"><h1>' + esc(dFmt(new Date().toISOString())) + '</h1><div class="sub">' + jobs.length + " " + esc(jobs.length === 1 ? P.labels.job : P.labels.jobs) + (done ? " · " + done + " fertig" : "") + (S.online ? "" : " · Offline, alles gespeichert") + "</div></div>",
      main: (list ? '<section class="day" aria-label="Tagesplan">' + list + "</section>" : '<div class="empty-state">Keine Einsätze für heute.</div>') +
        openList() +
        '<button class="btn block ghost" data-a="newjob">' + ic("plus") + esc(P.labels.job) + " anlegen</button>" +
        (jobs.some((j) => j.demo) ? '<p class="small muted" style="margin:0;text-align:center">Beispiel-Einsätze zum Ausprobieren. Unter „Mehr“ lassen sie sich neu laden.</p>' : ""),
      dock: next ? '<button class="btn primary xl" data-a="capture" data-id="' + esc(next.id) + '">' + ic("mic") + "Erfassen · " + esc(next.customer.name) + "</button>" : "",
      tabs: "today",
    };
  }

  function openList() {
    const items = [];
    S.jobs.forEach((j) => j.entries.forEach((e, i) => { if (e.status === "offen") items.push({ j, e, i }); }));
    if (!items.length) return "";
    items.sort((a, b) => a.e.at.localeCompare(b.e.at));
    return '<section class="section"><div class="section-head"><h3>Offen · ' + items.length + '</h3></div><div class="openlist">' +
      items.map(({ j, e }) => {
        const fu = e.fields.find((f) => f.key === "folge");
        const tr = tradeOf(j);
        const what = e.materials.length ? e.materials.map((m) => fmtQty(m.qty) + " " + m.unit + " " + m.label).join(", ") : (e.text || typeOf(e.type).label);
        return '<button class="openitem" data-a="open" data-id="' + esc(j.id) + '"' + mkStyle(tr) + '><span class="who">' + mkIcon(tr) + esc(j.customer.name) + '</span><span class="what">' + esc(typeOf(e.type).label) + (e.component ? " · " + esc(e.component.label) : "") + " · " + esc(what.length > 70 ? what.slice(0, 68) + "…" : what) + "</span>" +
          '<span class="meta">' + (fu ? '<span class="pill water">' + ics("calendar", 14) + esc(fu.value) + "</span>" : "") +
          e.route.map((r) => '<span class="pill">' + esc(recip(r).label) + "</span>").join("") + '<span class="small muted num">seit ' + esc(dShortOrTime(e.at)) + "</span></span></button>";
      }).join("") + "</div></section>";
  }
  function dShortOrTime(iso) { return new Date(iso).toDateString() === new Date().toDateString() ? tFmt(iso) : dShort(iso); }
  function entryCard(j, e, ri, opts) {
    opts = opts || {};
    const log = e.log || [];
    return '<article class="entry"><div class="head"><b>' + esc(typeOf(e.type).label) + (e.component ? " · " + esc(e.component.label) : "") + '</b><span class="small muted num">' + tFmt(e.at) + (e.by ? " · " + esc(e.by) : "") + "</span></div>" +
      (e.photos.length ? '<div class="thumbs">' + e.photos.map((p, pi) => '<button class="thumbbtn" data-a="viewphoto" data-j="' + esc(j.id) + '" data-e="' + ri + '" data-p="' + pi + '" aria-label="Foto ansehen"><img alt="Foto" src="' + p.data + '">' + (p.marked ? '<span class="badge">markiert</span>' : "") + "</button>").join("") + "</div>" : "") +
      '<div class="chips-ro">' + e.fields.map((f) => '<span class="chip-ro">' + esc(f.label) + " <b>" + esc(f.value) + (f.unit ? " " + esc(f.unit) : "") + "</b></span>").join("") +
      e.materials.map((m) => '<span class="chip-ro">' + ics("box", 14) + " <b>" + esc(fmtQty(m.qty)) + " " + esc(m.unit) + "</b> " + esc(m.label) + "</span>").join("") + "</div>" +
      (e.text ? '<div class="text">„' + esc(e.text.trim()) + "“</div>" : "") +
      audioList(e.audio) +
      '<div class="head"><span class="pills">' + (e.status === "offen" ? '<span class="pill warn">' + ic("clock") + "offen</span>" : '<span class="pill ok">' + ic("check") + "erledigt</span>") +
      e.route.map((r) => '<span class="pill water">' + ic("send") + esc(recip(r).label) + "</span>").join("") + "</span>" +
      (opts.locked ? "" : '<button class="btn ghost" style="min-height:44px" data-a="delentry" data-i="' + ri + '" aria-label="Eintrag löschen">' + ic("trash") + "</button>") + "</div>" +
      (log.length > 1 ? '<div class="small muted">Verlauf: ' + log.map((l) => esc(l.s) + " " + esc(dShortOrTime(l.at)) + (l.by ? " (" + esc(l.by) + ")" : "")).join(" → ") + "</div>" : "") +
      (e.status === "offen" ? '<button class="btn" data-a="resolve" data-j="' + esc(j.id) + '" data-i="' + ri + '">' + ic("check") + "Als erledigt melden</button>" : "") +
      "</article>";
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
    const cl = P.checklists.find((c) => c.for.includes(j.asset.component));
    const clDone = j.checklist ? Object.values(j.checklist.items).filter((x) => x.s).length : 0;
    const maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(j.customer.address);
    const entries = j.entries.slice().reverse().map((e, idx) => entryCard(j, e, j.entries.length - 1 - idx, { locked: !!j.closedAt })).join("");
    const tr = tradeOf(j);
    return {
      top: '<button class="iconbtn" data-a="home" aria-label="Zurück">' + ic("back") + '</button><div class="title"><h1>' + esc(j.customer.name) + '</h1><div class="sub">' + esc(k.label) + " · " + tFmt(j.scheduled) + "</div></div>" + syncPill(),
      main:
        '<section class="card"><div class="pills">' + kindPill(k) + (j.closedAt ? '<span class="pill ok">' + ic("check") + "fertig</span>" : "") + '</div><dl class="kv"><dt>Adresse</dt><dd>' + esc(j.customer.address) + "</dd><dt>Telefon</dt><dd class=\"num\">" + esc(j.customer.phone || "–") + "</dd><dt>Anliegen</dt><dd>" + esc(j.issue || "–") + "</dd></dl>" +
        '<div class="links"><a href="' + esc(maps) + '" target="_blank" rel="noopener">' + ic("pin") + "Route</a>" + (j.customer.phone ? '<a href="tel:' + esc(j.customer.phone.replace(/\s/g, "")) + '">' + ic("phone") + "Anrufen</a>" : "") + "</div></section>" +
        '<section class="card"><div class="section-head"><h3>' + esc(P.labels.asset) + "</h3>" + (tr ? '<span class="trade"' + mkStyle(tr) + ">" + ic(tr.icon) + esc(tr.label) + "</span>" : "") + "</div>" +
        '<dl class="kv"><dt>Gerät</dt><dd>' + esc(j.asset.label) + "</dd><dt>Typ</dt><dd>" + esc(j.asset.maker || "–") + "</dd><dt>Baujahr</dt><dd class=\"num\">" + esc(j.asset.year || "–") + "</dd></dl>" +
        (j.asset.photo ? '<div class="thumbs"><img alt="' + esc(P.labels.assetPhoto) + '" src="' + j.asset.photo.data + '"></div>' : "") +
        (j.closedAt ? "" : '<button class="btn" data-a="assetphoto">' + ic("camera") + (j.asset.photo ? esc(P.labels.assetPhoto) + " neu fotografieren" : esc(P.labels.assetPhotoHint)) + "</button>") + "</section>" +
        historyCard(j) +
        '<section class="clock">' +
        '<button class="btn ' + (j.departedAt ? "set" : "") + '" data-a="depart"' + (j.closedAt || j.arrivedAt ? " disabled" : "") + '><span>Losgefahren</span><b class="num">' + (j.departedAt ? tFmt(j.departedAt) : "jetzt") + "</b></button>" +
        '<button class="btn ' + (j.arrivedAt ? "set" : "") + '" data-a="arrive"' + (j.closedAt ? " disabled" : "") + '><span>Angekommen</span><b class="num">' + (j.arrivedAt ? tFmt(j.arrivedAt) : "jetzt") + "</b></button>" +
        '<button class="btn ' + (j.leftAt ? "set" : "") + '" data-a="leave"' + (j.closedAt || !j.arrivedAt ? " disabled" : "") + '><span>Arbeit fertig</span><b class="num">' + (j.leftAt ? tFmt(j.leftAt) : "jetzt") + "</b></button></section>" +
        (j.closedAt ? "" :
          '<section class="section"><h3>Neuer Eintrag</h3><div class="tiles">' +
          P.entryTypes.map((t) => '<button class="tile" data-a="capture" data-id="' + esc(j.id) + '" data-type="' + esc(t.id) + '">' + ic(t.icon) + "<b>" + esc(t.label) + "</b><span>" + esc(t.sub) + "</span></button>").join("") +
          (cl ? '<button class="tile" data-a="checklist">' + ic("list") + "<b>" + esc(cl.label) + "</b><span>" + clDone + " von " + cl.items.length + " erledigt</span></button>" : "") +
          "</div></section>") +
        '<section class="section"><div class="section-head"><h3>Einträge · ' + j.entries.length + "</h3></div>" +
        '<div class="timeline">' + (entries || '<div class="empty-state">Noch nichts erfasst. Foto machen, draufreden, fertig.</div>') + "</div></section>",
      dock: j.closedAt
        ? '<button class="btn water xl" data-a="pdf">' + ic("file") + "Bericht als PDF</button>"
        : '<button class="btn primary xl" data-a="capture" data-id="' + esc(j.id) + '">' + ic("mic") + "Erfassen</button>" +
          '<button class="btn water xl" style="flex:.7" data-a="finish">' + ic("pen") + "Abschluss</button>",
    };
  }
  // Sprechtaste: rundes Mikrofon, die ganze Fläche drumherum reagiert (Handschuhe)
  function talkBtn(target, idle, compact) {
    return '<button class="talk' + (compact ? " compact" : "") + '" data-talk="' + target + '" data-idle="' + esc(idle) + '"><span class="ring">' + ic("mic") + '</span><span class="tl">' + esc(idle) + "</span></button>";
  }

  /* ---------- Bildschirm: Erfassen ---------- */
  function vCapture() {
    const d = S.draft, j = job(); const t = typeOf(d.type);
    const talkIdle = Speech.available() ? "Halten und sprechen · oder einmal tippen" : "Tippen, dann das Mikrofon der Tastatur nutzen";
    return {
      top: '<button class="iconbtn" data-a="backjob" aria-label="Abbrechen">' + ic("x") + '</button><div class="title"><h1>Erfassen</h1><div class="sub">' + esc(j.customer.name) + " · " + esc(t.label) + "</div></div>" + syncPill(),
      main:
        '<section class="toggles" aria-label="Art des Eintrags">' + P.entryTypes.map((x) => '<button class="toggle" data-a="settype" data-type="' + esc(x.id) + '" aria-pressed="' + (x.id === d.type) + '">' + ic(x.icon) + esc(x.label) + "</button>").join("") + "</section>" +
        talkBtn("draft", talkIdle) +
        '<div class="partial" id="partial" aria-live="polite"></div>' +
        audioList(d.audio, "delaudio") +
        '<label class="lbl" for="say">Erkannt · kann korrigiert werden</label>' +
        '<textarea class="say" id="say" data-bind="draft.text" placeholder="' + esc(P.examples.capture) + '">' + esc(d.text) + "</textarea>" +
        '<section class="section"><h3>Fotos · ' + d.photos.length + "</h3>" +
        (t.photoHint ? '<div class="hint">' + ic("info") + "<span>" + esc(t.photoHint) + "</span></div>" : "") +
        (d.photos.length ? '<div class="photos">' + d.photos.map((p, i) => '<div class="ph"><button class="phbtn" data-a="markup" data-i="' + i + '" aria-label="Foto ' + (i + 1) + ' markieren"><img alt="" src="' + p.data + '">' + (p.marked ? '<span class="badge">markiert</span>' : "") + '</button><button class="del" data-a="delphoto" data-i="' + i + '" aria-label="Foto entfernen">' + ic("x") + "</button></div>").join("") + "</div>" +
          '<p class="small muted" style="margin:0">Foto antippen, um etwas einzukreisen oder einen Pfeil zu setzen.</p>' : "") + "</section>",
      dock: '<button class="btn water xl" style="flex:.75" data-a="photo">' + ic("camera") + "Foto</button>" +
        '<button class="btn primary xl" id="to-review" data-a="review"' + (d.text.trim() || d.photos.length || (d.audio || []).length ? "" : " disabled") + ">Weiter" + ic("chev") + "</button>",
    };
  }

  /* ---------- Bildschirm: Prüfen & Zuordnen ---------- */
  function vReview() {
    const d = S.draft, r = d.rev, j = job();
    // grün = passt, gelb = bitte nachsehen; antippen ändert das Feld
    const chip = (a, attrs, lab, val, sure, empty) =>
      '<button class="chip' + (sure ? "" : " unsure") + (empty ? " empty" : "") + '" data-a="' + a + '" ' + attrs + '><span class="tx"><span class="lab">' + esc(lab) + '</span><span class="val">' + val + "</span></span>" +
      '<span class="ck" aria-label="' + (empty ? "fehlt" : sure ? "passt" : "bitte prüfen") + '">' + ic(empty ? "plus" : sure ? "check" : "q") + "</span></button>";
    const chips = [];
    chips.push(chip("sheet", 'data-kind="type"', "Art", esc(typeOf(d.type).label), true));
    chips.push(chip("sheet", 'data-kind="component"', "Bauteil", r.component ? esc(r.component.label) : "antippen zum Wählen", !r.component || r.component.sure, !r.component));
    r.fields.forEach((f, i) => chips.push(chip("sheet", 'data-kind="field" data-i="' + i + '"', f.label, esc(f.value) + (f.unit ? " <small>" + esc(f.unit) + "</small>" : ""), f.sure)));
    r.materials.forEach((m, i) => chips.push(chip("sheet", 'data-kind="material" data-i="' + i + '"', "Material", '<span class="num">' + esc(fmtQty(m.qty)) + "</span> <small>" + esc(m.unit) + "</small> " + esc(m.label), m.sure)));
    const unsure = (r.component && !r.component.sure ? 1 : 0) + r.fields.filter((f) => !f.sure).length + r.materials.filter((m) => !m.sure).length;
    return {
      top: '<button class="iconbtn" data-a="backcapture" aria-label="Zurück zum Erfassen">' + ic("back") + '</button><div class="title"><h1>Prüfen</h1><div class="sub">' + esc(j.customer.name) + "</div></div>" + syncPill(),
      main:
        (unsure ? '<div class="banner">' + unsure + (unsure === 1 ? " Feld ist" : " Felder sind") + " gelb markiert. Kurz prüfen, antippen zum Ändern.</div>" : "") +
        (d.photos.length ? '<div class="thumbs">' + d.photos.map((p) => '<img alt="Foto" src="' + p.data + '">').join("") + "</div>" : "") +
        '<section class="chips">' + chips.join("") + "</section>" +
        '<div class="row"><button class="btn" data-a="sheet" data-kind="addfield">' + ic("gauge") + "Messwert</button><button class=\"btn\" data-a=\"sheet\" data-kind=\"addmaterial\">" + ic("box") + "Material</button></div>" +
        '<section class="section"><h3>Status</h3><div class="toggles">' +
        ["erledigt", "offen"].map((s) => '<button class="toggle st-' + s + '" data-a="setstatus" data-s="' + s + '" aria-pressed="' + (r.status === s) + '">' + (s === "erledigt" ? ic("check") + "Erledigt" : ic("clock") + "Offen") + "</button>").join("") + "</div></section>" +
        '<section class="section"><h3>Weiterleiten an</h3><div class="toggles">' +
        P.recipients.map((x) => '<button class="toggle" data-a="route" data-r="' + esc(x.id) + '" aria-pressed="' + r.route.includes(x.id) + '">' + ic("send") + esc(x.label) + "</button>").join("") + "</div></section>" +
        (d.text || (d.audio || []).length ? '<section class="card"><h3>Original-Sprachnotiz</h3>' + (d.text ? '<div class="text muted" style="font-style:italic">„' + esc(d.text.trim()) + "“</div>" : "") + audioList(d.audio) + "</section>" : ""),
      dock: '<button class="btn xl" style="flex:.6" data-a="backcapture">' + ic("pen") + "Ändern</button>" +
        '<button class="btn primary xl" data-a="saveentry">' + ic(r.route.length ? "send" : "check") + (r.route.length ? "Passt · senden" : "Passt") + "</button>",
    };
  }

  function vSheet() {
    const sh = S.sheet; if (!sh) return "";
    const d = S.draft, r = d && d.rev;
    let title = "", body = "";
    const opt = (a, attrs, label, cur) => '<button class="opt' + (cur ? " cur" : "") + '" data-a="' + a + '" ' + attrs + ">" + esc(label) + "</button>";
    const talk = Speech.available() ? talkBtn("field", "Nur dieses Feld neu einsprechen", true) + '<div class="partial" id="partial"></div>' : "";
    if (sh.kind === "type") {
      title = "Art des Eintrags";
      body = '<div class="opts">' + P.entryTypes.map((t) => opt("pick", 'data-v="' + esc(t.id) + '"', t.label, t.id === d.type)).join("") + "</div>";
    } else if (sh.kind === "component") {
      title = "Bauteil";
      const j = job(); const fav = j.asset.component;
      const list = P.components.slice().sort((a, b) => (b.id === fav) - (a.id === fav));
      body = talk + '<div class="opts">' + list.map((c) => opt("pick", 'data-v="' + esc(c.id) + '"', c.label, r.component && r.component.id === c.id)).join("") + "</div>";
    } else if (sh.kind === "field") {
      const f = r.fields[sh.i]; title = f.label;
      body = talk + '<div class="valrow"><input class="field num" id="fv" inputmode="' + (f.unit ? "decimal" : "text") + '" value="' + esc(f.value) + '" aria-label="' + esc(f.label) + '"><span class="unit">' + esc(f.unit) + "</span></div>" +
        '<div class="row"><button class="btn" data-a="delfield">' + ic("trash") + 'Entfernen</button><button class="btn primary" data-a="savefield">' + ic("check") + "Übernehmen</button></div>";
    } else if (sh.kind === "addfield") {
      title = "Messwert hinzufügen";
      const used = r.fields.map((f) => f.key);
      body = '<div class="opts">' + P.measures.filter((m) => !used.includes(m.key)).map((m) => opt("addfield", 'data-k="' + esc(m.key) + '"', m.label + " (" + m.unit + ")")).join("") +
        (used.includes("code") ? "" : opt("addfield", 'data-k="code"', P.code.label)) + "</div>";
    } else if (sh.kind === "material" || sh.kind === "addmaterial") {
      const m = sh.kind === "material" ? r.materials[sh.i] : sh.tmp;
      title = sh.kind === "material" ? "Material" : "Material hinzufügen";
      body = talk +
        '<div class="qty"><button class="btn" data-a="qty" data-d="-1" aria-label="weniger">−</button><output class="num" id="qtyout">' + esc(fmtQty(m.qty)) + '</output><button class="btn" data-a="qty" data-d="1" aria-label="mehr">+</button></div>' +
        '<div class="toggles">' + P.quantityPresets.map((q) => '<button class="toggle" data-a="qtyset" data-q="' + q + '" aria-pressed="' + (m.qty === q) + '">' + q + "</button>").join("") +
        '<span style="flex:1"></span>' + P.units.map((u) => '<button class="toggle" data-a="unit" data-u="' + esc(u) + '" aria-pressed="' + (m.unit === u) + '">' + esc(u) + "</button>").join("") + "</div>" +
        "<h3>Artikel</h3>" + '<div class="opts">' + P.articles.map((a) => opt("pickart", 'data-v="' + esc(a.id) + '"', a.label, m.id === a.id)).join("") + "</div>" +
        '<div class="row">' + (sh.kind === "material" ? '<button class="btn" data-a="delmaterial">' + ic("trash") + "Entfernen</button>" : "") + '<button class="btn primary" data-a="closesheet"' + (m.id ? "" : " disabled") + ">" + ic("check") + "Fertig</button></div>";
    }
    return '<div class="sheet-back" data-a="closesheet"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '" data-stop="1"><div class="grab"></div><div class="section-head"><h2>' + esc(title) + '</h2><button class="iconbtn" data-a="closesheet" aria-label="Schließen">' + ic("x") + "</button></div>" + body + "</div></div>";
  }

  function applyFieldSpeech(text) {
    const sh = S.sheet, r = S.draft.rev, j = job();
    const ex = extract(text, P, { learned: S.learned, materialMode: true, defaultComponent: null });
    if (sh.kind === "component" && ex.component) { r.component = Object.assign({}, ex.component, { sure: true }); S.sheet = null; }
    else if (sh.kind === "field") {
      const f = r.fields[sh.i];
      const same = ex.fields.find((x) => x.key === f.key);
      const n = (" " + text + " ").match(/\d+(?:[.,]\d+)?/);
      f.value = same ? same.value : (n ? n[0].replace(".", ",") : text); f.sure = true;
      const inp = document.getElementById("fv"); if (inp) inp.value = f.value;
    } else if (sh.kind === "material" || sh.kind === "addmaterial") {
      const m = sh.kind === "material" ? r.materials[sh.i] : sh.tmp;
      const hit = ex.materials[0];
      if (hit) Object.assign(m, { id: hit.id, label: hit.label, unit: hit.unit, sure: true, qty: hit.sure ? hit.qty : m.qty });
      else { const n = text.match(/\d+(?:,\d+)?/); if (n) m.qty = parseFloat(n[0].replace(",", ".")); }
    }
    void j;
    render();
  }

  /* ---------- Bildschirm: Checkliste ---------- */
  function vChecklist() {
    const j = job(); const cl = P.checklists.find((c) => c.for.includes(j.asset.component));
    if (!j.checklist || j.checklist.id !== cl.id) j.checklist = { id: cl.id, items: {} };
    const it = j.checklist.items;
    const done = cl.items.filter((x) => it[x.id] && it[x.id].s).length;
    return {
      top: '<button class="iconbtn" data-a="backjob" aria-label="Zurück">' + ic("back") + '</button><div class="title"><h1>' + esc(cl.label) + '</h1><div class="sub">' + esc(j.customer.name) + " · " + done + " von " + cl.items.length + "</div></div>" + syncPill(),
      main:
        '<div class="progress" aria-hidden="true"><i style="width:' + Math.round(done / cl.items.length * 100) + '%"></i></div>' +
        (Speech.available() ? talkBtn("check", P.examples.checklist, true) + '<div class="partial" id="partial"></div>' : "") +
        cl.items.map((x) => {
          const v = it[x.id] || {};
          return '<div class="check"><div class="q">' + esc(x.label) + "</div>" +
            (x.unit ? '<div class="valrow"><input class="field num" inputmode="decimal" data-bind="check" data-item="' + esc(x.id) + '" value="' + esc(v.v || "") + '" aria-label="' + esc(x.label) + '" placeholder="Wert"><span class="unit">' + esc(x.unit) + "</span></div>" : "") +
            '<div class="tri">' + [["ok", "In Ordnung"], ["bad", "Mangel"], ["na", "entfällt"]].map(([s, l]) => '<button class="' + s + '" data-a="checkset" data-item="' + esc(x.id) + '" data-s="' + s + '" aria-pressed="' + (v.s === s) + '">' + (s === "bad" ? ic("alert") : "") + l + "</button>").join("") + "</div></div>";
        }).join(""),
      dock: '<button class="btn primary xl" data-a="backjob">' + ic("check") + "Fertig</button>",
    };
  }
  function applyChecklistSpeech(text) {
    const j = job(); const cl = P.checklists.find((c) => c.for.includes(j.asset.component));
    const ex = extract(text, P, { learned: S.learned });
    let n = 0;
    cl.items.forEach((x) => {
      const f = x.measure && ex.fields.find((ff) => ff.key === x.measure);
      if (f) { j.checklist.items[x.id] = Object.assign({}, j.checklist.items[x.id], { v: f.value, s: (j.checklist.items[x.id] || {}).s || "ok" }); n++; }
    });
    save(); render();
    toast(n ? n + (n === 1 ? " Wert" : " Werte") + " eingetragen" : "Keinen Messwert erkannt. Bitte mit Einheit sagen, z. B. „1,6 bar“.");
  }

  /* ---------- Bildschirm: Abschluss ---------- */
  function vFinish() {
    const j = job(); const k = kindOf(j.kind);
    const mats = aggregateMaterials(j);
    const open = j.entries.filter((e) => e.status === "offen");
    const cl = j.checklist ? P.checklists.find((c) => c.id === j.checklist.id) : null;
    const bad = cl ? cl.items.filter((x) => (j.checklist.items[x.id] || {}).s === "bad") : [];
    return {
      top: '<button class="iconbtn" data-a="backjob" aria-label="Zurück">' + ic("back") + '</button><div class="title"><h1>Abschluss</h1><div class="sub">' + esc(k.report) + " · " + esc(j.customer.name) + "</div></div>" + syncPill(),
      main:
        '<section class="card"><dl class="kv">' +
        (j.departedAt ? "<dt>Losgefahren</dt><dd class=\"num\">" + tFmt(j.departedAt) + "</dd><dt>Fahrzeit</dt><dd class=\"num\"><b>" + dur(j.departedAt, j.arrivedAt) + "</b></dd>" : "") +
        "<dt>Angekommen</dt><dd class=\"num\">" + tFmt(j.arrivedAt) + "</dd><dt>Arbeit fertig</dt><dd class=\"num\">" + tFmt(j.leftAt || (j.arrivedAt ? new Date().toISOString() : null)) + "</dd>" +
        "<dt>Arbeitszeit</dt><dd class=\"num\"><b>" + dur(j.arrivedAt, j.leftAt || new Date().toISOString()) + "</b></dd>" +
        "<dt>Einträge</dt><dd>" + j.entries.length + " · Fotos " + j.entries.reduce((s, e) => s + e.photos.length, 0) + "</dd>" +
        (cl ? "<dt>Checkliste</dt><dd>" + Object.values(j.checklist.items).filter((x) => x.s).length + " von " + cl.items.length + (bad.length ? ' · <span class="pill bad">' + ic("alert") + bad.length + " Mangel</span>" : "") + "</dd>" : "") +
        "<dt>Bericht an</dt><dd>" + esc(recip("buero").label) + " · über den Postausgang</dd>" +
        "</dl>" + (j.arrivedAt ? "" : '<div class="banner">Ankunftszeit fehlt. Oben im Einsatz „Angekommen“ antippen.</div>') + "</section>" +
        (mats.length ? '<section class="card"><h3>Material</h3><dl class="kv">' + mats.map((m) => '<dt class="num">' + esc(fmtQty(m.qty)) + " " + esc(m.unit) + "</dt><dd>" + esc(m.label) + (m.open ? ' <span class="pill warn">zu bestellen</span>' : "") + "</dd>").join("") + "</dl></section>" : "") +
        (open.length ? '<section class="card"><h3>Noch offen</h3>' + open.map((e) => "<div>• " + esc(typeOf(e.type).label) + (e.component ? " · " + esc(e.component.label) : "") + (e.fields.find((f) => f.key === "folge") ? " · Folgetermin " + esc(e.fields.find((f) => f.key === "folge").value) : "") + "</div>").join("") + "</section>" : "") +
        '<section class="section"><h3>Unterschrift ' + esc(P.labels.customer) + '</h3><input class="field" id="signer" data-bind="signer" placeholder="Name in Blockschrift" value="' + esc(j.signer || "") + '">' +
        '<div class="sig" id="sigbox">' + (j.signature ? '<img alt="Unterschrift" src="' + j.signature + '">' : '<canvas id="sigpad"></canvas><div class="lbl">Hier mit dem Finger unterschreiben</div>') + "</div>" +
        '<div class="row"><button class="btn" data-a="sigclear">' + ic("x") + "Unterschrift löschen</button></div></section>",
      dock: '<button class="btn water xl" style="flex:.6" data-a="pdf">' + ic("file") + 'PDF</button><button class="btn primary xl" data-a="close">' + ic("send") + "Bericht senden</button>",
    };
  }
  function aggregateMaterials(j) {
    const map = {};
    j.entries.forEach((e) => e.materials.forEach((m) => {
      const key = m.id + "|" + m.unit;
      map[key] = map[key] || { label: m.label, unit: m.unit, qty: 0, open: false };
      map[key].qty += Number(m.qty) || 0; if (e.status === "offen") map[key].open = true;
    }));
    return Object.values(map);
  }

  /* ---------- Bildschirm: Postausgang ---------- */
  function vOutbox() {
    const items = S.outbox.map((m) => '<article class="msg"><div class="section-head"><b>An: ' + esc(recip(m.to).label) + "</b>" +
      (m.state === "übergeben" ? '<span class="pill ok">' + ic("check") + "übergeben</span>" : '<span class="pill">wartet</span>') + "</div>" +
      '<div class="small muted num">' + tFmt(m.at) + " · " + esc(m.subject) + "</div><pre>" + esc(m.body) + "</pre>" +
      '<div class="row"><button class="btn" data-a="sendmsg" data-id="' + esc(m.id) + '">' + ic("send") + (canShare() ? "Teilen / Mail" : "Text kopieren") + "</button>" +
      (m.attach ? '<button class="btn" data-a="pdf" data-job="' + esc(m.attach) + '">' + ic("file") + "PDF</button>" : "") +
      (m.state === "übergeben" ? "" : '<button class="btn ghost" data-a="markdone" data-id="' + esc(m.id) + '">' + ic("check") + "Ist erledigt</button>") + "</div></article>").join("");
    return {
      top: '<div class="title"><h1>Postausgang</h1><div class="sub">' + (S.online ? "Online" : "Offline · alles ist am Gerät gespeichert") + "</div></div>",
      main: '<div class="hint">' + ic("info") + "<span>Prototyp: Es gibt noch keinen Server. Nachrichten an Büro und Lager gehen per Teilen (Mail, WhatsApp, Outlook) oder werden kopiert. Die Adressen stehen unter „Mehr“.</span></div>" +
        (items || '<div class="empty-state">Der Postausgang ist leer.</div>'),
      dock: "",
      tabs: "outbox",
    };
  }

  /* ---------- Bildschirm: Einstellungen ---------- */
  function vSettings() {
    const s = S.settings;
    const inp = (k, l, t, ph) => '<label class="section"><span class="lbl">' + esc(l) + '</span><input class="field" type="' + (t || "text") + '" data-bind="settings.' + k + '" value="' + esc(s[k] || "") + '" placeholder="' + esc(ph || "") + '"></label>';
    const themes = [["auto", "Wie am Handy"], ["light", "Hell"], ["dark", "Keller (dunkel)"], ["sun", "Sonne"]];
    return {
      top: '<div class="title"><h1>Mehr</h1><div class="sub">Einstellungen, Sicherung, Anzeige</div></div>',
      main: '<section class="card"><h3>Anzeige</h3><div class="seg">' + themes.map(([id, l]) => '<button class="toggle" data-a="theme" data-t="' + id + '" aria-pressed="' + ((s.theme || "auto") === id) + '">' + esc(l) + "</button>").join("") + "</div>" +
        '<p class="small muted" style="margin:0">Keller schont im dunklen Heizraum Augen und Akku. Sonne ist für draußen, mit schwarzen Rahmen und kräftiger Schrift.</p></section>' +
        '<section class="card"><h3>Ihr Betrieb</h3>' + inp("company", "Name (steht auf dem Bericht)") + inp("tech", "Monteur", "text", "Vor- und Nachname") +
        inp("officeEmail", "E-Mail Büro", "email", "buero@…") + inp("stockEmail", "E-Mail Lager / Einkauf", "email", "lager@…") + "</section>" +
        '<section class="card"><h3>Gerät</h3><dl class="kv"><dt>Speicher</dt><dd>' + esc(Store.kind) + "</dd><dt>Sprache</dt><dd>" +
        esc({ dictation: "claude.ai-Diktat", webspeech: "Spracherkennung des Browsers", none: "Mikrofon der Tastatur" }[Speech.kind]) +
        "</dd><dt>Pack</dt><dd>" + esc(P.name) + " · v" + esc(P.version) + "</dd><dt>Gelernt</dt><dd>" + Object.keys(S.learned).length + " Korrekturen</dd></dl>" +
        (Recorder.supported ? '<button class="toggle" data-a="togglerec" aria-pressed="' + (s.recordAudio !== false) + '">' + ic("mic") + "Original-Aufnahme mitspeichern</button>" +
          '<p class="small muted" style="margin:0">Speichert beim Sprechen auch den Ton. Falls die Erkennung dann nicht mehr geht, hier ausschalten.</p>' : "") + "</section>" +
        '<section class="card"><h3>Sichern und an das Büro geben</h3>' +
        '<div class="row"><button class="btn" data-a="exportjson">' + ic("file") + 'Sicherung speichern</button><button class="btn" data-a="exportcsv">' + ic("box") + "Materialliste (CSV)</button></div>" +
        (S.importData ? '<p>Sicherung vom ' + esc(dShort(S.importData.at)) + " mit " + S.importData.jobs.length + " Einsätzen einspielen? Die Daten auf diesem Gerät werden dabei ersetzt.</p>" +
          '<div class="row"><button class="btn" data-a="import0">Abbrechen</button><button class="btn primary" data-a="import2">Ja, einspielen</button></div>'
          : '<button class="btn ghost" data-a="import1">' + ic("tray") + "Sicherung einspielen</button>") + "</section>" +
        '<section class="card"><h3>Daten</h3>' + (S.confirmReset
          ? '<p>Alle Einsätze, Einträge und Fotos auf diesem Gerät löschen und Beispiele neu laden?</p><div class="row"><button class="btn" data-a="reset0">Abbrechen</button><button class="btn primary" data-a="reset2">Ja, alles löschen</button></div>'
          : '<button class="btn" data-a="reset1">' + ic("trash") + "Beispieldaten neu laden</button>") + "</section>" +
        '<div class="about">' + wordmark() + '<span class="small muted">' + esc((P.brand && P.brand.sub) || P.name) + " · Prototyp · Pack v" + esc(P.version) + "</span></div>",
      dock: "",
      tabs: "more",
    };
  }

  /* ---------- Bildschirm: Einsatz anlegen ---------- */
  function vNewJob() {
    const n = S.newJob;
    return {
      top: '<button class="iconbtn" data-a="home" aria-label="Abbrechen">' + ic("x") + '</button><div class="title"><h1>' + esc(P.labels.job) + " anlegen</h1></div>",
      main: '<section class="section"><h3>Art</h3><div class="toggles">' + P.jobKinds.map((k) => '<button class="toggle" data-a="njkind" data-k="' + esc(k.id) + '" aria-pressed="' + (n.kind === k.id) + '">' + esc(k.label) + "</button>").join("") + "</div></section>" +
        '<label class="section"><span class="lbl">' + esc(P.labels.customer) + '</span><input class="field" data-bind="nj.name" value="' + esc(n.name) + '" placeholder="Name"></label>' +
        '<label class="section"><span class="lbl">Adresse</span><input class="field" data-bind="nj.address" value="' + esc(n.address) + '" placeholder="Straße Nr/Tür, PLZ Ort"></label>' +
        '<label class="section"><span class="lbl">Telefon</span><input class="field" type="tel" data-bind="nj.phone" value="' + esc(n.phone) + '"></label>' +
        ((P.trades || []).length ? '<section class="section"><h3>Gewerk</h3><div class="toggles">' + P.trades.map((t) => '<button class="toggle" data-a="njtrade" data-t="' + esc(t.id) + '" aria-pressed="' + (n.trade === t.id) + '"' + mkStyle(t) + ">" + mkIcon(t) + esc(t.label) + "</button>").join("") + "</div></section>" : "") +
        '<section class="section"><h3>' + esc(P.labels.asset) + '</h3><div class="opts">' + P.components.filter((c) => !n.trade || !c.trade || c.trade === n.trade).map((c) => '<button class="opt' + (n.component === c.id ? " cur" : "") + '" data-a="njcomp" data-v="' + esc(c.id) + '">' + esc(c.label) + "</button>").join("") + "</div>" +
        '<input class="field" data-bind="nj.maker" value="' + esc(n.maker) + '" placeholder="Hersteller / Typ (optional)"></section>' +
        '<section class="section"><h3>Anliegen</h3>' + (Speech.available() ? talkBtn("issue", "Anliegen einsprechen", true) + '<div class="partial" id="partial"></div>' : "") +
        '<textarea class="say" id="nj-issue" data-bind="nj.issue" placeholder="Was hat der Kunde gemeldet?">' + esc(n.issue) + "</textarea></section>",
      dock: '<button class="btn primary xl" data-a="njsave">' + ic("check") + esc(P.labels.job) + " speichern</button>",
    };
  }

  /* ---------- Rendern ---------- */
  const views = { today: vToday, job: vJob, capture: vCapture, review: vReview, checklist: vChecklist, finish: vFinish, outbox: vOutbox, settings: vSettings, newjob: vNewJob };
  function render() {
    const v = (views[S.view] || vToday)();
    $app.className = (v.dock ? "has-dock" : "") + (v.tabs ? " has-tabs" : "");
    $app.innerHTML = '<header class="top">' + v.top + "</header><main>" + v.main + "</main>" +
      (v.dock || v.tabs ? '<div class="bottom">' + (v.dock ? '<div class="dock">' + v.dock + "</div>" : "") + (v.tabs ? tabBar(v.tabs) : "") + "</div>" : "") +
      vSheet() + vMarkup() + vViewer() + '<div id="toastbox"></div>';
    renderToast(); paintTalk(); markScrolled();
    if (S.view === "finish") initSig();
    if (S.markup) initMarkup();
  }
  // Leiste unten auf den Hauptseiten: Heute · Postausgang · Mehr
  function tabBar(cur) {
    const waiting = S.outbox.filter((m) => m.state !== "übergeben").length;
    const tab = (id, action, icon, label, count) => '<button data-a="' + action + '"' + (cur === id ? ' aria-current="page"' : "") + ">" + ic(icon) + "<span>" + label + "</span>" +
      (count ? '<i class="count num" aria-label="' + count + ' warten">' + count + "</i>" : "") + "</button>";
    return '<nav class="tabs" aria-label="Bereiche">' + tab("today", "home", "calendar", "Heute") + tab("outbox", "outbox", "tray", "Postausgang", waiting) + tab("more", "settings", "more", "Mehr") + "</nav>";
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
    b.innerHTML = S.toast ? '<div class="toast" role="status"><span>' + esc(S.toast.text) + "</span>" + (S.toast.undo ? '<button data-a="undo">Rückgängig</button>' : "") + "</div>" : "";
  }
  function updateDock() {
    const b = document.getElementById("to-review");
    if (b && S.draft) b.disabled = !(S.draft.text.trim() || S.draft.photos.length || (S.draft.audio || []).length);
  }

  /* ---------- Foto markieren ---------- */
  function vMarkup() {
    const m = S.markup; if (!m || !S.draft) return "";
    const p = S.draft.photos[m.i];
    const tool = (t, label, icon) => '<button class="toggle" data-a="mkTool" data-t="' + t + '" aria-pressed="' + (m.tool === t) + '">' + ic(icon) + label + "</button>";
    return '<div class="overlay" role="dialog" aria-modal="true" aria-label="Foto markieren">' +
      '<div class="ov-top"><button class="iconbtn" data-a="mkCancel" aria-label="Abbrechen">' + ic("x") + '</button><h2>Markieren</h2><span style="flex:1"></span><button class="iconbtn" data-a="mkUndo" aria-label="Letzten Strich zurück">' + ic("undo") + "</button></div>" +
      '<div class="ov-stage"><canvas id="mkcanvas"></canvas></div>' +
      '<div class="ov-bar"><div class="toggles">' + tool("pen", "Einkreisen", "pen") + tool("arrow", "Pfeil", "arrow") +
      (p.orig ? '<button class="toggle" data-a="mkReset">' + ic("undo") + "Original</button>" : "") + "</div>" +
      '<button class="btn primary xl" data-a="mkSave">' + ic("check") + "Übernehmen</button></div></div>";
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
    return '<div class="overlay" role="dialog" aria-modal="true" aria-label="Foto"><div class="ov-top"><button class="iconbtn" data-a="viewClose" aria-label="Schließen">' + ic("x") + '</button><h2>' + (v.showOrig ? "Original" : "Foto") + '</h2><span style="flex:1"></span>' +
      (v.orig ? '<button class="toggle" data-a="viewOrig" aria-pressed="' + v.showOrig + '">Original zeigen</button>' : "") + '</div><div class="ov-stage"><img alt="Foto" src="' + (v.showOrig ? v.orig : v.src) + '"></div></div>';
  }

  /* ---------- Unterschrift ---------- */
  function initSig() {
    const c = document.getElementById("sigpad"); if (!c) return;
    const box = c.parentElement; const ratio = window.devicePixelRatio || 1;
    c.width = box.clientWidth * ratio; c.height = box.clientHeight * ratio;
    const g = c.getContext("2d"); g.scale(ratio, ratio); g.lineWidth = 2.6; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#0b1a2a";
    let drawing = false, last = null, dirty = false;
    const pos = (e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    c.addEventListener("pointerdown", (e) => { drawing = true; last = pos(e); c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointermove", (e) => { if (!drawing) return; const p = pos(e); g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(p.x, p.y); g.stroke(); last = p; dirty = true; });
    const end = () => {
      if (!drawing) return; drawing = false;
      if (dirty) { const j = job(); j.signature = c.toDataURL("image/png"); j.signedAt = new Date().toISOString(); save(); }
    };
    c.addEventListener("pointerup", end); c.addEventListener("pointercancel", end);
  }

  /* ---------- Fotos ---------- */
  let photoTarget = null;
  const fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = "image/*"; fileInput.setAttribute("capture", "environment"); fileInput.multiple = true; fileInput.hidden = true; fileInput.id = "file-cap";
  document.body.appendChild(fileInput);
  fileInput.addEventListener("change", async () => {
    const files = Array.from(fileInput.files || []); fileInput.value = "";
    for (const f of files) {
      try {
        const p = await compressImage(f);
        if (photoTarget === "draft" && S.draft) S.draft.photos.push(p);
        if (photoTarget === "asset") { job().asset.photo = p; save(); }
      } catch (e) { toast("Foto konnte nicht gelesen werden."); }
    }
    render();
  });
  const importInput = document.createElement("input");
  importInput.type = "file"; importInput.accept = "application/json,.json"; importInput.hidden = true;
  document.body.appendChild(importInput);
  importInput.addEventListener("change", async () => {
    const f = importInput.files && importInput.files[0]; importInput.value = ""; if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (d.app !== "feldapp" || !Array.isArray(d.jobs)) throw new Error("falsches Format");
      if (d.pack !== P.id) { toast("Diese Sicherung gehört zu einem anderen Pack (" + d.pack + ")."); return; }
      S.importData = d; render();
    } catch (e) { toast("Diese Datei ist keine Sicherung der Feld-App."); }
  });
  function pickPhoto(target) { photoTarget = target; fileInput.multiple = target === "draft"; fileInput.click(); }

  /* ---------- Teilen, Kopieren, PDF ---------- */
  function canShare() { return !window.claude && !!navigator.share; }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast("Text kopiert. In Mail oder WhatsApp einfügen."); return true; }
    catch (e) { toast("Kopieren nicht möglich. Text bitte markieren."); return false; }
  }
  async function deliverFile(blob, filename, text) {
    try {
      if (window.claude && window.claude.use) {
        const dl = await window.claude.use("downloads");
        if (dl) { await dl.save({ filename, data: blob }); toast("PDF gespeichert"); return true; }
      }
      const file = new File([blob], filename, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: filename, text: text || "" }); return true; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
      return true;
    } catch (e) {
      if (e && (e.name === "AbortError" || e.code === "declined")) return false;
      toast("PDF konnte nicht gespeichert werden."); return false;
    }
  }

  function makePdf(j) {
    const J = window.jspdf && window.jspdf.jsPDF;
    if (!J) { toast("PDF-Baustein noch nicht geladen. Bitte einmal mit Netz öffnen."); return null; }
    const doc = new J({ unit: "mm", format: "a4" });
    const W = 210, M = 16, CW = W - 2 * M; let y = M;
    const k = kindOf(j.kind);
    const need = (h) => { if (y + h > 297 - M) { doc.addPage(); y = M; } };
    const INK = "#14181f", MUTED = "#535b68";
    const css = getComputedStyle(document.documentElement);
    const brandA = css.getPropertyValue("--brand-a").trim() || INK, brandB = css.getPropertyValue("--brand-b").trim() || MUTED;
    const txt = (s, size, bold, color) => {
      doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size || 10); doc.setTextColor(color || INK);
      const lines = doc.splitTextToSize(String(s), CW); need(lines.length * (size || 10) * 0.42 + 1);
      doc.text(lines, M, y + (size || 10) * 0.35); y += lines.length * (size || 10) * 0.42 + 1.5;
    };
    const rule = () => { need(4); doc.setDrawColor("#d5dae2"); doc.line(M, y, W - M, y); y += 4; };
    const kv = (pairs) => pairs.forEach(([a, b]) => { need(6); doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(MUTED); doc.text(a, M, y + 3.5); doc.setTextColor(INK); const l = doc.splitTextToSize(String(b), CW - 45); doc.text(l, M + 45, y + 3.5); y += l.length * 4.3 + 1.2; });

    // Kopfleiste in den zwei Markenfarben
    doc.setFillColor(brandA); doc.rect(0, 0, W * 0.62, 4, "F"); doc.setFillColor(brandB); doc.rect(W * 0.62, 0, W * 0.38, 4, "F");
    y = 12; txt(S.settings.company || P.labels.company, 10, true, MUTED);
    txt(k.report, 20, true); txt(dShort(j.arrivedAt || j.scheduled) + (S.settings.tech ? " · Monteur: " + S.settings.tech : ""), 10, false, MUTED); rule();
    kv([[P.labels.customer, j.customer.name], ["Adresse", j.customer.address], ["Telefon", j.customer.phone || "–"], [P.labels.asset, j.asset.label + (j.asset.maker ? " · " + j.asset.maker : "") + (j.asset.year ? " · Bj. " + j.asset.year : "")], ["Anliegen", j.issue || "–"],
      ...(j.departedAt ? [["Losgefahren", tFmt(j.departedAt)], ["Fahrzeit", dur(j.departedAt, j.arrivedAt)]] : []),
      ["Angekommen", tFmt(j.arrivedAt)], ["Arbeit fertig", tFmt(j.leftAt)], ["Arbeitszeit", dur(j.arrivedAt, j.leftAt)]]);
    rule();
    txt("Befunde und Arbeiten", 13, true);
    j.entries.forEach((e) => {
      need(12); txt(tFmt(e.at) + "  " + typeOf(e.type).label + (e.component ? " · " + e.component.label : "") + "  [" + (e.status === "offen" ? "offen" : "erledigt") + "]", 10.5, true);
      e.fields.forEach((f) => txt("    " + f.label + ": " + f.value + (f.unit ? " " + f.unit : ""), 10));
      e.materials.forEach((m) => txt("    Material: " + fmtQty(m.qty) + " " + m.unit + " " + m.label, 10));
      if (e.text) txt("    „" + e.text.trim() + "“", 9.5, false, MUTED);
      if ((e.audio || []).length) txt("    Sprachaufnahme liegt vor (" + e.audio.map((a) => mmss(a.ms)).join(", ") + ")", 9, false, MUTED);
      if ((e.log || []).length > 1) txt("    Verlauf: " + e.log.map((l) => l.s + " " + dShort(l.at) + " " + tFmt(l.at)).join(", dann "), 9, false, MUTED);
      y += 1.5;
    });
    if (!j.entries.length) txt("Keine Einträge.", 10, false, MUTED);
    const mats = aggregateMaterials(j);
    if (mats.length) { rule(); txt("Material", 13, true); mats.forEach((m) => txt(fmtQty(m.qty) + " " + m.unit + "   " + m.label + (m.open ? "  (zu bestellen)" : ""), 10)); }
    if (j.checklist) {
      const cl = P.checklists.find((c) => c.id === j.checklist.id);
      rule(); txt(cl.label, 13, true);
      cl.items.forEach((x) => { const v = j.checklist.items[x.id] || {}; txt((v.s === "ok" ? "[ok]   " : v.s === "bad" ? "[MANGEL] " : v.s === "na" ? "[entf.] " : "[ – ]   ") + x.label + (v.v ? ": " + v.v + " " + (x.unit || "") : ""), 10); });
    }
    const photos = []; j.entries.forEach((e) => e.photos.forEach((p) => photos.push(p))); if (j.asset.photo) photos.unshift(j.asset.photo);
    if (photos.length) {
      const cols = 3, gap = 4, pw = (CW - gap * (cols - 1)) / cols;
      const fitH = (p) => Math.min(70, pw * (p.h / p.w));
      const rowH = (start) => Math.max(...photos.slice(start - (start % cols), start - (start % cols) + cols).map(fitH));
      need(4 + 8 + rowH(0) + gap); rule(); txt("Fotos", 13, true);
      photos.forEach((p, i) => {
        // Seitenverhältnis behalten: in ein Feld pw x 70 mm einpassen
        const boxH = 70, ratio = p.h / p.w;
        const w = ratio * pw > boxH ? boxH / ratio : pw, h = w * ratio;
        if (i % cols === 0) need(rowH(i) + gap);
        const x = M + (i % cols) * (pw + gap) + (pw - w) / 2;
        try { doc.addImage(p.data, "JPEG", x, y, w, h); } catch (e) { /* Bild überspringen */ }
        if (i % cols === cols - 1 || i === photos.length - 1) y += rowH(i - (i % cols)) + gap;
      });
    }
    rule(); need(48); txt("Unterschrift " + P.labels.customer, 11, true);
    if (j.signature) { try { doc.addImage(j.signature, "PNG", M, y, 80, 30); } catch (e) {} y += 31; }
    else y += 20;
    doc.setDrawColor(INK); doc.line(M, y, M + 80, y); y += 4;
    txt((j.signer || "") + (j.signedAt ? " · " + dShort(j.signedAt) + " " + tFmt(j.signedAt) : ""), 9.5, false, MUTED);
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(MUTED); doc.text("Erstellt mit " + brandName() + " · Seite " + i + "/" + n, M, 297 - 8); }
    return doc.output("blob");
  }
  function pdfName(j) { return (kindOf(j.kind).report + "_" + j.customer.name + "_" + dShort(j.arrivedAt || j.scheduled)).replace(/[^\wäöüÄÖÜß.-]+/g, "_") + ".pdf"; }

  /* ---------- Aktionen ---------- */
  let undoFn = null;
  const A = {
    home: () => go("today"),
    open: (el) => go("job", { jobId: el.dataset.id }),
    backjob: () => { save(); go("job"); },
    outbox: () => go("outbox"),
    settings: () => go("settings", { confirmReset: false }),
    capture: (el) => {
      const j = S.jobs.find((x) => x.id === (el.dataset.id || S.jobId));
      const type = el.dataset.type || kindOf(j.kind).firstEntry || P.entryTypes[0].id;
      go("capture", { jobId: j.id, draft: { type, photos: [], text: "" } });
    },
    settype: (el) => { S.draft.type = el.dataset.type; render(); },
    photo: () => pickPhoto("draft"),
    assetphoto: () => pickPhoto("asset"),
    delphoto: (el) => {
      const i = +el.dataset.i; const [p] = S.draft.photos.splice(i, 1); render();
      undoFn = () => { S.draft.photos.splice(i, 0, p); render(); }; toast("Foto entfernt", true);
    },
    backcapture: () => go("capture"),
    review: () => {
      const d = S.draft, j = job(), t = typeOf(d.type);
      const ex = extract(d.text, P, { learned: S.learned, defaultComponent: j.asset.component, materialMode: !!t.materialMode, defaultRoute: t.route, defaultStatus: t.defaultStatus || "erledigt" });
      d.rev = { component: ex.component, fields: ex.fields, materials: ex.materials, status: ex.status, route: ex.route };
      go("review");
    },
    sheet: (el) => {
      const kind = el.dataset.kind;
      S.sheet = { kind, i: el.dataset.i != null ? +el.dataset.i : null };
      if (kind === "addmaterial") S.sheet.tmp = { id: null, label: "", qty: 1, unit: "Stk.", sure: true, raw: "" };
      render();
    },
    closesheet: (el, ev) => {
      if (ev && ev.target.closest("[data-stop]") && el.classList.contains("sheet-back")) return;
      stopListening();
      if (S.sheet && S.sheet.kind === "addmaterial" && S.sheet.tmp.id) S.draft.rev.materials.push(S.sheet.tmp);
      if (S.sheet && S.sheet.kind === "field") { const inp = document.getElementById("fv"); if (inp) { S.draft.rev.fields[S.sheet.i].value = inp.value; } }
      S.sheet = null; render();
    },
    pick: (el) => {
      const sh = S.sheet, r = S.draft.rev;
      if (sh.kind === "type") S.draft.type = el.dataset.v;
      if (sh.kind === "component") {
        const c = comp(el.dataset.v);
        if (r.component && r.component.raw && r.component.id !== c.id) learn(r.component.raw, "component", c.id, c.label);
        r.component = { id: c.id, label: c.label, sure: true, raw: r.component ? r.component.raw : "" };
      }
      S.sheet = null; render();
    },
    savefield: () => { const f = S.draft.rev.fields[S.sheet.i]; f.value = document.getElementById("fv").value.trim(); f.sure = true; S.sheet = null; render(); },
    delfield: () => { S.draft.rev.fields.splice(S.sheet.i, 1); S.sheet = null; render(); },
    addfield: (el) => {
      const key = el.dataset.k;
      const m = key === "code" ? { key: "code", label: P.code.label, unit: "" } : P.measures.find((x) => x.key === key);
      S.draft.rev.fields.push({ key: m.key, label: m.label, value: "", unit: m.unit, sure: true, raw: "" });
      S.sheet = { kind: "field", i: S.draft.rev.fields.length - 1 }; render();
      setTimeout(() => { const i = document.getElementById("fv"); if (i) i.focus(); }, 50);
    },
    qty: (el) => { const m = curMat(); m.qty = Math.max(0, Math.round((Number(m.qty) + Number(el.dataset.d)) * 100) / 100); m.sure = true; render(); },
    qtyset: (el) => { const m = curMat(); m.qty = +el.dataset.q; m.sure = true; render(); },
    unit: (el) => { const m = curMat(); m.unit = el.dataset.u; render(); },
    pickart: (el) => {
      const m = curMat(); const a = P.articles.find((x) => x.id === el.dataset.v);
      if (m.raw && m.id && m.id !== a.id) learn(m.raw, "article", a.id, a.label);
      Object.assign(m, { id: a.id, label: a.label, unit: m.id ? m.unit : a.unit, sure: true }); render();
    },
    delmaterial: () => { S.draft.rev.materials.splice(S.sheet.i, 1); S.sheet = null; render(); },
    setstatus: (el) => { S.draft.rev.status = el.dataset.s; render(); },
    route: (el) => { const r = S.draft.rev.route, id = el.dataset.r; const i = r.indexOf(id); if (i >= 0) r.splice(i, 1); else r.push(id); render(); },
    saveentry: () => {
      const d = S.draft, r = d.rev, j = job();
      const now = new Date().toISOString();
      const e = { id: uid(), at: now, by: S.settings.tech || "", type: d.type, photos: d.photos, audio: d.audio || [], text: d.text, component: r.component, fields: r.fields, materials: r.materials, status: r.status, route: r.route.slice(), log: [{ at: now, s: r.status, by: S.settings.tech || "" }] };
      j.entries.push(e);
      if (!j.arrivedAt) j.arrivedAt = e.at;
      r.route.forEach((to) => {
        const subj = (to === "lager" ? "Materialbedarf" : typeOf(e.type).label) + ": " + j.customer.name;
        let body = jobHead(j) + "\n\n" + entryText(e);
        if (to === "lager" && e.materials.length) body = "Bitte bestellen / herrichten für " + j.customer.name + ":\n" + e.materials.map((m) => "• " + fmtQty(m.qty) + " " + m.unit + " " + m.label).join("\n") + "\n\n" + jobHead(j) + (e.text ? "\n\nNotiz Monteur: „" + e.text.trim() + "“" : "");
        queue(to, subj, body, j.id);
      });
      S.draft = null; save(); go("job");
      toast(r.route.length ? "Gespeichert · " + r.route.length + " im Postausgang" : "Gespeichert");
    },
    delentry: (el) => {
      const j = job(), i = +el.dataset.i; const [e] = j.entries.splice(i, 1); save(); render();
      undoFn = () => { j.entries.splice(i, 0, e); save(); render(); }; toast("Eintrag gelöscht", true);
    },
    depart: () => { const j = job(); j.departedAt = new Date().toISOString(); save(); render(); },
    arrive: () => { const j = job(); j.arrivedAt = new Date().toISOString(); save(); render(); },
    resolve: (el) => {
      const j = S.jobs.find((x) => x.id === el.dataset.j); const e = j.entries[+el.dataset.i];
      const at = new Date().toISOString();
      e.log = (e.log && e.log.length ? e.log : [{ at: e.at, s: e.status, by: e.by || "" }]);
      e.log.push({ at, s: "erledigt", by: S.settings.tech || "" });
      e.status = "erledigt"; save(); render();
      undoFn = () => { e.log.pop(); e.status = "offen"; save(); render(); }; toast("Als erledigt gemeldet", true);
    },
    delaudio: (el) => {
      const i = +el.dataset.i; const [a] = S.draft.audio.splice(i, 1); render();
      undoFn = () => { S.draft.audio.splice(i, 0, a); render(); }; toast("Aufnahme entfernt", true);
    },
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
    togglerec: () => { S.settings.recordAudio = S.settings.recordAudio === false; save(); render(); },
    exportjson: async () => {
      const data = JSON.stringify({ app: "feldapp", pack: P.id, packVersion: P.version, at: new Date().toISOString(), jobs: S.jobs, outbox: S.outbox, learned: S.learned, settings: S.settings });
      await deliverFile(new Blob([data], { type: "application/json" }), "Sicherung_" + P.id + "_" + new Date().toISOString().slice(0, 10) + ".json", "Sicherung der Feld-App");
    },
    exportcsv: async () => {
      const rows = [["Datum", P.labels.customer, "Adresse", "Artikel", "Menge", "Einheit", "Status", "Notiz"]];
      S.jobs.forEach((j) => j.entries.forEach((e) => e.materials.forEach((m) => rows.push([dShort(e.at), j.customer.name, j.customer.address, m.label, fmtQty(m.qty), m.unit, e.status, (e.text || "").trim()]))));
      if (rows.length === 1) { toast("Noch kein Material erfasst."); return; }
      const csv = "\ufeff" + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(";")).join("\r\n");
      await deliverFile(new Blob([csv], { type: "text/csv" }), "Material_" + new Date().toISOString().slice(0, 10) + ".csv", "Materialliste");
    },
    import1: () => { importInput.click(); },
    import0: () => { S.importData = null; render(); },
    import2: async () => {
      const d = S.importData; S.jobs = d.jobs; S.outbox = d.outbox || []; S.learned = d.learned || {}; Object.assign(S.settings, d.settings || {});
      S.importData = null; await save(); go("today"); toast("Sicherung eingespielt");
    },
    leave: () => { const j = job(); j.leftAt = new Date().toISOString(); save(); render(); },
    checklist: () => go("checklist"),
    checkset: (el) => {
      const j = job(); const id = el.dataset.item; const cur = j.checklist.items[id] || {};
      j.checklist.items[id] = Object.assign({}, cur, { s: cur.s === el.dataset.s ? null : el.dataset.s }); save(); render();
    },
    finish: () => go("finish"),
    sigclear: () => { const j = job(); j.signature = null; j.signedAt = null; save(); render(); },
    pdf: async (el) => {
      const j = el.dataset.job ? S.jobs.find((x) => x.id === el.dataset.job) : job(); if (!j) return;
      const blob = makePdf(j); if (blob) await deliverFile(blob, pdfName(j), kindOf(j.kind).report + " " + j.customer.name);
    },
    close: () => {
      const j = job();
      if (!j.signature) { toast("Bitte zuerst unterschreiben lassen."); return; }
      if (!j.leftAt) j.leftAt = new Date().toISOString();
      j.closedAt = new Date().toISOString();
      const mats = aggregateMaterials(j); const k = kindOf(j.kind);
      const body = jobHead(j) + "\n\n" + (j.departedAt ? "Losgefahren " + tFmt(j.departedAt) + " · Fahrzeit " + dur(j.departedAt, j.arrivedAt) + "\n" : "") + "Angekommen " + tFmt(j.arrivedAt) + " · fertig " + tFmt(j.leftAt) + " · Arbeitszeit " + dur(j.arrivedAt, j.leftAt) +
        "\n\n" + j.entries.map(entryText).join("\n\n") + (mats.length ? "\n\nMaterial gesamt:\n" + mats.map((m) => "• " + fmtQty(m.qty) + " " + m.unit + " " + m.label + (m.open ? " (zu bestellen)" : "")).join("\n") : "") +
        "\n\nUnterschrieben von " + (j.signer || "Kunde") + " um " + tFmt(j.signedAt) + ". " + k.report + " als PDF im Anhang.";
      queue("buero", k.report + ": " + j.customer.name + " · zur Verrechnung", body, j.id, j.id);
      save(); go("job"); toast(k.report + " liegt im Postausgang");
    },
    sendmsg: async (el) => {
      const m = S.outbox.find((x) => x.id === el.dataset.id);
      const addr = m.to === "lager" ? S.settings.stockEmail : S.settings.officeEmail;
      const full = (addr ? "An: " + addr + "\n" : "") + "Betreff: " + m.subject + "\n\n" + m.body;
      if (canShare()) {
        try {
          const share = { title: m.subject, text: m.body };
          if (m.attach) {
            const j = S.jobs.find((x) => x.id === m.attach); const blob = j && makePdf(j);
            if (blob) { const f = new File([blob], pdfName(j), { type: "application/pdf" }); if (navigator.canShare && navigator.canShare({ files: [f] })) share.files = [f]; }
          }
          await navigator.share(share); m.state = "übergeben"; save(); render(); toast("Übergeben");
        } catch (e) { if (e.name !== "AbortError") copy(full); }
      } else if (await copy(full)) { /* bleibt „wartet“, bis der Monteur „Ist erledigt“ tippt */ }
    },
    markdone: (el) => { const m = S.outbox.find((x) => x.id === el.dataset.id); m.state = "übergeben"; save(); render(); },
    undo: () => { if (undoFn) { undoFn(); undoFn = null; } S.toast = null; renderToast(); },
    reset1: () => { S.confirmReset = true; render(); },
    reset0: () => { S.confirmReset = false; render(); },
    reset2: async () => { S.jobs = seed(); S.outbox = []; S.learned = {}; S.confirmReset = false; await save(); go("today"); toast("Beispieldaten geladen"); },
    newjob: () => {
      const tr = (P.trades || [])[0] || null;
      const c = P.components.find((x) => !tr || x.trade === tr.id) || P.components[0];
      go("newjob", { newJob: { kind: P.jobKinds[0].id, trade: tr ? tr.id : null, name: "", address: "", phone: "", component: c.id, maker: "", issue: "" } });
    },
    njkind: (el) => { S.newJob.kind = el.dataset.k; render(); },
    njtrade: (el) => {
      S.newJob.trade = el.dataset.t;
      const c = P.components.find((x) => x.trade === el.dataset.t); if (c) S.newJob.component = c.id;
      render();
    },
    theme: (el) => { S.settings.theme = el.dataset.t; save(); applyTheme(); render(); },
    njcomp: (el) => { S.newJob.component = el.dataset.v; render(); },
    njsave: () => {
      const n = S.newJob; if (!n.name.trim()) { toast("Bitte den Namen des Kunden eintragen."); return; }
      const c = comp(n.component);
      const j = { id: uid(), kind: n.kind, trade: n.trade || c.trade || null, scheduled: new Date().toISOString(), customer: { name: n.name.trim(), address: n.address.trim(), phone: n.phone.trim() }, asset: { component: c.id, label: c.label, maker: n.maker.trim(), year: "" }, issue: n.issue.trim(), entries: [] };
      S.jobs.push(j); save(); go("job", { jobId: j.id, newJob: null });
    },
  };
  function curMat() { return S.sheet.kind === "material" ? S.draft.rev.materials[S.sheet.i] : S.sheet.tmp; }
  function learn(raw, kind, id, label) {
    if (!raw) return; S.learned[raw] = { kind, id }; save();
    setTimeout(() => toast("Gemerkt: „" + raw + "“ heißt " + label), 60);
  }

  /* ---------- Ereignisse ---------- */
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-a]"); if (!el || el.disabled) return;
    if (el.classList.contains("sheet-back") && ev.target !== el) return;
    const fn = A[el.dataset.a]; if (fn) fn(el, ev);
  });
  document.addEventListener("input", (ev) => {
    const el = ev.target; const b = el.dataset && el.dataset.bind; if (!b) return;
    if (b === "draft.text") { S.draft.text = el.value; updateDock(); }
    else if (b.startsWith("settings.")) { S.settings[b.slice(9)] = el.value; save(); }
    else if (b.startsWith("nj.")) { S.newJob[b.slice(3)] = el.value; }
    else if (b === "signer") { job().signer = el.value; save(); }
    else if (b === "check") { const j = job(); const id = el.dataset.item; j.checklist.items[id] = Object.assign({}, j.checklist.items[id], { v: el.value }); save(); }
  });
  // Sprechtaste: halten = Funkgerät, kurz tippen = Ein/Aus
  document.addEventListener("pointerdown", (ev) => {
    const b = ev.target.closest("[data-talk]"); if (!b) return;
    ev.preventDefault();
    if (S.listen) { stopListening(); b.dataset.skipup = "1"; return; }
    if (!startListening(b.dataset.talk)) {
      const ta = document.getElementById("say") || document.getElementById("nj-issue");
      if (ta) { ta.focus(); toast("Mikrofon-Taste der Tastatur antippen und reden."); }
      return;
    }
    b.dataset.skipup = "";
  });
  document.addEventListener("pointerup", (ev) => {
    const b = ev.target.closest("[data-talk]");
    if (!S.listen) return;
    if (b && b.dataset.skipup === "1") { b.dataset.skipup = ""; return; }
    if (Date.now() - S.listen.t0 > 650) stopListening();
  });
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
  function seed() { return window.DEMO_JOBS().map((j) => Object.assign({ entries: [] }, j)); }
  (async function boot() {
    render();
    await Store.init();
    S.jobs = await Store.get("jobs", null) || seed();
    S.outbox = await Store.get("outbox", []);
    S.learned = await Store.get("learned", {});
    S.settings = Object.assign(S.settings, await Store.get("settings", {}));
    applyTheme();
    // Beispiel-Einsätze aus einer älteren Version um neue Beispielfelder und -einsätze ergänzen
    const fresh = window.DEMO_JOBS();
    S.jobs.forEach((j) => { const f = j.demo && fresh.find((x) => x.id === j.id); if (f && !j.asset.history && f.asset.history) j.asset.history = f.asset.history; });
    if (S.jobs.some((j) => j.demo)) fresh.forEach((f) => { if (!S.jobs.some((j) => j.id === f.id)) S.jobs.push(Object.assign({ entries: [] }, f)); });
    // Beispiel-Einsätze auf heute ziehen, damit „Heute“ nie leer ist
    const today = new Date().toDateString();
    S.jobs.forEach((j) => { if (j.demo && !j.arrivedAt && new Date(j.scheduled).toDateString() !== today) { const d = new Date(j.scheduled), n = new Date(); n.setHours(d.getHours(), d.getMinutes(), 0, 0); j.scheduled = n.toISOString(); } });
    render();
    await Speech.init();
    render();
    if ("serviceWorker" in navigator && !window.claude && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  })();
})();
