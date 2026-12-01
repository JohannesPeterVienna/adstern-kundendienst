/*
 * Fensterbau-Pack (Gegenprobe) – reine Konfiguration im selben Format wie docs/pack-shk.js.
 * Wird nicht ausgeliefert. Es beweist nur, dass der Kern ohne Änderung ein zweites Gewerk trägt:
 * tests/zweites-gewerk.test.js lädt es neben dem Kern, und der Kern darf keinen dieser Begriffe kennen.
 */
window.PACK = {
  id: "fensterbau-kundendienst",
  version: "0.1.0",
  name: "Fensterbau · Kundendienst",
  lang: "de",
  locale: "de-AT",

  brand: { parts: ["Fenster", "dienst"], sub: "Gegenprobe" },

  trades: [
    { id: "fenster", label: "Fenster · Türen", marker: "water", icon: "door" },
    { id: "sonnenschutz", label: "Sonnenschutz", marker: "accent", icon: "door" },
  ],

  labels: {
    job: "Einsatz",
    jobs: "Einsätze",
    customer: "Kunde",
    toCustomer: "an den Kunden",
    asset: "Element",
    assetPhotoHint: "Etikett im Flügelfalz fotografieren",
    company: "Ihr Fensterbaubetrieb",
    assetPhoto: "Etikett",
    history: "Frühere Einsätze an diesem Element",
    place: "Raum",
    places: "Räume",
  },

  examples: {
    capture: "z. B. „Flügel im Schlafzimmer schleift unten, Beschlag nachgestellt, 3 Meter Dichtung bestellen“",
    checklist: "Werte einsprechen, z. B. „Raumfeuchte 65 Prozent“",
  },

  jobKinds: [
    { id: "reklamation", label: "Reklamation", report: "Reklamationsbericht", tone: "bad", firstEntry: "befund" },
    { id: "wartung", label: "Fensterwartung", report: "Wartungsprotokoll Fenster", firstEntry: "arbeit", sections: ["head", "times", "checklist", "entries", "materials", "photos", "signature"] },
    { id: "service", label: "Service", report: "Servicebericht", firstEntry: "befund" },
  ],

  entryTypes: [
    { id: "befund", label: "Befund", sub: "was nicht passt", example: "Flügel schleift unten, Kunde sagt seit dem Winter", icon: "search", photoHint: "Ganzes Element und die Stelle fotografieren", route: [] },
    { id: "arbeit", label: "Arbeit", sub: "eingestellt, getauscht", example: "Beschlag nachgestellt, Flügel schließt wieder leicht", icon: "wrench", photoHint: "Vorher und nachher fotografieren", route: [] },
    { id: "material", label: "Material", sub: "bestellen, verbaut", example: "Zwei Fensteroliven weiß und 6 Meter Dichtung bestellen", icon: "box", photoHint: "Altteil oder Etikett fotografieren", route: ["lager"], materialMode: true, defaultStatus: "offen", required: ["material"] },
    { id: "messung", label: "Aufmaß", sub: "Breite, Höhe, Feuchte", example: "Küchenfenster 120 breit, 140 hoch", icon: "gauge", photoHint: "Maßband am Element fotografieren", route: [] },
    { id: "mangel", label: "Mangel", sub: "undicht, Gefahr, Norm", example: "Anschlussfuge außen offen, Wasser dringt ein, Kunde informiert", icon: "alert", tone: "bad", photoHint: "Zweimal fotografieren: Übersicht und Nahaufnahme", route: ["buero"], defaultStatus: "offen" },
    { id: "regie", label: "Regie", sub: "Zusatzarbeit nach Aufwand", example: "Rollbalkengurt getauscht, dreiviertel Stunde mit dem Lehrling", icon: "clock", photoHint: "Vorher und nachher fotografieren", route: [], fields: ["zeit", "personen"], required: ["zeit"] },
    { id: "folge", label: "Folgetermin", sub: "Angebot, Rückruf", example: "Nächste Woche Montag Glas tauschen, Scheibe ist bestellt", icon: "calendar", photoHint: "", route: ["buero"], defaultStatus: "offen" },
  ],
  quickTypes: ["befund", "mangel", "material", "regie"],

  recipients: [
    { id: "buero", label: "Büro" },
    { id: "lager", label: "Lager / Einkauf" },
    { id: "meister", label: "Meister" },
  ],

  crewRoles: [
    { id: "monteur", label: "Monteur", syn: ["monteur", "kollegen", "kollege"] },
    { id: "helfer", label: "Helfer", syn: ["helfer"] },
    { id: "lehrling", label: "Lehrling", syn: ["lehrling", "lehrbub", "stift"] },
  ],

  places: [
    { id: "wohnzimmer", label: "Wohnzimmer", syn: ["wohnzimmer"] },
    { id: "schlafzimmer", label: "Schlafzimmer", syn: ["schlafzimmer"] },
    { id: "kinderzimmer", label: "Kinderzimmer", syn: ["kinderzimmer"] },
    { id: "kueche", label: "Küche", syn: ["küche", "kuche"] },
    { id: "bad", label: "Bad", syn: ["bad", "badezimmer"] },
    { id: "stiegenhaus", label: "Stiegenhaus", syn: ["stiegenhaus", "treppenhaus"] },
    { id: "dachboden", label: "Dachboden", syn: ["dachboden", "dachgeschoß", "dachgeschoss"] },
    { id: "wintergarten", label: "Wintergarten", syn: ["wintergarten"] },
  ],

  components: [
    { id: "fenster", trade: "fenster", label: "Fenster", syn: ["fenster", "kunststofffenster", "holzfenster", "holz-alu-fenster", "kastenfenster", "dachfenster"] },
    { id: "fluegel", trade: "fenster", label: "Fensterflügel", syn: ["flügel", "fensterflügel", "drehkippflügel"] },
    { id: "beschlag", trade: "fenster", label: "Beschlag", syn: ["beschlag", "beschläge", "drehkippbeschlag", "scherenlager", "ecklager"] },
    { id: "verglasung", trade: "fenster", label: "Verglasung", syn: ["glas", "scheibe", "isolierglas", "verglasung", "glasscheibe"] },
    { id: "fuge", trade: "fenster", label: "Anschlussfuge", syn: ["anschlussfuge", "fuge", "fugen", "anschluss"] },
    { id: "balkontuer", trade: "fenster", label: "Balkontür", syn: ["balkontür", "balkontüre", "terrassentür", "terrassentüre"] },
    { id: "haustuer", trade: "fenster", label: "Haustür", syn: ["haustür", "haustüre", "eingangstür", "eingangstüre"] },
    { id: "rollbalken", trade: "sonnenschutz", label: "Rollbalken", syn: ["rollbalken", "rollladen", "rolladen", "rollo", "rollbalkengurt", "rollladengurt"] },
    { id: "raffstore", trade: "sonnenschutz", label: "Raffstore", syn: ["raffstore", "außenjalousie", "jalousie"] },
    { id: "gelsengitter", trade: "fenster", label: "Insektenschutz", syn: ["gelsengitter", "fliegengitter", "insektenschutz", "insektenschutzgitter"] },
  ],

  articles: [
    { id: "olive", label: "Fensterolive", unit: "Stk.", syn: ["fensterolive", "fensteroliven", "olive", "oliven", "fenstergriff", "fenstergriffe", "griff"] },
    { id: "dichtung", label: "Flügeldichtung", unit: "m", syn: ["flügeldichtung", "dichtung", "dichtungen", "dichtungsprofil", "anschlagdichtung"] },
    { id: "gurt", label: "Rollbalkengurt", unit: "Stk.", syn: ["rollbalkengurt", "rollladengurt", "gurt", "gurtband"] },
    { id: "wickler", label: "Gurtwickler", unit: "Stk.", syn: ["gurtwickler", "wickler"] },
    { id: "schliessteil", label: "Schließteil", unit: "Stk.", syn: ["schließteil", "schließteile", "schließblech", "schließbleche"] },
    { id: "silikon", label: "Silikon", unit: "Stk.", syn: ["silikon", "silikonkartusche", "kartusche", "kartuschen"] },
    { id: "schaum", label: "Montageschaum", unit: "Stk.", syn: ["montageschaum", "bauschaum", "pu-schaum"] },
    { id: "lamelle", label: "Lamelle", unit: "Stk.", syn: ["lamelle", "lamellen"] },
  ],

  materialTriggers: ["bestellen", "bestellt", "neue", "neuen", "neues", "tauschen", "getauscht", "gewechselt", "ersetzt", "eingebaut", "verbaut", "mitbringen", "material", "brauche", "brauchen", "stück"],
  units: ["Stk.", "m", "Pkg."],
  unitWords: { "stück": "Stk.", "stk": "Stk.", "stuck": "Stk.", "meter": "m", "laufmeter": "m", "packung": "Pkg.", "packungen": "Pkg." },
  quantityPresets: [1, 2, 5, 10],

  measures: [
    { key: "breite", label: "Breite", unit: "cm", pattern: "(\\d+(?:[.,]\\d+)?)\\s*(?:cm|zentimeter)?\\s*breit|breite\\D{0,12}?(\\d+(?:[.,]\\d+)?)" },
    { key: "hoehe", label: "Höhe", unit: "cm", pattern: "(\\d+(?:[.,]\\d+)?)\\s*(?:cm|zentimeter)?\\s*hoch|höhe\\D{0,12}?(\\d+(?:[.,]\\d+)?)" },
    { key: "feuchte", label: "Raumfeuchte", unit: "%", pattern: "(?:raum|luft)?feuchte?\\D{0,12}?(\\d+(?:[.,]\\d+)?)" },
    { key: "raumtemp", label: "Raumtemperatur", unit: "°C", pattern: "raumtemperatur\\D{0,12}?(\\d+(?:[.,]\\d+)?)" },
  ],

  code: { label: "Fehlercode", patterns: [] },

  status: {
    done: ["erledigt", "eingestellt", "nachgestellt", "getauscht", "gewechselt", "ersetzt", "repariert", "geht wieder", "schließt wieder", "passt wieder", "in ordnung"],
    open: ["bestellen", "bestellt", "wiederkommen", "folgetermin", "noch offen", "angebot", "nicht lagernd", "muss bestellt"],
  },

  routeRules: [
    { to: "lager", words: ["bestellen", "bestellung", "besorgen", "nicht lagernd", "lager"] },
    { to: "buero", words: ["wiederkommen", "folgetermin", "termin", "angebot", "rechnung", "rückruf", "kunde ruft"] },
    { to: "meister", words: ["meister", "chef", "rückfrage", "unklar", "gefährlich"] },
  ],

  followUp: {
    days: ["heute", "morgen", "übermorgen", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "nächste woche"],
    parts: ["vormittag", "nachmittag", "früh", "abend", "mittag"],
  },

  idWords: ["fenster", "element", "position", "pos", "etage", "stock", "wohnung", "top", "raum", "zimmer", "haus", "stiege"],
  numberWords: { "ein": 1, "eine": 1, "einen": 1, "eins": 1, "zwei": 2, "zwo": 2, "drei": 3, "vier": 4, "fünf": 5, "sechs": 6, "sieben": 7, "acht": 8, "neun": 9, "zehn": 10, "elf": 11, "zwölf": 12, "fünfzehn": 15, "zwanzig": 20 },

  checklists: [
    {
      id: "wartung-fenster", label: "Fensterwartung", for: ["fenster", "fluegel", "beschlag", "balkontuer"],
      items: [
        { id: "beschlag", label: "Beschläge geschmiert und eingestellt" },
        { id: "dichtung", label: "Dichtungen gereinigt und gepflegt" },
        { id: "entwaesserung", label: "Entwässerungsschlitze frei" },
        { id: "schliess", label: "Schließteile geprüft", photo: true },
        { id: "fuge", label: "Anschlussfugen dicht" },
        { id: "feuchte", label: "Raumfeuchte", unit: "%", measure: "feuchte" },
        { id: "funktion", label: "Funktionsprüfung Drehen und Kippen" },
      ],
    },
  ],

  reports: [
    { id: "haupt", sections: ["head", "times", "entries", "materials", "checklist", "photos", "signature"],
      heads: { entries: "Feststellungen und Arbeiten" },
      confirm: "Arbeiten, Zeiten und Material laut Bericht bestätigt." },
    { id: "regie", title: "Regiebericht", when: { types: ["regie"] }, types: ["regie"],
      sections: ["head", "crew", "entries", "hours", "materials", "photos", "signature"],
      heads: { entries: "Regiearbeiten (zusätzlich zum Auftrag, nach Aufwand)", hours: "Regiestunden gesamt", crew: "Personal vor Ort" },
      confirm: "Die Regiearbeiten wurden zusätzlich zum Auftrag ausgeführt. Stunden und Material bestätigt." },
    { id: "maengel", title: "Mängelprotokoll Fenster", when: { types: ["mangel"], checklistBad: true }, types: ["mangel"],
      sections: ["head", "defects", "photos", "signature"],
      heads: { defects: "Festgestellte Mängel am Element" },
      confirm: "Die Mängel wurden mir gezeigt und erklärt." },
  ],

  // Etikett im Flügelfalz vorlesen (gleiches Format wie das Typenschild im SHK-Pack)
  plate: {
    hint: "Etikett im Flügelfalz fotografieren und vorlesen: Hersteller, Profil, Baujahr, Auftragsnummer.",
    example: "Internorm KF 410, Baujahr 2016, Auftragsnummer 4711 0815, Uw 0,8",
    typeWords: ["profil", "serie", "modell"],
    makers: [
      { label: "Internorm", syn: ["internorm"] }, { label: "Josko", syn: ["josko"] }, { label: "Actual", syn: ["actual"] }, { label: "Gaulhofer", syn: ["gaulhofer"] },
      { label: "Katzbeck", syn: ["katzbeck"] }, { label: "Schüco", syn: ["schüco", "schueco"] }, { label: "Velux", syn: ["velux"] }, { label: "Roto", syn: ["roto"] },
    ],
    fields: [
      { key: "maker", label: "Hersteller" },
      { key: "type", label: "Profil" },
      { key: "year", label: "Baujahr", pattern: "(?:^|[^a-zäöüß])(?:baujahr|bj\\.?)\\s*:?\\s*((?:19|20)\\d{2})" },
      { key: "serial", label: "Auftragsnummer", compact: true, pattern: "(?:^|[^a-zäöüß])(?:auftragsnummer|auftrags-?nr\\.?|kommissionsnummer)\\s*:?\\s*([a-z]{0,4}\\d[\\da-z./-]*(?:\\s+\\d[\\da-z./-]*)*)" },
      { key: "uw", label: "Uw-Wert", unit: "W/m²K", pattern: "(?:^|[^a-zäöüß])uw(?:-?wert)?\\s*:?\\s*(\\d+(?:[.,]\\d+)?)" },
    ],
  },

  customerMail: {
    subject: "{report} vom {date}",
    body: "Guten Tag,\n\nanbei die Unterlagen zu unserem Einsatz am {date}: {docs}.{open}\n\nMit freundlichen Grüßen\n{tech}\n{company}",
    open: "\n\nNoch offen: {list}.",
  },
};
