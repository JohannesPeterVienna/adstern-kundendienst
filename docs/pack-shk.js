/*
 * SHK-Pack (Kundendienst) – reine Konfiguration, kein Programmcode.
 * Der Kern (core.js / app.js) kennt keinen einzigen SHK-Begriff.
 * Ein neues Gewerk = eine neue Datei in genau diesem Format.
 */
window.PACK = {
  id: "shk-kundendienst",
  version: "0.1.0",
  name: "SHK · Kundendienst",
  locale: "de-AT",

  // Marke dieser Ausgabe (Wortmarke in zwei Farben: Vorlauf-Rot und Rücklauf-Blau)
  brand: { parts: ["Vor", "lauf"], sub: "Kundendienst" },

  // Gewerk-Marker: Strich links an der Einsatzkarte + Symbol. marker = Farbname aus styles.css
  trades: [
    { id: "heizung", label: "Heizung · Warmwasser", marker: "accent", icon: "flame" },
    { id: "sanitaer", label: "Sanitär · Kaltwasser", marker: "cold", icon: "drop" },
    { id: "klima", label: "Klima · Kälte", marker: "clima", icon: "snow" },
  ],

  labels: {
    job: "Einsatz",
    jobs: "Einsätze",
    customer: "Kunde",
    asset: "Anlage",
    assetPhotoHint: "Typenschild fotografieren",
    company: "Ihr Installateurbetrieb",
    assetPhoto: "Typenschild",
    history: "Frühere Einsätze an dieser Anlage",
  },

  // Beispielsätze für Platzhalter und Hinweise
  examples: {
    capture: "z. B. „Therme Störung F28, Zündelektrode verschlissen, zwei Stück bestellen, Anlagendruck 1,2 bar, morgen Vormittag wiederkommen“",
    checklist: "Messwerte einsprechen, z. B. „Anlagendruck 1,6 bar, CO 12 ppm“",
  },

  jobKinds: [
    // tone "bad" = Magenta mit Warndreieck (nur für Störungen)
    { id: "stoerung", label: "Störung", report: "Störungsbericht", tone: "bad", firstEntry: "befund" },
    { id: "wartung", label: "Wartung", report: "Wartungsprotokoll", firstEntry: "messung" },
    { id: "reparatur", label: "Reparatur", report: "Servicebericht", firstEntry: "befund" },
  ],

  entryTypes: [
    { id: "befund", label: "Befund", sub: "Störung, Fehlercode", icon: "alert", photoHint: "Display mit Fehlercode und Typenschild fotografieren", route: [] },
    { id: "arbeit", label: "Arbeit", sub: "erledigt, getauscht", icon: "wrench", photoHint: "Vorher und nachher fotografieren", route: [] },
    { id: "material", label: "Material", sub: "bestellen, verbaut", icon: "box", photoHint: "Altteil oder Typenschild fotografieren", route: ["lager"], materialMode: true, defaultStatus: "offen" },
    { id: "messung", label: "Messwerte", sub: "Druck, Abgas, °C", icon: "gauge", photoHint: "Messgerät oder Ausdruck fotografieren", route: [] },
    { id: "folge", label: "Folgetermin", sub: "Angebot, Rückruf", icon: "calendar", photoHint: "", route: ["buero"], defaultStatus: "offen" },
  ],

  recipients: [
    { id: "buero", label: "Büro" },
    { id: "lager", label: "Lager / Einkauf" },
    { id: "meister", label: "Meister" },
  ],

  // Bauteile (für die Zuordnung „worum geht's“)
  components: [
    { id: "therme", trade: "heizung", label: "Gastherme", syn: ["therme", "gastherme", "kombitherme", "brennwerttherme", "heizgerät", "heizgerat", "gasgerät"] },
    { id: "kessel", trade: "heizung", label: "Kessel", syn: ["kessel", "gaskessel", "ölkessel", "pelletskessel", "heizkessel"] },
    { id: "waermepumpe", trade: "heizung", label: "Wärmepumpe", syn: ["wärmepumpe", "warmepumpe", "luftwärmepumpe", "wp", "außeneinheit", "aussengerät", "außengerät"] },
    { id: "boiler", trade: "heizung", label: "Boiler", syn: ["boiler", "speicher", "warmwasserspeicher", "warmwasserbereiter", "durchlauferhitzer"] },
    { id: "pumpe", trade: "heizung", label: "Umwälzpumpe", syn: ["umwälzpumpe", "heizungspumpe", "pumpe"] },
    { id: "mag", trade: "heizung", label: "Ausdehnungsgefäß", syn: ["ausdehnungsgefäß", "ausdehnungsgefäss", "ausdehnungsgefass", "expansionsgefäß", "expansionsgefäss", "mag"] },
    { id: "sv", trade: "heizung", label: "Sicherheitsventil", syn: ["sicherheitsventil", "überdruckventil"] },
    { id: "dwv", trade: "heizung", label: "Umschaltventil", syn: ["dreiwegeventil", "3-wege-ventil", "umschaltventil", "vorrangventil"] },
    { id: "regelung", trade: "heizung", label: "Regelung", syn: ["regelung", "raumthermostat", "thermostat", "raumregler", "steuerung"] },
    { id: "heizkoerper", trade: "heizung", label: "Heizkörper", syn: ["heizkörper", "heizkorper", "radiator"] },
    { id: "fbh", trade: "heizung", label: "Fußbodenheizung", syn: ["fußbodenheizung", "fussbodenheizung", "verteiler", "heizkreisverteiler"] },
    { id: "klima", trade: "klima", label: "Klimagerät", syn: ["klimagerät", "klimagerat", "klimaanlage", "split", "klima", "innengerät", "innengerat"] },
    { id: "spuelkasten", trade: "sanitaer", label: "WC-Spülkasten", syn: ["spülkasten", "spulkasten", "unterputzspülkasten", "wc-spülung", "klo", "rinnt nach"] },
    { id: "armatur", trade: "sanitaer", label: "Armatur", syn: ["armatur", "mischbatterie", "einhandmischer", "wasserhahn", "brausegarnitur", "thermostatbatterie"] },
    { id: "abfluss", trade: "sanitaer", label: "Abfluss", syn: ["abfluss", "verstopft", "verstopfung", "abwasser"] },
    { id: "wasserleitung", trade: "sanitaer", label: "Wasserleitung", syn: ["wasserleitung", "kaltwasserleitung", "rohrbruch", "wasserschaden"] },
    { id: "druckminderer", trade: "sanitaer", label: "Druckminderer / Hauswasserstation", syn: ["druckminderer", "hauswasserstation", "rückspülfilter", "ruckspulfilter"] },
    { id: "abgas", trade: "heizung", label: "Abgasanlage", syn: ["abgasleitung", "abgasrohr", "kamin", "rauchfang", "luft-abgas"] },
  ],

  // Material / Artikel (für die Materialliste und die Lagerbestellung)
  articles: [
    { id: "zuendel", label: "Zündelektrode", unit: "Stk.", syn: ["zündelektrode", "zündelektroden", "zund elektrode", "zünd elektrode", "zündelektrode"] },
    { id: "ionel", label: "Überwachungselektrode", unit: "Stk.", syn: ["überwachungselektrode", "ionisationselektrode", "ionisationsfühler", "flammenfühler"] },
    { id: "dicht", label: "Dichtungssatz", unit: "Pkg.", syn: ["dichtungssatz", "dichtungen", "dichtung", "o-ringe", "o-ring"] },
    { id: "pumpe", label: "Umwälzpumpe", unit: "Stk.", syn: ["umwälzpumpe", "heizungspumpe", "neue pumpe"] },
    { id: "mag", label: "Ausdehnungsgefäß", unit: "Stk.", syn: ["ausdehnungsgefäß", "ausdehnungsgefäss", "expansionsgefäß"] },
    { id: "sv", label: "Sicherheitsventil 3 bar", unit: "Stk.", syn: ["sicherheitsventil", "überdruckventil"] },
    { id: "anode", label: "Magnesium-Schutzanode", unit: "Stk.", syn: ["anode", "schutzanode", "opferanode", "magnesiumanode"] },
    { id: "siphon", label: "Kondensatsiphon", unit: "Stk.", syn: ["siphon", "kondensatsiphon", "syphon"] },
    { id: "gasarm", label: "Gasarmatur", unit: "Stk.", syn: ["gasarmatur", "gasventil", "gaskombiventil", "gasregelblock"] },
    { id: "geblaese", label: "Gebläse", unit: "Stk.", syn: ["gebläse", "geblase", "lüfter", "ventilator"] },
    { id: "ntc", label: "NTC-Fühler", unit: "Stk.", syn: ["ntc", "fühler", "temperaturfühler", "vorlauffühler", "speicherfühler"] },
    { id: "druckschalter", label: "Wasserdrucksensor", unit: "Stk.", syn: ["drucksensor", "druckschalter", "wasserdruckschalter", "wasserdrucksensor"] },
    { id: "platine", label: "Steuerplatine", unit: "Stk.", syn: ["platine", "steuerplatine", "leiterplatte", "elektronik"] },
    { id: "filter", label: "Schmutzfänger / Filter", unit: "Stk.", syn: ["schmutzfänger", "magnetitfilter", "filter", "sieb"] },
    { id: "inhibitor", label: "Inhibitor", unit: "l", syn: ["inhibitor", "heizungsschutz"] },
    { id: "r32", label: "Kältemittel R32", unit: "kg", syn: ["r32", "r 32", "kältemittel"] },
    { id: "eckventil", label: "Eckventil", unit: "Stk.", syn: ["eckventil", "eckventile", "eck ventil"] },
    { id: "flex", label: "Flexschlauch", unit: "Stk.", syn: ["flexschlauch", "panzerschlauch", "anschlussschlauch"] },
    { id: "cu", label: "Kupferrohr", unit: "m", syn: ["kupferrohr", "kupfer rohr", "cu-rohr", "cu rohr"] },
    { id: "pressfit", label: "Pressfitting", unit: "Stk.", syn: ["pressfitting", "fitting", "fittinge", "pressbogen"] },
    { id: "fuellventil", label: "Füllventil Spülkasten", unit: "Stk.", syn: ["füllventil", "fullventil", "schwimmerventil"] },
    { id: "ablaufventil", label: "Ablaufventil / Heberglocke", unit: "Stk.", syn: ["ablaufventil", "heberglocke"] },
    { id: "kartusche", label: "Kartusche", unit: "Stk.", syn: ["kartusche", "mischkartusche"] },
  ],

  // Wörter, die einen Satz zur Materialangabe machen
  materialTriggers: ["bestellen", "bestellt", "neue", "neuen", "neues", "tauschen", "getauscht", "gewechselt", "ersetzt", "eingebaut", "verbaut", "mitbringen", "material", "brauche", "brauchen", "stück"],

  units: ["Stk.", "m", "l", "kg", "Pkg.", "Rolle"],
  unitWords: { "stück": "Stk.", "stk": "Stk.", "stuck": "Stk.", "meter": "m", "liter": "l", "kilo": "kg", "kilogramm": "kg", "packung": "Pkg.", "packungen": "Pkg.", "rolle": "Rolle", "rollen": "Rolle" },
  quantityPresets: [1, 2, 5, 10],

  // Messwerte – Reihenfolge zählt: spezifische Muster zuerst (Vordruck vor Anlagendruck)
  measures: [
    { key: "vordruck", label: "Vordruck Ausdehnungsgefäß", unit: "bar", pattern: "vordruck\\D{0,30}?(\\d+(?:[.,]\\d+)?)" },
    { key: "druck", label: "Anlagendruck", unit: "bar", pattern: "(\\d+(?:[.,]\\d+)?)\\s*bar|(?:anlagen|wasser)?druck\\D{0,12}?(\\d+,\\d+)" },
    { key: "vorlauf", label: "Vorlauf", unit: "°C", pattern: "vorlauf\\D{0,15}?(\\d+(?:[.,]\\d+)?)" },
    { key: "ruecklauf", label: "Rücklauf", unit: "°C", pattern: "rücklauf\\D{0,15}?(\\d+(?:[.,]\\d+)?)" },
    { key: "ww", label: "Warmwasser", unit: "°C", pattern: "warmwasser\\D{0,15}?(\\d+(?:[.,]\\d+)?)\\s*grad" },
    { key: "co", label: "CO", unit: "ppm", pattern: "\\b(?:co|kohlenmonoxid)\\b\\D{0,12}?(\\d+(?:[.,]\\d+)?)" },
    { key: "abgasverlust", label: "Abgasverlust", unit: "%", pattern: "abgasverlust\\D{0,12}?(\\d+(?:[.,]\\d+)?)" },
  ],

  // Störcode am Display (F28, E 133, Fehler 28 …)
  code: { label: "Störcode", patterns: ["\\b([fe])\\s?(\\d{2,3})\\b", "(?:fehler(?:code)?|störcode|code)\\s+(\\d{1,3})\\b"] },

  status: {
    done: ["erledigt", "behoben", "getauscht", "gewechselt", "ersetzt", "läuft wieder", "funktioniert wieder", "repariert", "in ordnung", "passt wieder"],
    open: ["bestellen", "bestellt", "wiederkommen", "folgetermin", "nochmal kommen", "noch offen", "angebot", "nicht lagernd", "muss bestellt"],
  },

  routeRules: [
    { to: "lager", words: ["bestellen", "bestellung", "besorgen", "nicht lagernd", "lager"] },
    { to: "buero", words: ["wiederkommen", "folgetermin", "termin", "angebot", "rechnung", "rückruf", "kunde ruft"] },
    { to: "meister", words: ["meister", "chef", "rückfrage", "unklar", "gefährlich", "abgeschaltet", "stillgelegt"] },
  ],

  followUp: {
    days: ["heute", "morgen", "übermorgen", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "nächste woche"],
    parts: ["vormittag", "nachmittag", "früh", "abend", "mittag"],
  },

  numberWords: { "ein": 1, "eine": 1, "einen": 1, "eins": 1, "zwei": 2, "zwo": 2, "drei": 3, "vier": 4, "fünf": 5, "sechs": 6, "sieben": 7, "acht": 8, "neun": 9, "zehn": 10, "elf": 11, "zwölf": 12, "fünfzehn": 15, "zwanzig": 20 },

  checklists: [
    {
      id: "wartung-therme", label: "Wartung Gastherme", for: ["therme", "kessel"],
      items: [
        { id: "brenner", label: "Brenner und Wärmetauscher gereinigt" },
        { id: "elektr", label: "Zünd- und Überwachungselektrode geprüft" },
        { id: "siphon", label: "Kondensatsiphon gereinigt und befüllt" },
        { id: "gasdicht", label: "Gasseitige Dichtheit geprüft" },
        { id: "druck", label: "Anlagendruck", unit: "bar", measure: "druck" },
        { id: "vordruck", label: "Vordruck Ausdehnungsgefäß", unit: "bar", measure: "vordruck" },
        { id: "co", label: "CO-Messung", unit: "ppm", measure: "co" },
        { id: "abgasverlust", label: "Abgasverlust", unit: "%", measure: "abgasverlust" },
        { id: "abgasweg", label: "Abgasführung und Zuluft frei" },
        { id: "funktion", label: "Funktionsprüfung Heizung und Warmwasser" },
      ],
    },
    {
      id: "wartung-wp", label: "Wartung Wärmepumpe", for: ["waermepumpe"],
      items: [
        { id: "verdampfer", label: "Verdampfer / Außeneinheit gereinigt" },
        { id: "kondensat", label: "Kondensatablauf frei" },
        { id: "filter", label: "Schmutzfänger gereinigt" },
        { id: "druck", label: "Anlagendruck", unit: "bar", measure: "druck" },
        { id: "vorlauf", label: "Vorlauftemperatur", unit: "°C", measure: "vorlauf" },
        { id: "ruecklauf", label: "Rücklauftemperatur", unit: "°C", measure: "ruecklauf" },
        { id: "kaeltekreis", label: "Kältekreis Sichtprüfung dicht" },
        { id: "fehlerspeicher", label: "Fehlerspeicher ausgelesen" },
        { id: "funktion", label: "Funktionsprüfung Heizung und Warmwasser" },
      ],
    },
    {
      id: "wartung-boiler", label: "Wartung Boiler", for: ["boiler"],
      items: [
        { id: "anode", label: "Schutzanode geprüft" },
        { id: "entkalkt", label: "Speicher entkalkt / gespült" },
        { id: "sv", label: "Sicherheitsventil angelüftet" },
        { id: "ww", label: "Warmwassertemperatur", unit: "°C", measure: "ww" },
        { id: "dicht", label: "Anschlüsse dicht" },
      ],
    },
  ],
};
