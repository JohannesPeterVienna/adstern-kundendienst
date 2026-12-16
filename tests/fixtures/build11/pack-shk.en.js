/*
 * SHK-Pack auf Englisch (Großbritannien und Irland: Heating & Plumbing) – reine Konfiguration.
 * Gleiche ids wie im deutschen Pack (pack-shk.js), damit Einsätze beim Umschalten der Sprache lesbar bleiben.
 * Einheiten wie bei uns: bar, °C, kW. Eine US-Ausgabe (psi, °F, furnace, water heater) wäre ein eigenes Pack.
 */
(window.PACKS = window.PACKS || {}).en = {
  id: "shk-kundendienst",
  version: "0.4.0",
  name: "Heating & Plumbing · Service",
  lang: "en",
  locale: "en-GB",

  // Marke: Platzhalter, bis der Name entschieden ist (die einzige Stelle für den englischen Namen)
  // Kaufprodukt der Vollversion im App Store (einmaliger Kauf, nicht verbrauchbar)
  store: { fullVersion: "at.adstern.servicebericht.vollversion" },
  brand: { name: "Flowret", short: "Flowret", parts: ["Flow", "ret"], sub: "Plumber Job Sheets", storeTitle: "Flowret: Plumber Job Sheets", storeTitleUS: "Flowret: HVAC Service Tickets", storeSubtitle: "Service reports for HVAC techs" },

  trades: [
    { id: "heizung", label: "Heating · Hot water", marker: "accent", icon: "flame" },
    { id: "sanitaer", label: "Plumbing · Cold water", marker: "cold", icon: "drop" },
    { id: "klima", label: "Air con · Refrigeration", marker: "clima", icon: "snow" },
  ],

  labels: {
    job: "Job",
    jobs: "Jobs",
    customer: "Customer",
    toCustomer: "to the customer",
    asset: "Appliance",
    assetPhotoHint: "Photograph the data plate",
    company: "Your heating & plumbing company",
    assetPhoto: "Data plate",
    history: "Previous jobs on this appliance",
    place: "Room",
    places: "Rooms",
  },

  examples: {
    capture: "e.g. “Boiler fault F28, ignition electrode worn, order two, system pressure 1.2 bar, come back tomorrow morning”",
    checklist: "Say the readings, e.g. “System pressure 1.6 bar, CO 12 ppm”",
  },

  jobKinds: [
    { id: "stoerung", label: "Breakdown", report: "Breakdown report", tone: "bad", firstEntry: "befund" },
    { id: "wartung", label: "Service", report: "Service record", firstEntry: "messung", sections: ["head", "times", "checklist", "entries", "materials", "photos", "signature"] },
    { id: "reparatur", label: "Repair", report: "Job sheet", firstEntry: "befund" },
    { id: "inbetriebnahme", label: "Commissioning", report: "Commissioning record", firstEntry: "messung", sections: ["head", "times", "checklist", "entries", "materials", "photos", "signature"] },
  ],

  entryTypes: [
    { id: "befund", label: "Diagnosis", sub: "fault, fault code", example: "Boiler showing F28, gas pressure fine, ignition electrode worn", icon: "search", photoHint: "Photograph the display with the fault code, and the data plate", route: [] },
    { id: "arbeit", label: "Work done", sub: "fixed, replaced", example: "Replaced ignition electrode, cleaned burner, working again", icon: "wrench", photoHint: "Take before and after photos", route: [] },
    { id: "material", label: "Parts", sub: "order, fitted", example: "Order two isolating valves and a flexi hose for the bathroom", icon: "box", photoHint: "Photograph the old part or the data plate", route: ["lager"], materialMode: true, defaultStatus: "offen", required: ["material"] },
    { id: "messung", label: "Readings", sub: "pressure, flue gas, °C", example: "System pressure 1.6 bar, CO 12 ppm, flow 65 degrees", icon: "gauge", photoHint: "Photograph the analyser or the printout", route: [] },
    { id: "mangel", label: "Defect", sub: "danger, regs, customer", example: "Flue in the boiler room not secured, customer informed", icon: "alert", tone: "bad", photoHint: "Take two photos: overview and close-up", route: ["buero"], defaultStatus: "offen" },
    { id: "regie", label: "Extra work", sub: "charged on time and materials", example: "Replaced expansion vessel, an hour and a half, two of us", icon: "clock", photoHint: "Take before and after photos", route: [], fields: ["zeit", "personen"], required: ["zeit"] },
    { id: "folge", label: "Follow-up", sub: "quote, call back", example: "Come back next Tuesday morning to replace the burner", icon: "calendar", photoHint: "", route: ["buero"], defaultStatus: "offen" },
    { id: "druckprobe", label: "Pressure test", sub: "test pressure, duration, result", example: "Pressure test underfloor heating with water, 6 bar, 2 hours, no pressure drop, passed", icon: "dial", photoHint: "Photograph the gauge at the start and at the end of the test", route: [],
      fields: ["werkstoff", "medium", "pruefdruck", "pruefzeit", "druckabfall", "ergebnis"], required: ["pruefdruck", "pruefzeit", "ergebnis"] },
  ],

  quickTypes: ["befund", "mangel", "material", "regie"],

  recipients: [
    { id: "buero", label: "Office" },
    { id: "lager", label: "Stores / purchasing" },
    { id: "meister", label: "Supervisor" },
  ],

  crewRoles: [
    { id: "monteur", label: "Engineer", syn: ["engineer", "colleague", "plumber", "fitter"] },
    { id: "helfer", label: "Mate", syn: ["mate", "labourer", "helper"] },
    { id: "lehrling", label: "Apprentice", syn: ["apprentice", "trainee"] },
  ],

  places: [
    { id: "bad", label: "Bathroom", syn: ["bathroom", "en suite", "ensuite", "shower room", "shower"] },
    { id: "wc", label: "WC", syn: ["wc", "toilet", "loo", "cloakroom"] },
    { id: "kueche", label: "Kitchen", syn: ["kitchen", "kitchenette"] },
    { id: "heizraum", label: "Plant room", syn: ["plant room", "boiler room", "boiler house"] },
    { id: "keller", label: "Cellar", syn: ["cellar", "basement"] },
    { id: "dachboden", label: "Loft", syn: ["loft", "attic", "roof space"] },
    { id: "vorraum", label: "Hallway", syn: ["hallway", "hall", "landing", "entrance"] },
    { id: "abstellraum", label: "Cupboard", syn: ["airing cupboard", "cupboard", "store room", "storage room", "under the stairs"] },
    { id: "waschkueche", label: "Utility room", syn: ["utility room", "utility", "laundry room"] },
    { id: "wohnzimmer", label: "Living room", syn: ["living room", "lounge", "sitting room", "front room"] },
    { id: "schlafzimmer", label: "Bedroom", syn: ["bedroom", "master bedroom"] },
    { id: "kinderzimmer", label: "Kids' room", syn: ["kids room", "kids' room", "nursery", "children's room", "box room"] },
    { id: "stiegenhaus", label: "Stairwell", syn: ["stairwell", "staircase", "stairs"] },
    { id: "garage", label: "Garage", syn: ["garage", "car park"] },
    { id: "aussen", label: "Outside", syn: ["outside", "outdoors", "garden", "patio", "balcony", "external wall"] },
    { id: "behandlung", label: "Treatment room", syn: ["treatment room", "surgery", "consulting room"] },
  ],

  components: [
    { id: "therme", trade: "heizung", label: "Gas boiler", syn: ["boiler", "gas boiler", "combi", "combi boiler", "condensing boiler", "system boiler", "wall hung boiler"] },
    { id: "kessel", trade: "heizung", label: "Floor-standing boiler", syn: ["floor standing boiler", "floor-standing boiler", "oil boiler", "pellet boiler", "biomass boiler", "back boiler", "regular boiler", "heat only boiler"] },
    { id: "waermepumpe", trade: "heizung", label: "Heat pump", syn: ["heat pump", "air source heat pump", "ashp", "ground source heat pump", "outdoor unit", "monobloc"] },
    { id: "boiler", trade: "heizung", label: "Hot water cylinder", syn: ["cylinder", "hot water cylinder", "unvented cylinder", "vented cylinder", "water heater", "immersion", "storage tank", "calorifier"] },
    { id: "pumpe", trade: "heizung", label: "Circulating pump", syn: ["circulating pump", "circulator", "heating pump", "pump"] },
    { id: "mag", trade: "heizung", label: "Expansion vessel", syn: ["expansion vessel", "expansion tank", "vessel"] },
    { id: "sv", trade: "heizung", label: "Pressure relief valve", syn: ["pressure relief valve", "relief valve", "safety valve", "prv"] },
    { id: "dwv", trade: "heizung", label: "Diverter valve", syn: ["diverter valve", "diverter", "3 port valve", "three port valve", "3-way valve", "three way valve"] },
    { id: "regelung", trade: "heizung", label: "Controls", syn: ["controls", "room thermostat", "thermostat", "programmer", "timer", "controller", "smart thermostat"] },
    { id: "heizkoerper", trade: "heizung", label: "Radiator", syn: ["radiator", "rad", "towel rail", "trv"] },
    { id: "fbh", trade: "heizung", label: "Underfloor heating", syn: ["underfloor heating", "underfloor", "ufh", "manifold", "ufh manifold"] },
    { id: "klima", trade: "klima", label: "Air con unit", syn: ["air con", "aircon", "air conditioning", "air conditioner", "ac unit", "split unit", "indoor unit"] },
    { id: "spuelkasten", trade: "sanitaer", label: "WC cistern", syn: ["cistern", "toilet cistern", "concealed cistern", "flush", "running toilet", "toilet keeps running"] },
    { id: "armatur", trade: "sanitaer", label: "Tap / mixer", syn: ["tap", "mixer tap", "mixer", "basin mixer", "shower valve", "bar valve", "thermostatic mixer", "mixer shower"] },
    { id: "abfluss", trade: "sanitaer", label: "Drain", syn: ["drain", "waste pipe", "waste", "soil pipe", "blocked", "blockage"] },
    { id: "wasserleitung", trade: "sanitaer", label: "Water pipe", syn: ["water pipe", "cold water pipe", "hot water pipe", "mains water", "supply pipe", "secondary return", "burst pipe", "water damage"] },
    { id: "gasleitung", trade: "heizung", label: "Gas pipe", syn: ["gas pipe", "gas pipework", "gas supply", "gas line", "gas installation"] },
    { id: "heizleitung", trade: "heizung", label: "Heating pipework", syn: ["heating pipework", "heating pipe", "heating circuit", "flow and return", "riser"] },
    { id: "druckminderer", trade: "sanitaer", label: "Pressure reducing valve", syn: ["pressure reducing valve", "reducing valve", "inlet control group", "backwash filter", "water filter"] },
    { id: "abgas", trade: "heizung", label: "Flue", syn: ["flue", "flue pipe", "flue system", "flue terminal", "chimney", "plume kit"] },
  ],

  articles: [
    { id: "zuendel", label: "Ignition electrode", unit: "pcs", syn: ["ignition electrode", "spark electrode", "igniter", "electrode"] },
    { id: "ionel", label: "Flame sensing electrode", unit: "pcs", syn: ["flame sensing electrode", "flame sensor", "flame rod", "flame probe", "ionisation probe", "ionisation electrode"] },
    { id: "dicht", label: "Seal kit", unit: "pack", syn: ["seal kit", "seals", "seal", "washers", "o-rings", "o-ring", "gasket"] },
    { id: "pumpe", label: "Circulating pump", unit: "pcs", syn: ["circulating pump", "circulator", "new pump", "pump"] },
    { id: "mag", label: "Expansion vessel", unit: "pcs", syn: ["expansion vessel", "expansion tank"] },
    { id: "sv", label: "Pressure relief valve 3 bar", unit: "pcs", syn: ["pressure relief valve", "relief valve", "prv"] },
    { id: "anode", label: "Magnesium anode", unit: "pcs", syn: ["anode", "magnesium anode", "sacrificial anode", "anode rod"] },
    { id: "siphon", label: "Condensate trap", unit: "pcs", syn: ["condensate trap", "condensate siphon", "trap"] },
    { id: "gasarm", label: "Gas valve", unit: "pcs", syn: ["gas valve", "gas control valve", "multifunctional valve"] },
    { id: "geblaese", label: "Fan", unit: "pcs", syn: ["fan", "fan assembly", "blower"] },
    { id: "ntc", label: "NTC sensor", unit: "pcs", syn: ["ntc", "thermistor", "temperature sensor", "flow sensor", "cylinder sensor", "sensor"] },
    { id: "druckschalter", label: "Water pressure sensor", unit: "pcs", syn: ["water pressure sensor", "pressure sensor", "pressure switch", "water pressure switch", "pressure transducer"] },
    { id: "platine", label: "PCB", unit: "pcs", syn: ["pcb", "control board", "circuit board", "main board"] },
    { id: "filter", label: "Magnetic filter / strainer", unit: "pcs", syn: ["magnetic filter", "system filter", "filter", "strainer"] },
    { id: "inhibitor", label: "Inhibitor", unit: "l", syn: ["inhibitor", "corrosion inhibitor"] },
    { id: "r32", label: "Refrigerant R32", unit: "kg", syn: ["r32", "r 32", "refrigerant"] },
    { id: "eckventil", label: "Isolating valve", unit: "pcs", syn: ["isolating valve", "isolation valve", "service valve", "angle valve"] },
    { id: "flex", label: "Flexi hose", unit: "pcs", syn: ["flexi hose", "flexible hose", "flexi", "tap connector", "flexible tap connector"] },
    { id: "cu", label: "Copper pipe", unit: "m", syn: ["copper pipe", "copper tube", "copper"] },
    { id: "pressfit", label: "Press fitting", unit: "pcs", syn: ["press fitting", "fitting", "press elbow", "elbow", "coupling", "tee"] },
    { id: "fuellventil", label: "Cistern fill valve", unit: "pcs", syn: ["fill valve", "float valve", "ballcock", "ball valve", "inlet valve"] },
    { id: "ablaufventil", label: "Flush valve / siphon", unit: "pcs", syn: ["flush valve", "flush siphon", "siphon", "drop valve", "dual flush valve"] },
    { id: "kartusche", label: "Cartridge", unit: "pcs", syn: ["cartridge", "tap cartridge", "mixer cartridge", "ceramic disc"] },
  ],

  materialTriggers: ["order", "ordered", "need", "needs", "new", "replace", "replaced", "swap", "swapped", "changed", "fitted", "installed", "bring", "parts", "materials", "pcs"],

  units: ["pcs", "m", "l", "kg", "pack", "roll"],
  unitWords: { "pieces": "pcs", "piece": "pcs", "pcs": "pcs", "metres": "m", "metre": "m", "meters": "m", "meter": "m", "litres": "l", "litre": "l", "liters": "l", "liter": "l", "kilos": "kg", "kilo": "kg", "kg": "kg", "packs": "pack", "pack": "pack", "packets": "pack", "packet": "pack", "rolls": "roll", "roll": "roll" },
  quantityPresets: [1, 2, 5, 10],

  // Messwerte (intern gilt das Komma als Dezimalzeichen, die Muster sind daher wie im deutschen Pack)
  measures: [
    { key: "werkstoff", label: "Pipe material", types: ["druckprobe"], options: [
      { value: "Copper", syn: ["copper", "copper pipe", "cu"] },
      { value: "Steel", syn: ["steel", "steel pipe", "black iron", "mild steel"] },
      { value: "Stainless steel", syn: ["stainless steel", "stainless"] },
      { value: "Multilayer", syn: ["multilayer", "multi-layer", "mlcp", "composite"] },
      { value: "PE-X", syn: ["pe-x", "pex", "pe x"] },
      { value: "Polybutylene", syn: ["polybutylene", "plastic"] },
      { value: "PP", syn: ["pp", "pp-r", "polypropylene"] },
    ] },
    { key: "medium", label: "Test medium", types: ["druckprobe"], options: [
      { value: "Water", syn: ["water"] },
      { value: "Air", syn: ["air", "compressed air"] },
      { value: "Inert gas", syn: ["inert gas", "nitrogen", "forming gas"] },
    ] },
    { key: "druckabfall", label: "Pressure drop", unit: "bar", types: ["druckprobe"], pattern: "(?:pressure drop|drop|pressure loss|dropped)\\D{0,12}?(\\d+(?:[.,]\\d+)?)\\s*(?:m?bar|millibar)?",
      altUnits: [{ unit: "mbar", words: ["mbar", "millibar", "millibars"] }], zero: ["no pressure drop", "no drop", "no pressure loss", "no loss", "pressure held", "held pressure", "held its pressure", "held the pressure"] },
    { key: "pruefdruck", label: "Test pressure", unit: "bar", types: ["druckprobe"], pattern: "(\\d+(?:[.,]\\d+)?)\\s*(?:m?bar|millibars?)", altUnits: [{ unit: "mbar", words: ["mbar", "millibar", "millibars"] }] },
    { key: "pruefzeit", label: "Test duration", unit: "min", types: ["druckprobe"], kind: "duration" },
    { key: "ergebnis", label: "Result", types: ["druckprobe"], options: [
      { value: "Passed", syn: ["passed", "pass", "tight", "no leaks", "sound"] },
      { value: "Failed", syn: ["failed", "fail", "leaking", "not tight", "losing pressure", "leak", "let by"], status: "offen" },
    ] },
    { key: "vordruck", label: "Vessel pre-charge", unit: "bar", pattern: "(?:pre-?charge|vessel charge|vessel pressure)\\D{0,30}?(\\d+(?:[.,]\\d+)?)" },
    { key: "druck", label: "System pressure", unit: "bar", pattern: "(\\d+(?:[.,]\\d+)?)\\s*bar|(?:system |water )?pressure\\D{0,12}?(\\d+,\\d+)" },
    { key: "vorlauf", label: "Flow", unit: "°C", pattern: "\\bflow(?: temp(?:erature)?)?\\D{0,12}?(\\d+(?:[.,]\\d+)?)" },
    { key: "ruecklauf", label: "Return", unit: "°C", pattern: "\\breturn(?: temp(?:erature)?)?\\D{0,10}?(\\d+(?:[.,]\\d+)?)" },
    { key: "ww", label: "Hot water", unit: "°C", pattern: "hot water\\D{0,15}?(\\d+(?:[.,]\\d+)?)\\s*(?:degrees|deg|°)" },
    { key: "co2", label: "CO2", unit: "%", pattern: "\\b(?:co2|co 2|carbon dioxide)\\b\\D{0,12}?(\\d+(?:[.,]\\d+)?)" },
    { key: "co", label: "CO", unit: "ppm", pattern: "\\b(?:co|carbon monoxide)\\b(?! ?2)\\D{0,12}?(\\d+(?:[.,]\\d+)?)" },
    { key: "abgasverlust", label: "Flue gas loss", unit: "%", pattern: "(?:flue gas loss|flue loss)\\D{0,12}?(\\d+(?:[.,]\\d+)?)" },
  ],

  code: { label: "Fault code", patterns: ["\\b([fe])[\\s.\\-]?(\\d{2,3})\\b", "(?:fault(?: code)?|error(?: code)?|code)\\s+(\\d{1,3})\\b"] },

  status: {
    done: ["done", "fixed", "sorted", "replaced", "working again", "running again", "repaired", "all good", "completed", "back on"],
    open: ["order", "ordered", "come back", "return visit", "follow-up", "follow up", "still open", "quote", "not in stock", "needs ordering", "to be ordered", "outstanding"],
  },

  routeRules: [
    { to: "lager", words: ["order", "ordering", "get hold of", "not in stock", "stores", "merchant"] },
    { to: "buero", words: ["come back", "follow-up", "follow up", "appointment", "quote", "invoice", "call back", "customer will call"] },
    { to: "meister", words: ["supervisor", "boss", "query", "unclear", "dangerous", "immediately dangerous", "at risk", "capped off", "isolated", "turned off"] },
  ],

  followUp: {
    days: ["today", "day after tomorrow", "tomorrow", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "next week"],
    parts: ["morning", "afternoon", "evening", "lunchtime", "midday", "first thing"],
  },

  numberWords: { "a": 1, "an": 1, "one": 1, "a couple of": 2, "couple of": 2, "a pair of": 2, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10, "eleven": 11, "twelve": 12, "fifteen": 15, "twenty": 20 },

  checklists: [
    {
      id: "wartung-therme", label: "Gas boiler service", for: ["therme", "kessel"],
      items: [
        { id: "brenner", label: "Burner and heat exchanger cleaned" },
        { id: "elektr", label: "Ignition and flame sensing electrodes checked" },
        { id: "siphon", label: "Condensate trap cleaned and refilled" },
        { id: "gasdicht", label: "Gas tightness checked" },
        { id: "druck", label: "System pressure", unit: "bar", measure: "druck" },
        { id: "vordruck", label: "Expansion vessel pre-charge", unit: "bar", measure: "vordruck" },
        { id: "co", label: "CO reading", unit: "ppm", measure: "co", photo: true },
        { id: "abgasverlust", label: "Flue gas loss", unit: "%", measure: "abgasverlust" },
        { id: "abgasweg", label: "Flue and air supply clear" },
        { id: "funktion", label: "Heating and hot water working" },
      ],
    },
    {
      id: "wartung-wp", label: "Heat pump service", for: ["waermepumpe"],
      items: [
        { id: "verdampfer", label: "Evaporator / outdoor unit cleaned" },
        { id: "kondensat", label: "Condensate drain clear" },
        { id: "filter", label: "Strainer cleaned" },
        { id: "druck", label: "System pressure", unit: "bar", measure: "druck" },
        { id: "vorlauf", label: "Flow temperature", unit: "°C", measure: "vorlauf" },
        { id: "ruecklauf", label: "Return temperature", unit: "°C", measure: "ruecklauf" },
        { id: "kaeltekreis", label: "Refrigerant circuit visually checked, no leaks" },
        { id: "fehlerspeicher", label: "Fault history read out", photo: true },
        { id: "funktion", label: "Heating and hot water working" },
      ],
    },
    {
      id: "wartung-boiler", label: "Hot water cylinder service", for: ["boiler"],
      items: [
        { id: "anode", label: "Anode checked", photo: true },
        { id: "entkalkt", label: "Cylinder descaled / flushed" },
        { id: "sv", label: "Relief valves manually operated" },
        { id: "ww", label: "Hot water temperature", unit: "°C", measure: "ww" },
        { id: "dicht", label: "Connections leak-free" },
      ],
    },
    {
      id: "ibn-wp", label: "Heat pump commissioning", for: ["waermepumpe"], kinds: ["inbetriebnahme"],
      items: [
        { id: "aufstellung", label: "Outdoor unit sited, clearances as per manufacturer", photo: true },
        { id: "kondensat", label: "Condensate drain protected against frost", photo: true },
        { id: "gespuelt", label: "System flushed, filled and bled" },
        { id: "fuellwasser", label: "System water treated, values recorded", photo: true },
        { id: "druck", label: "System pressure", unit: "bar", measure: "druck" },
        { id: "filter", label: "Strainer / magnetic filter fitted", photo: true },
        { id: "elektro", label: "Electrical supply and protection as per manufacturer", photo: true },
        { id: "fuehler", label: "Outdoor and cylinder sensors connected, readings plausible" },
        { id: "kaeltekreis", label: "Refrigerant circuit tight, refrigerant as on data plate", photo: true },
        { id: "heizkurve", label: "Heating curve and hot water temperature set", photo: true },
        { id: "legionellen", label: "Legionella protection set" },
        { id: "vorlauf", label: "Flow temperature during test run", unit: "°C", measure: "vorlauf" },
        { id: "probelauf", label: "Test run heating and hot water, no fault codes" },
        { id: "einschulung", label: "Customer shown how to use it, documents handed over" },
      ],
    },
  ],

  reports: [
    { id: "haupt", sections: ["head", "times", "entries", "materials", "checklist", "photos", "signature"],
      heads: { entries: "Findings and work done" },
      confirm: "Work, times and materials confirmed as per this report." },
    { id: "regie", title: "Daywork sheet", when: { types: ["regie"] }, types: ["regie"],
      sections: ["head", "crew", "entries", "hours", "materials", "photos", "signature"],
      heads: { entries: "Extra work (in addition to the order, time and materials)", hours: "Total daywork hours", crew: "Staff on site" },
      confirm: "The extra work was carried out in addition to the order. Hours and materials confirmed." },
    { id: "maengel", title: "Defect report", when: { types: ["mangel"], checklistBad: true }, types: ["mangel"],
      sections: ["head", "defects", "photos", "signature"],
      heads: { defects: "Defects found" },
      confirm: "The defects were shown and explained to me." },
    { id: "druckprobe", title: "Pressure test record", when: { types: ["druckprobe"] }, types: ["druckprobe"],
      sections: ["head", "table", "notes", "photos", "signature"],
      columns: [{ key: "nr", label: "No.", w: 0.45 }, { key: "component", label: "Section tested", w: 1.7 }, { key: "werkstoff", label: "Pipe", w: 1.35 }, { key: "medium", label: "Medium", w: 1 },
        { key: "pruefdruck", w: 1 }, { key: "pruefzeit", label: "Duration", w: 0.9 }, { key: "druckabfall", label: "Drop", w: 0.9 }, { key: "ergebnis", w: 1 }],
      heads: { table: "Pressure tests", notes: "Notes" },
      confirm: "The pressure test was carried out as stated." },
  ],

  plate: {
    hint: "Photograph the data plate and read it out: make, model, year, serial number. Output, GC number and refrigerant if shown.",
    example: "Worcester Bosch Greenstar 30i, year 2019, serial number 4433 1200 5678, GC number 47 406 48, 30 kW",
    typeWords: ["model", "type", "model number"],
    makers: [
      { label: "Worcester Bosch", syn: ["worcester bosch", "worcester"] }, { label: "Vaillant", syn: ["vaillant", "valiant"] }, { label: "Baxi", syn: ["baxi"] },
      { label: "Ideal", syn: ["ideal", "ideal boilers"] }, { label: "Viessmann", syn: ["viessmann", "viesmann"] }, { label: "Glow-worm", syn: ["glow-worm", "glow worm", "glowworm"] },
      { label: "Potterton", syn: ["potterton"] }, { label: "Alpha", syn: ["alpha"] }, { label: "Intergas", syn: ["intergas"] }, { label: "Main", syn: ["main boiler", "main heating"] },
      { label: "Ariston", syn: ["ariston"] }, { label: "Navien", syn: ["navien"] }, { label: "Grant", syn: ["grant"] }, { label: "Firebird", syn: ["firebird"] },
      { label: "Mitsubishi Electric", syn: ["mitsubishi electric", "mitsubishi", "ecodan"] }, { label: "Daikin", syn: ["daikin"] }, { label: "Samsung", syn: ["samsung"] },
      { label: "Panasonic", syn: ["panasonic"] }, { label: "LG", syn: ["lg"] }, { label: "Nibe", syn: ["nibe"] }, { label: "Kingspan", syn: ["kingspan"] },
      { label: "Heatrae Sadia", syn: ["heatrae sadia", "heatrae", "megaflo"] }, { label: "Gledhill", syn: ["gledhill"] }, { label: "Joule", syn: ["joule"] }, { label: "Telford", syn: ["telford"] },
      { label: "OSO", syn: ["oso"] }, { label: "Grundfos", syn: ["grundfos"] }, { label: "Wilo", syn: ["wilo"] }, { label: "Salamander", syn: ["salamander"] },
      { label: "Stuart Turner", syn: ["stuart turner"] }, { label: "Bristan", syn: ["bristan"] }, { label: "Mira", syn: ["mira"] }, { label: "Triton", syn: ["triton"] },
      { label: "Grohe", syn: ["grohe"] }, { label: "Hansgrohe", syn: ["hansgrohe"] }, { label: "Geberit", syn: ["geberit"] }, { label: "Thomas Dudley", syn: ["thomas dudley"] }, { label: "Siamp", syn: ["siamp"] },
    ],
    fields: [
      { key: "maker", label: "Make" },
      { key: "type", label: "Model" },
      { key: "year", label: "Year", pattern: "(?:^|[^a-z])(?:year(?: of manufacture)?|manufactured|built|yom)\\s*:?\\s*((?:19|20)\\d{2})" },
      { key: "serial", label: "Serial number", compact: true, pattern: "(?:^|[^a-z])(?:serial(?: number| no\\.?)?|s/n|sn)\\s*:?\\s*([a-z]{0,4}\\d[\\da-z./-]*(?:\\s+\\d[\\da-z./-]*)*)" },
      { key: "gc", label: "GC number", pattern: "(?:^|[^a-z])gc(?: number| no\\.?)?\\s*:?\\s*(\\d{2}[- ]?\\d{3}[- ]?\\d{2,3})" },
      { key: "power", label: "Output", unit: "kW", pattern: "(?:(?:rated |heat )?output\\s*:?\\s*)?(\\d+(?:[.,]\\d+)?)\\s*(?:kw|kilowatts?)(?![a-z])" },
      { key: "refrigerant", label: "Refrigerant", upper: true, compact: true, pattern: "(?:refrigerant\\s*:?\\s*)?(?:^|[^a-z0-9])(r\\s?-?\\s?(?:32|290|410\\s?a|407\\s?c|134\\s?a|454\\s?b|513\\s?a|1234\\s?yf|744))(?![a-z0-9])" },
      { key: "charge", label: "Refrigerant charge", unit: "kg", pattern: "(?:charge\\s*:?\\s*)?(\\d+(?:[.,]\\d+)?)\\s*(?:kg|kilos?|kilograms?)(?![a-z])" },
    ],
  },

  customerMail: {
    subject: "Your {report}, {date}",
    body: "Hello,\n\nPlease find attached the paperwork from our visit on {date}: {docs}.{open}\n\nIf you have any questions, just get in touch.\n\nKind regards\n{tech}\n{company}",
    open: "\n\nStill outstanding: {list}.",
  },
};
