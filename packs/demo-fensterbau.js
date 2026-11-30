/* Beispiel-Einsätze zum Fensterbau-Pack (nur für die Gegenprobe im Test). */
window.DEMO_JOBS = function () {
  const d = new Date();
  const at = (h, m) => { const x = new Date(d); x.setHours(h, m, 0, 0); return x.toISOString(); };
  return [
    {
      id: "fb-1", demo: true, kind: "reklamation", scheduled: at(8, 0),
      customer: { name: "Fam. Lechner", address: "Schopenhauerstraße 5/3, 1180 Wien", phone: "+43 1 000 00 11" },
      asset: { component: "fluegel", label: "Drehkippfenster Schlafzimmer", maker: "Internorm KF 410", year: "2019",
        history: [{ date: "2025-04-02", kind: "service", text: "Beschlag nachgestellt, Flügel schleift nicht mehr." }] },
      issue: "Fenster im Schlafzimmer lässt sich schwer schließen, zieht am Rand.",
    },
    {
      id: "fb-2", demo: true, kind: "wartung", scheduled: at(11, 0),
      customer: { name: "Hausverwaltung Pichler", address: "Währinger Straße 120, 1180 Wien", phone: "+43 1 000 00 12" },
      asset: { component: "fenster", label: "Holz-Alu-Fenster, 14 Stück", maker: "Josko", year: "2016", history: [] },
      issue: "Jährliche Fensterwartung Stiegenhaus und Gemeinschaftsräume.",
    },
  ];
};
