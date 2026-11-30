/* Beispiel-Einsätze für den ersten Start. Gehören zum Pack-Demo, nicht zum Kern. */
window.DEMO_JOBS = function () {
  const d = new Date();
  const at = (h, m) => { const x = new Date(d); x.setHours(h, m, 0, 0); return x.toISOString(); };
  return [
    {
      id: "demo-1", demo: true, kind: "stoerung", scheduled: at(8, 0),
      customer: { name: "Fam. Huber", address: "Gentzgasse 12/4, 1180 Wien", phone: "+43 1 000 00 01" },
      asset: { component: "therme", label: "Gas-Brennwerttherme", maker: "Vaillant ecoTEC plus", year: "2014" },
      issue: "Therme geht immer wieder auf Störung, kein Warmwasser.",
    },
    {
      id: "demo-2", demo: true, kind: "wartung", scheduled: at(10, 30),
      customer: { name: "Novak, Petra", address: "Hauptstraße 41, 2340 Mödling", phone: "+43 660 000 00 02" },
      asset: { component: "waermepumpe", label: "Luft-Wasser-Wärmepumpe", maker: "Daikin Altherma 3", year: "2021" },
      issue: "Jährliche Wartung laut Wartungsvertrag.",
    },
    {
      id: "demo-3", demo: true, kind: "reparatur", scheduled: at(13, 30),
      customer: { name: "Berger GmbH, Büro 2. OG", address: "Lerchenfelder Gürtel 9, 1070 Wien", phone: "+43 1 000 00 03" },
      asset: { component: "boiler", label: "Elektro-Boiler 120 l", maker: "Austria Email", year: "2009" },
      issue: "Sicherheitsventil tropft dauernd.",
    },
  ];
};
