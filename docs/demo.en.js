/* Example jobs for the first start in English (UK). Belong to the pack demo, not the Kern. Same ids as the German demo. */
(window.DEMOS = window.DEMOS || {}).en = function () {
  const d = new Date();
  const at = (h, m) => { const x = new Date(d); x.setHours(h, m, 0, 0); return x.toISOString(); };
  return [
    {
      id: "demo-1", demo: true, kind: "stoerung", scheduled: at(8, 0),
      customer: { name: "Mr & Mrs Hughes", address: "12 Elm Grove, Leeds LS6 2AB", phone: "+44 113 000 0001", email: "hughes@example.com" },
      asset: { component: "therme", label: "Gas combi boiler", maker: "Worcester Bosch Greenstar 30i", year: "2014",
        history: [
          { date: "2025-10-14", kind: "wartung", text: "Annual service. Ignition electrode replaced, CO 18 ppm, system pressure 1.4 bar." },
          { date: "2024-01-22", kind: "stoerung", text: "Fault F28 after gas supply interruption, gas valve checked, working again." },
        ] },
      issue: "Boiler keeps locking out, no hot water.",
    },
    {
      id: "demo-2", demo: true, kind: "wartung", scheduled: at(10, 30),
      customer: { name: "Patel, Priya", address: "41 High Street, Harrogate HG1 1AA", phone: "+44 7700 900002", email: "p.patel@example.com" },
      asset: { component: "waermepumpe", label: "Air source heat pump", maker: "Daikin Altherma 3", year: "2021",
        history: [{ date: "2025-11-18", kind: "wartung", text: "Evaporator cleaned, strainer full, flow 35 °C." }] },
      issue: "Annual service under the maintenance contract.",
    },
    {
      id: "demo-6", demo: true, kind: "inbetriebnahme", scheduled: at(13, 30),
      customer: { name: "New build, Stewart", address: "3 Linden Way, Ilkley LS29 8AA", phone: "+44 7700 900006", email: "stewart@example.com" },
      asset: { component: "waermepumpe", label: "Air source heat pump (new)", maker: "", year: "" },
      issue: "Commissioning after install, hand over to the customer. Record the underfloor heating pressure test, take the data plate.",
    },
  ];
};
