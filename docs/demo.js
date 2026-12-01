/* Beispiel-Einsätze für den ersten Start. Gehören zum Pack-Demo, nicht zum Kern. */
window.DEMO_JOBS = function () {
  const d = new Date();
  const at = (h, m) => { const x = new Date(d); x.setHours(h, m, 0, 0); return x.toISOString(); };
  return [
    {
      id: "demo-1", demo: true, kind: "stoerung", scheduled: at(8, 0),
      customer: { name: "Fam. Huber", address: "Gentzgasse 12/4, 1180 Wien", phone: "+43 1 000 00 01", email: "huber@example.com" },
      asset: { component: "therme", label: "Gas-Brennwerttherme", maker: "Vaillant ecoTEC plus", year: "2014",
        history: [
          { date: "2025-10-14", kind: "wartung", text: "Jahreswartung. Zündelektrode getauscht, CO 18 ppm, Anlagendruck 1,4 bar." },
          { date: "2024-01-22", kind: "stoerung", text: "Störung F28 nach Gasunterbrechung, Gasarmatur geprüft, läuft wieder." },
        ] },
      issue: "Therme geht immer wieder auf Störung, kein Warmwasser.",
    },
    {
      id: "demo-2", demo: true, kind: "wartung", scheduled: at(10, 30),
      customer: { name: "Novak, Petra", address: "Hauptstraße 41, 2340 Mödling", phone: "+43 660 000 00 02", email: "p.novak@example.com" },
      asset: { component: "waermepumpe", label: "Luft-Wasser-Wärmepumpe", maker: "Daikin Altherma 3", year: "2021",
        history: [{ date: "2025-11-18", kind: "wartung", text: "Verdampfer gereinigt, Schmutzfänger voll, Vorlauf 35 °C." }] },
      issue: "Jährliche Wartung laut Wartungsvertrag.",
    },
    {
      id: "demo-6", demo: true, kind: "inbetriebnahme", scheduled: at(13, 30),
      customer: { name: "Neubau Steiner", address: "Lindenweg 3, 3400 Klosterneuburg", phone: "+43 664 000 00 06", email: "steiner@example.com" },
      asset: { component: "waermepumpe", label: "Luft-Wasser-Wärmepumpe (neu)", maker: "", year: "" },
      issue: "Inbetriebnahme nach der Montage, Kunden einschulen. Druckprobe Fußbodenheizung protokollieren, Typenschild aufnehmen.",
    },
  ];
};
(window.DEMOS = window.DEMOS || {}).de = window.DEMO_JOBS;
// Beispiele aus Build 1/2, die es nicht mehr gibt: nur zum Erkennen unberührter Altbestände beim Update
(window.DEMOS_OLD = window.DEMOS_OLD || {}).de = function () {
  const d = new Date();
  const at = (h, m) => { const x = new Date(d); x.setHours(h, m, 0, 0); return x.toISOString(); };
  return [
    {
      id: "demo-3", demo: true, kind: "reparatur", scheduled: at(13, 30),
      customer: { name: "Berger GmbH, Büro 2. OG", address: "Lerchenfelder Gürtel 9, 1070 Wien", phone: "+43 1 000 00 03", email: "office@berger.example.com" },
      asset: { component: "boiler", label: "Elektro-Boiler 120 l", maker: "Austria Email", year: "2009",
        history: [{ date: "2023-03-07", kind: "reparatur", text: "Schutzanode getauscht, Speicher entkalkt." }] },
      issue: "Sicherheitsventil tropft dauernd.",
    },
    {
      id: "demo-4", demo: true, kind: "reparatur", scheduled: at(15, 0),
      customer: { name: "Hausverwaltung Kern, Top 7", address: "Kreuzgasse 21/7, 1180 Wien", phone: "+43 1 000 00 04" },
      asset: { component: "spuelkasten", label: "Unterputz-Spülkasten", maker: "Geberit Sigma", year: "2012",
        history: [{ date: "2024-06-03", kind: "reparatur", text: "Füllventil getauscht, Spülkasten entkalkt." }] },
      issue: "WC rinnt dauernd nach. Mieterin ist ab 14 Uhr zu Hause.",
    },
    {
      id: "demo-5", demo: true, kind: "wartung", scheduled: at(16, 30),
      customer: { name: "Dr. Aigner, Ordination", address: "Hernalser Hauptstraße 88, 1170 Wien", phone: "+43 1 000 00 05" },
      asset: { component: "klima", label: "Split-Klimagerät", maker: "Mitsubishi Electric", year: "2019",
        history: [{ date: "2025-05-12", kind: "wartung", text: "Filter gereinigt, Kondensatablauf frei gemacht." }] },
      issue: "Jährliche Wartung. Innengerät im Behandlungsraum tropft leicht.",
    },
  ];
};
