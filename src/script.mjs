// Drehbuch "Der NVIDIA-Crash" – Sprechtext (say) + visuelle Beats (v).
// Jede Visual kann mit `at` (Wortindex im Sprechtext dieses Beats) später einsetzen.
// Stand der Fakten: 27.11.2026 (letzter Schlusskurs 25.11.2026).

const B = (say, ...v) => ({ say, v });

export const CHAPTERS = [
  {
    id: "hook",
    music: "tense",
    beats: [
      B("Sechster Oktober 2026.", { t: "date", d: "06", m: "OKT", y: "2026", bg: "black", ctx: "wallstreet", sub: "Rekordhoch an der Börse", leak: true }),
      B(
        "Nvidia ist das wertvollste Unternehmen der Welt.",
        { t: "kin", w: ["NVIDIA"], f: "archivo", c: "green", bg: "black", ctx: "img:gtc_stage" },
        { at: 2, t: "sky", l: "DAS WERTVOLLSTE UNTERNEHMEN DER WELT", obj: "wordmark", globe: true, leak: true },
      ),
      B("Fünf Komma acht Billionen Dollar.", { t: "num", from: 0, to: 5.8, dec: 1, pre: "$", suf: " BIO.", c: "green", bg: "black", ctx: "money3", label: "Börsenwert" }),
      B("Sieben Wochen später:", { t: "sun", l1: "7 Wochen", l2: "später", clock: true, ctx: "watch" }),
      B(
        "fast die Hälfte. Weg.",
        { t: "kin", w: ["FAST", "DIE", "HÄLFTE."], f: "archivo", c: "white", bg: "red", ctx: "chart_red2" },
        { at: 3, t: "kin", w: ["WEG."], f: "archivo", c: "white", bg: "black", ctx: "redtunnel", size: 1.6, shake: true },
      ),
      B(
        "Zwei Komma sechs Billionen Dollar Börsenwert – verdampft.",
        { t: "num", from: 0, to: 2.6, dec: 1, pre: "−$", suf: " BIO.", c: "red", bg: "black", ctx: "chart_red", label: "Börsenwert verloren" },
        { at: 6, t: "vid", v: "burn", cap: "verdampft." },
      ),
      B("Ein Chef, der stürzt.", { t: "photo", img: "jensen_stage_1", bw: true, duo: "red", top: "EIN CHEF", topC: "red", sticker: "der stürzt." }),
      B("Ein Präsident, der ihn zurückholt.", { t: "kin", w: ["EIN", "PRÄSIDENT,"], f: "archivo", c: "white", bg: "vid:whitehouse", sub: "der ihn zurückholt." }),
      B(
        "Und ein einziger Tag, an dem die Aktie fast eine Billion zurückgewinnt.",
        { t: "chart", from: "2026-10-01", to: "2026-11-23", tag: true, title: "NVDA", c: "green" },
        { at: 6, t: "num", from: 0, to: 31.5, dec: 1, pre: "+", suf: " %", c: "green", bg: "black", ctx: "rocket", label: "an einem Tag" },
      ),
      B("Wie konnte das passieren?", { t: "echo", big: "WIE?", small: "wie konnte das passieren", ctx: "press" }),
      B(
        "Das ist der Nvidia-Crash. In zehn Minuten.",
        { t: "neon", l1: "DER NVIDIA-CRASH", l2: "in 10 Minuten erklärt", c: "green", ctx: "network2", leak: true },
      ),
    ],
  },
  {
    id: "peak",
    music: "drive",
    beats: [
      B(
        "Um den Crash zu verstehen, muss man wissen, wie hoch Nvidia vorher stand.",
        { t: "torn", img: "gtc_stage", bg: "wood", title: "NVIDIA", label: "ganz oben" },
      ),
      B(
        "Nvidia baut die Chips, auf denen ein Großteil der künstlichen Intelligenz läuft.",
        { t: "vid", v: "chip", cap: "Die Chips hinter der KI", chip: "Nvidia" },
        { at: 6, t: "kin", w: ["GRAFIK-", "PROZESSOREN"], f: "anton", c: "green", bg: "black", obj: "gpu_cut" },
      ),
      B(
        "Viele der großen KI-Modelle dieser Welt werden in riesigen Rechenzentren trainiert, vollgepackt mit Nvidia-Prozessoren.",
        { t: "vid", v: "datacenter", cap: "Riesige Rechenzentren", chip: "KI-Training" },
        { at: 9, t: "vid", v: "datacenter2", cap: "vollgepackt mit Nvidia", chip: "GPU" },
      ),
      B(
        "Im Goldrausch der KI verkauft Nvidia die Schaufeln.",
        { t: "kin", w: ["GOLD", "RAUSCH"], f: "archivo", c: "gold", bg: "black" },
        { at: 5, t: "kin", w: ["DIE", "SCHAUFELN."], f: "archivo", c: "green", bg: "paper", obj: "gpu_cut" },
      ),
      B(
        "Zum Vergleich: 2008 machte Nvidia pro Quartal rund eine Milliarde Dollar Umsatz.",
        { t: "kin", w: ["2008"], f: "archivo", c: "white", bg: "red", person: "jensen_cut_1", size: 1.5 },
        { at: 6, t: "vs", title: "Umsatz pro Quartal", a: { l: "2008", v: 1, txt: "≈ 1 Mrd. $" }, b: { l: "2026", v: 115.8, txt: "> 100 Mrd. $" }, reveal: "a" },
      ),
      B(
        "Heute sind es über hundert Milliarden.",
        { t: "vs", title: "Umsatz pro Quartal", a: { l: "2008", v: 1, txt: "≈ 1 Mrd. $" }, b: { l: "2026", v: 115.8, txt: "> 100 Mrd. $" }, reveal: "b" },
      ),
      B(
        "Am sechsten Oktober schließt die Aktie auf einem Rekord: zweihundertneununddreißig Dollar und vierundzwanzig Cent.",
        { t: "vid", v: "ticker", cap: "6. Oktober 2026", chip: "Börse New York" },
        { at: 8, t: "chart", from: "2025-06-01", to: "2026-10-06", tag: true, title: "NVDA · Rekordhoch", c: "green" },
      ),
      B(
        "Der Börsenwert: rund fünf Komma acht Billionen Dollar.",
        { t: "num", from: 4, to: 5.8, dec: 1, pre: "$", suf: " BIO.", c: "gold", bg: "black", label: "Börsenwert" },
      ),
      B(
        "Das ist mehr als die gesamte Wirtschaftsleistung Deutschlands in einem Jahr.",
        { t: "vs", title: "in Billionen Dollar", a: { l: "Deutschland (BIP)", v: 5, txt: "≈ 5" }, b: { l: "Nvidia (Börsenwert)", v: 5.8, txt: "5,8" }, reveal: "both", flag: true },
      ),
      B(
        "An der Wall Street wird schon über die Marke von sechs Billionen spekuliert.",
        { t: "vid", v: "wallstreet", cap: "Nächster Halt: 6 Billionen?", chip: "Wall Street" },
      ),
      B(
        "Kurz davor hatte Nvidia sein Aktienrückkaufprogramm um hundertfünfzig Milliarden Dollar aufgestockt.",
        { t: "vid", v: "money2", cap: "Aktienrückkauf", chip: "Ende September", bw: true },
        { at: 6, t: "num", from: 0, to: 150, dec: 0, pre: "$", suf: " MRD.", c: "green", bg: "paper", label: "zusätzlicher Rückkauf" },
      ),
      B("Alles scheint perfekt.", { t: "sun", l1: "Alles scheint", l2: "perfekt." }),
      B(
        "Doch genau hier beginnt der Absturz.",
        { t: "kin", w: ["DOCH"], f: "archivo", c: "red", bg: "black", size: 1.4, fx: "glitch" },
        { at: 2, t: "chart", from: "2026-10-01", to: "2026-10-09", tag: true, title: "NVDA", c: "red" },
      ),
    ],
  },
  {
    id: "cracks",
    music: "tense",
    beats: [
      B("Der erste Riss kommt am achten Oktober.", { t: "date", d: "08", m: "OKT", y: "2026", bg: "paper", sub: "Der erste Riss" }),
      B(
        "Investoren erfahren: OpenAI, das bekannteste KI-Unternehmen der Welt, macht aufs Jahr gerechnet rund fünfzig Milliarden Dollar Umsatz.",
        { t: "vid", v: "phone", cap: "OpenAI: Umsatz aufs Jahr gerechnet", chip: "8. Oktober" },
        { at: 9, t: "num", from: 0, to: 50, dec: 0, pre: "$", suf: " MRD.", c: "white", bg: "black", label: "Umsatz aufs Jahr gerechnet" },
      ),
      B(
        "Erwartet worden waren achtundsechzig.",
        { t: "vs", title: "OpenAI, Mrd. $ pro Jahr", a: { l: "erwartet", v: 68, txt: "68" }, b: { l: "tatsächlich", v: 50, txt: "50" }, reveal: "both", bad: "b" },
      ),
      B(
        "Plötzlich fragt sich die Wall Street: Verdient die KI überhaupt genug Geld, um all die teuren Chips zu bezahlen?",
        { t: "vid", v: "trader", cap: "Plötzlich fragt sich die Wall Street…", chip: "Zweifel" },
        { at: 6, t: "kin", w: ["VERDIENT", "KI", "GENUG", "GELD?"], f: "archivo", c: "black", bg: "yellow" },
        { at: 13, t: "vid", v: "chip2", cap: "all die teuren Chips", chip: "Kosten" },
      ),
      B(
        "Und dann ist da ein Muster, das Kritiker schon länger nervös macht.",
        { t: "echo", big: "DAS MUSTER", small: "was Kritiker nervös macht" },
      ),
      B(
        "Nvidia investiert Milliarden in die eigenen Kunden. Und die kaufen damit Nvidia-Chips.",
        { t: "loop" },
      ),
      B(
        "Drei Milliarden Dollar zum Beispiel in Metas Kapitalerhöhung.",
        { t: "num", from: 0, to: 3, dec: 0, pre: "$", suf: " MRD.", c: "green", bg: "paper", label: "Nvidia → Meta" },
      ),
      B(
        "Die Börsen-Zeitung nennt Nvidia deshalb die Zentralbank der KI.",
        { t: "head", src: "Börsen-Zeitung", date: "November 2026", h: "Nvidia ist als „KI-Zentralbank“ systemrelevant", hl: ["KI-Zentralbank"] },
      ),
      B(
        "Und wenn die Zentralbank wackelt, wackelt das ganze System.",
        { t: "kin", w: ["DAS", "GANZE", "SYSTEM", "WACKELT."], f: "anton", c: "white", bg: "black", shake: true },
      ),
      B(
        "Ende Oktober verunsichern die Zahlen von Alphabet, Intel und Amazon die Anleger.",
        { t: "stamps", items: ["ALPHABET", "INTEL", "AMAZON"], word: "VERUNSICHERT", bg: "paper" },
      ),
      B(
        "Am dreißigsten Oktober bricht der Chipindex um über sieben Prozent ein.",
        { t: "vid", v: "chart_red", cap: "Chipindex", chip: "30. Oktober" },
        { at: 6, t: "num", from: 0, to: -7.2, dec: 1, suf: " %", c: "red", bg: "black", label: "Chipindex an einem Tag" },
      ),
      B(
        "Und Apple zieht an Nvidia vorbei. Nicht mehr Nummer eins.",
        { t: "rank", title: "Wertvollste Firma der Welt", unit: "", items: [{ l: "Apple" }, { l: "Nvidia", hi: true }], places: true, swap: true },
      ),
      B("Dann kommen die Wahlen.", { t: "photo", img: "capitol", kb: "in", top: "DIE WAHLEN", topC: "white", bw: true }),
      B(
        "Bei den Midterms am dritten November gewinnen die Demokraten beide Kammern des Kongresses.",
        { t: "date", d: "03", m: "NOV", y: "2026", bg: "paper", sub: "Midterms" },
        { at: 8, t: "vid", v: "capitol", cap: "Demokraten gewinnen beide Kammern", chip: "US-Kongress" },
      ),
      B(
        "Mehrere Wahlsieger hatten versprochen, den Bau neuer Rechenzentren zu bremsen. Der Grund: steigende Strompreise.",
        { t: "vid", v: "datacenter", cap: "Stopp für neue Rechenzentren?", chip: "Wahlversprechen" },
        { at: 9, t: "kin", w: ["STEIGENDE", "STROMPREISE"], f: "anton", c: "yellow", bg: "black", obj: null },
      ),
      B(
        "Für eine Firma, die von Rechenzentren lebt, ist das ein Albtraum.",
        { t: "vid", v: "storm", cap: "", bw: true },
        { at: 8, t: "kin", w: ["ALBTRAUM."], f: "archivo", c: "white", bg: "vid:storm", size: 1.3, shake: true },
      ),
      B("Am fünften November dann der erste große Knall.", { t: "date", d: "05", m: "NOV", y: "2026", bg: "red", sub: "Der erste Knall" }),
      B(
        "Nvidia: minus neun Komma drei Prozent.",
        { t: "num", from: 0, to: -9.3, dec: 1, suf: " %", c: "red", bg: "paper", label: "Nvidia an einem Tag", shake: true },
      ),
      B(
        "Der Nasdaq verliert fünfeinhalb Prozent. Der schlimmste Tag seit April 2025.",
        { t: "vid", v: "chart_red2", cap: "Nasdaq −5,5 %", chip: "5. November" },
        { at: 5, t: "kin", w: ["SCHLIMMSTER", "TAG", "SEIT", "APRIL 2025"], f: "anton", c: "white", bg: "red" },
      ),
      B("Und das war erst der Anfang.", { t: "neon", l1: "", l2: "das war erst der Anfang.", c: "red", small: true }),
    ],
  },
  {
    id: "scandal",
    music: "dark",
    beats: [
      B(
        "Denn jetzt geht es nicht mehr um Chips.",
        { t: "kin", w: ["NICHT", "MEHR", "UM", "CHIPS."], f: "archivo", c: "black", bg: "paper", strike: 3 },
      ),
      B(
        "Jetzt geht es um den Mann, der Nvidia vor dreiunddreißig Jahren gegründet hat: Jensen Huang.",
        { t: "torn", img: "jensen_face_1", bg: "wood", label: "Gründer, seit 1993", title: "" },
        { at: 13, t: "torn", img: "jensen_face_2", bg: "wood", title: "JENSEN HUANG", label: "" },
      ),
      B(
        "Lederjacke, Bühnenshow, Kultstatus.",
        { t: "photo", img: "jensen_stage_2", kb: "in", sticker: "Lederjacke" },
        { at: 1, t: "photo", img: "jensen_stage_3", kb: "left", sticker: "Bühnenshow" },
        { at: 2, t: "photo", img: "jensen_stage_1", kb: "right", sticker: "Kultstatus", duo: "green" },
      ),
      B(
        "Für viele Anleger ist er Nvidia.",
        { t: "kin", w: ["ER", "IST", "NVIDIA."], f: "archivo", c: "green", bg: "black", person: "jensen_cut_2" },
      ),
      B(
        "Am neunundzwanzigsten Oktober berichtet die New York Times: US-Geheimdienste sehen die frühere Chefin eines Nvidia-Kunden aus Singapur als Kontaktperson des chinesischen Geheimdienstes.",
        { t: "head", src: "New York Times", date: "29.10.2026", h: "US-Geheimdienste: Frühere Chefin eines Nvidia-Kunden aus Singapur hatte Kontakt zum chinesischen Geheimdienst", hl: ["Geheimdienst"] },
        { at: 14, t: "map", pins: ["USA", "China", "Singapur"], focus: "world", title: "Spur nach Singapur" },
      ),
      B(
        "Und diese Frau steht Jensen Huang nahe.",
        { t: "kin", w: ["SIE", "STEHT", "IHM", "NAHE."], f: "archivo", c: "red", bg: "black" },
      ),
      B(
        "China weist die Vorwürfe als haltlos zurück.",
        { t: "stamps", items: ["HALTLOS"], word: "", bg: "paper", single: true, sub: "Chinas Außenministerium" },
      ),
      B(
        "Am siebten November meldet die Financial Times: Die beiden hatten eine Beziehung.",
        { t: "head", src: "Financial Times", date: "07.11.2026", h: "Geheimdienst-Memo: Huang und die Unternehmerin hatten eine Beziehung", hl: ["Beziehung"], paper: "salmon" },
      ),
      B(
        "Einen Tag später schickt Huang eine Mail an alle Mitarbeiter.",
        { t: "vid", v: "typing", cap: "Einen Tag später…", chip: "8. November" },
        { at: 5, t: "post", kind: "mail", name: "Jensen Huang", handle: "an: alle Mitarbeiter", time: "So., 08.11.2026", text: "A Message to Our Company" },
      ),
      B(
        "Darin steht der Satz: Ich war meiner Frau untreu.",
        { t: "memo", lines: ["I owe my family and all of you an apology.", "I was unfaithful to my wife."], tr: "„Ich war meiner Frau untreu.“" },
      ),
      B(
        "Der Vorstand startet eine unabhängige Untersuchung.",
        { t: "stamps", items: ["UNTERSUCHUNG"], word: "", bg: "paper", single: true },
      ),
      B(
        "Offiziell gibt es keinen Hinweis, dass Firmengeheimnisse oder die nationale Sicherheit betroffen sind.",
        { t: "photo", img: "nvidia_hq_1", kb: "in", sticker: "Offiziell:", bw: true },
        { at: 6, t: "kin", w: ["KEIN", "HINWEIS"], f: "anton", c: "green", bg: "black", sub: "auf ein Sicherheitsrisiko" },
      ),
      B(
        "Aber die Börse hört nur noch ein Wort: Risiko.",
        { t: "vid", v: "stressed", cap: "Die Börse hört nur noch ein Wort:", chip: "" },
        { at: 8, t: "echo", big: "RISIKO", small: "die Börse hört nur noch ein Wort", c: "red" },
      ),
      B(
        "Am elften November, nach Börsenschluss, berichtet die New York Times von einer zweiten Affäre. Mit einer Nvidia-Managerin.",
        { t: "date", d: "11", m: "NOV", y: "2026", bg: "black", sub: "nach Börsenschluss" },
        { at: 5, t: "head", src: "New York Times", date: "11.11.2026", h: "Bericht: Zweite Affäre – mit einer Nvidia-Managerin", hl: ["Zweite Affäre"] },
        { at: 12, t: "kin", w: ["ZWEITE", "AFFÄRE."], f: "archivo", c: "red", bg: "black" },
      ),
      B(
        "Wenige Stunden später meldet das Wall Street Journal: Der Vorstand bereitet Huangs Absetzung vor.",
        { t: "vid", v: "press", cap: "Wenige Stunden später…", chip: "11. November" },
        { at: 3, t: "head", src: "Wall Street Journal", date: "11.11.2026", h: "Nvidia-Vorstand bereitet Absetzung von CEO Jensen Huang vor", hl: ["Absetzung"] },
      ),
      B("Am nächsten Morgen ist es offiziell.", { t: "sun", l1: "Am nächsten", l2: "Morgen.", clock: true, c: "red" }),
      B(
        "Jensen Huang tritt als CEO zurück. Mit sofortiger Wirkung.",
        { t: "photo", img: "jensen_stage_3", bw: true, duo: "red", top: "RÜCKTRITT", topC: "red", sticker: "mit sofortiger Wirkung" },
      ),
      B("Nach dreiunddreißig Jahren.", { t: "num", from: 1993, to: 2026, dec: 0, plain: true, c: "white", bg: "red", label: "33 Jahre an der Spitze", person: "jensen_cut_1" }),
      B(
        "Finanzchefin Colette Kress übernimmt als Interims-Chefin.",
        { t: "quote", img: "kress", who: "Colette Kress", q: "Interims-CEO", role: "bisher Finanzchefin" },
      ),
      B(
        "Und Nvidia bekommt zum ersten Mal überhaupt einen eigenen Vorstandsvorsitzenden.",
        { t: "kin", w: ["ZUM", "ERSTEN", "MAL."], f: "anton", c: "gold", bg: "black", sub: "ein eigener Vorstandsvorsitzender" },
      ),
      B(
        "Sieben Analysehäuser stufen die Aktie ab.",
        { t: "stamps", items: ["BERNSTEIN", "OPPENHEIMER", "MELIUS", "HSBC", "+3"], word: "ABGESTUFT", bg: "paper" },
      ),
      B(
        "Und Fortune-500-Chefs urteilen: Nvidias Nachfolgeplanung ist schon am einfachsten Test gescheitert.",
        { t: "vid", v: "boardroom", cap: "Fortune-500-Chefs urteilen:", chip: "Nachfolgeplanung" },
        { at: 3, t: "sun", l1: "Nachfolgeplanung:", l2: "am einfachsten Test gescheitert.", c: "red" },
      ),
      B("Dann schaltet sich Washington ein.", { t: "vid", v: "whitehouse", cap: "Washington schaltet sich ein.", chip: "Weißes Haus" }),
      B(
        "Finanzminister Scott Bessent setzt dem Vorstand eine Frist von zehn Tagen, um Fragen zu möglichen Chip-Verkäufen nach China zu beantworten.",
        { t: "quote", img: "bessent_portrait", who: "Scott Bessent", q: "Frist: 10 Tage", role: "US-Finanzminister" },
        { at: 9, t: "sun", l1: "10 Tage", l2: "Fragen zu China-Verkäufen", clock: true },
      ),
      B(
        "Und das Handelsministerium verschärft die Exportregeln für Singapur, Malaysia, Thailand, Indonesien und Brasilien.",
        { t: "stamps", items: ["EXPORTREGELN"], word: "", bg: "paper", single: true, c: "red", sub: "US-Handelsministerium verschärft" },
        { at: 7, t: "map", pins: ["Singapur", "Malaysia", "Thailand", "Indonesien", "Brasilien"], focus: "world", title: "Neue Lizenzpflicht für KI-Chips" },
      ),
      B(
        "Woche sechs: minus dreizehn Prozent.",
        { t: "weeks", upto: 6 },
      ),
    ],
  },
  {
    id: "sec",
    music: "tense",
    beats: [
      B(
        "Und dann fallen drei Buchstaben, vor denen jedes Unternehmen Angst hat.",
        { t: "vid", v: "alarm", cap: "drei Buchstaben…", chip: "" },
        { at: 5, t: "echo", big: "S · E · C", small: "vor denen jedes Unternehmen Angst hat" },
      ),
      B(
        "S. E. C. Die US-Börsenaufsicht.",
        { t: "kin", w: ["S", "E", "C"], f: "archivo", c: "white", bg: "img:sec_building", layout: "line", sub: "die US-Börsenaufsicht", size: 1.6 },
      ),
      B(
        "Am siebzehnten November berichtet das Wall Street Journal: Die SEC ermittelt, ob Nvidias Angaben Anleger in die Irre geführt haben.",
        { t: "head", src: "Wall Street Journal", date: "17.11.2026", h: "SEC ermittelt: Haben Nvidias Angaben Anleger getäuscht?", hl: ["SEC ermittelt"] },
        { at: 12, t: "photo", img: "sec_building", kb: "in", bw: true, sticker: "Anleger in die Irre geführt?" },
      ),
      B(
        "Am selben Abend legt Nvidia Quartalszahlen vor. Und die sind: ein Rekord.",
        { t: "vid", v: "chip", cap: "Quartalszahlen", chip: "17. November" },
        { at: 8, t: "kin", w: ["REKORD."], f: "mono", c: "gold", bg: "sky", size: 1.2 },
      ),
      B(
        "Hundertfünfzehn Komma acht Milliarden Dollar Umsatz. Plus hundertdrei Prozent.",
        { t: "num", from: 0, to: 115.8, dec: 1, pre: "$", suf: " MRD.", c: "green", bg: "black", label: "Umsatz im Quartal", sub2: "+103 % zum Vorjahr" },
      ),
      B(
        "Prognose fürs nächste Quartal: hundertdreißig Milliarden.",
        { t: "num", from: 115.8, to: 130, dec: 0, pre: "$", suf: " MRD.", c: "green", bg: "paper", label: "Prognose nächstes Quartal" },
      ),
      B("Normalerweise wäre das ein Feuerwerk.", { t: "vid", v: "fireworks", cap: "Normalerweise: Feuerwerk.", chip: "" }),
      B("Doch die Aktie fällt weiter.", { t: "chart", from: "2026-10-01", to: "2026-11-19", tag: true, title: "NVDA", c: "red" }),
      B(
        "Die Marge soll sinken, der Chefsessel ist leer, und die Notenbank deutet an: Im Dezember steigen die Zinsen.",
        { t: "list", title: "Warum die Aktie trotzdem fällt", items: [{ i: "down", l: "Marge sinkt" }, { i: "chair", l: "Chefsessel leer" }, { i: "up", l: "Zinsen steigen" }] },
      ),
      B(
        "Steigende Zinsen sind Gift für teure Tech-Aktien. Und für Rechenzentren, die auf Pump gebaut werden.",
        { t: "kin", w: ["GIFT"], f: "archivo", c: "green", bg: "black", size: 1.8, sub: "für teure Tech-Aktien" },
        { at: 8, t: "vid", v: "datacenter2", cap: "Rechenzentren auf Pump", chip: "Schulden", bw: true },
      ),
      B("Dann kommt Freitag, der zwanzigste November.", { t: "date", d: "20", m: "NOV", y: "2026", bg: "black", sub: "Schwarzer Freitag" }),
      B(
        "Reuters meldet: Die SEC-Ermittler prüfen mögliche Probleme in Nvidias Bilanzierung.",
        { t: "head", src: "Reuters", date: "20.11.2026", h: "SEC-Ermittler prüfen mögliche Bilanzierungsprobleme bei Nvidia", hl: ["Bilanzierungsprobleme"] },
      ),
      B(
        "Wichtig: Es gibt keine Anklage. Und eine Ermittlung heißt nicht, dass jemand etwas falsch gemacht hat.",
        { t: "photo", img: "gavel", kb: "in", sticker: "Keine Anklage!", stickerC: "green" },
        { at: 5, t: "kin", w: ["ERMITTLUNG", "≠", "SCHULD"], f: "anton", c: "black", bg: "paper" },
      ),
      B(
        "In Berichten geht es vor allem um Milliardenumsätze, die über Singapur abgerechnet wurden.",
        { t: "photo", img: "singapore_skyline", kb: "left", sticker: "Umsätze über Singapur?" },
      ),
      B("Aber an diesem Tag zählt nur die Angst.", { t: "echo", big: "ANGST", small: "an diesem Tag zählt nur", c: "red" }),
      B(
        "Nvidia stürzt um vierzehn Prozent ab.",
        { t: "num", from: 0, to: -14, dec: 0, suf: " %", c: "red", bg: "black", label: "20. November", shake: true, size: 1.3 },
      ),
      B(
        "Schlusskurs: hundertfünfundzwanzig Dollar dreiundfünfzig.",
        { t: "chart", from: "2026-10-01", to: "2026-11-20", tag: true, title: "NVDA · Tiefpunkt", c: "red" },
      ),
      B("Der schlimmste Tag seit dem DeepSeek-Schock im Januar 2025.", { t: "kin", w: ["SCHLIMMSTER", "TAG", "SEIT", "DEEPSEEK"], f: "anton", c: "white", bg: "red", sub: "Januar 2025" }),
      B(
        "Die schlimmste Woche seit 2008.",
        { t: "kin", w: ["2008"], f: "archivo", c: "white", bg: "red", person: "jensen_cut_2", size: 1.6, sub: "schlimmste Woche seit" },
      ),
      B(
        "Sieben Verlustwochen in Folge. Das gab es zuletzt in der Finanzkrise.",
        { t: "weeks", upto: 7 },
        { at: 4, t: "vid", v: "dominoes", cap: "Das gab es zuletzt in der Finanzkrise.", chip: "2008" },
      ),
      B(
        "Unterm Strich: minus sechsundvierzig Prozent in sieben Wochen.",
        { t: "num", from: 0, to: -46, dec: 0, suf: " %", c: "red", bg: "paper", label: "in 7 Wochen" },
      ),
      B(
        "Rund zwei Komma sechs Billionen Dollar Börsenwert sind verschwunden.",
        { t: "num", from: 0, to: 2.6, dec: 1, pre: "−$", suf: " BIO.", c: "red", bg: "black", label: "Börsenwert vernichtet", ctx: "burn" },
      ),
      B(
        "Das ist ungefähr so viel, wie Italien in einem ganzen Jahr erwirtschaftet.",
        { t: "vs", title: "in Billionen Dollar", a: { l: "Verlust Nvidia", v: 2.6, txt: "2,6" }, b: { l: "Italien (BIP/Jahr)", v: 2.5, txt: "≈ 2,5" }, reveal: "both", bad: "a" },
      ),
      B(
        "Nvidia ist jetzt nur noch Nummer vier in Amerika. Hinter Apple, Microsoft und Alphabet.",
        { t: "kin", w: ["NUMMER", "VIER."], f: "archivo", c: "white", bg: "red" },
        { at: 9, t: "rank", title: "Wertvollste US-Firmen · 20. November", unit: "", items: [{ l: "Apple" }, { l: "Microsoft" }, { l: "Alphabet" }, { l: "Nvidia", hi: true }], places: true },
      ),
    ],
  },
  {
    id: "comeback",
    music: "rise",
    beats: [
      B("Und dann passiert etwas, das es so noch nie gegeben hat.", { t: "neon", l1: "", l2: "und dann passiert etwas…", c: "white", small: true }),
      B(
        "Sonntagabend, zweiundzwanzigster November.",
        { t: "date", d: "22", m: "NOV", y: "2026", bg: "black", sub: "21:54 Uhr US-Ostküste" },
      ),
      B("Donald Trump postet auf Truth Social.", { t: "kin", w: ["DONALD", "TRUMP"], f: "archivo", c: "white", bg: "blue", person: "trump_portrait" }),
      B(
        "Ich hoffe, der Vorstand von Nvidia stellt Jensen Huang wieder ein.",
        { t: "post", kind: "social", name: "Donald J. Trump", handle: "@realDonaldTrump", time: "22.11.2026 · 21:54", text: "I hope the Board of Nvidia rehires Jensen Huang …", tr: "„Ich hoffe, der Vorstand von Nvidia stellt Jensen Huang wieder ein.“" },
      ),
      B("Am Montagmorgen, noch vor Börsenöffnung, ist es passiert.", { t: "sun", l1: "Montag,", l2: "vor Börsenöffnung.", clock: true }),
      B(
        "Der Vorstand setzt Huang einstimmig wieder als CEO ein.",
        { t: "torn", img: "jensen_face_3", bg: "paper", title: "ZURÜCK.", label: "einstimmig" },
      ),
      B(
        "In der Begründung steht unter anderem: nach Rückmeldungen von höchsten Ebenen der US-Regierung.",
        { t: "memo", lines: ["… following input from senior levels", "of the United States government …"], tr: "„… nach Rückmeldungen von höchsten Ebenen der US-Regierung“", stamp: "8-K" },
      ),
      B(
        "Trump sagt später: I made the deal.",
        { t: "photo", img: "trump_portrait", bw: true, top: "I MADE THE DEAL.", topC: "red", kb: "in" },
      ),
      B("Die Aktie explodiert.", { t: "vid", v: "rocket", cap: "Die Aktie explodiert.", chip: "23. November" }),
      B(
        "Plus einunddreißig Komma fünf Prozent. An einem einzigen Tag.",
        { t: "num", from: 0, to: 31.5, dec: 1, pre: "+", suf: " %", c: "green", bg: "black", label: "an einem einzigen Tag", size: 1.2 },
        { at: 5, t: "chart", from: "2026-10-01", to: "2026-11-23", tag: true, title: "NVDA", c: "green" },
      ),
      B(
        "Fast eine Billion Dollar Börsenwert. So viel hat noch nie ein Unternehmen an einem Tag dazugewonnen.",
        { t: "num", from: 0, to: 950, dec: 0, pre: "+$", suf: " MRD.", c: "green", bg: "paper", label: "Börsenwert an einem Tag" },
        { at: 6, t: "sky", l: "SO VIEL WIE NOCH NIE AN EINEM TAG", obj: null, globe: true },
      ),
      B("Das größte Tagesplus der Aktie seit 2003.", { t: "kin", w: ["GRÖSSTES", "PLUS", "SEIT", "2003"], f: "anton", c: "green", bg: "black" }),
      B("Aber nicht alle feiern.", { t: "kin", w: ["NICHT", "ALLE", "FEIERN."], f: "archivo", c: "white", bg: "red" }),
      B(
        "Kritiker fragen: Wie unabhängig ist ein Vorstand, der nach einem Post des Präsidenten umschwenkt?",
        { t: "vid", v: "boardroom", cap: "Wie unabhängig ist dieser Vorstand?", chip: "Kritik" },
        { at: 7, t: "echo", big: "UNABHÄNGIG?", small: "nach einem Post des Präsidenten" },
      ),
      B(
        "CNN nennt das Ganze einen Eineinhalb-Billionen-Dollar-Fehler des Vorstands.",
        { t: "head", src: "CNN", date: "23.11.2026", h: "Der 1,5-Billionen-Dollar-Fehler im Nvidia-Vorstand", hl: ["1,5-Billionen-Dollar-Fehler"] },
      ),
      B(
        "Und die interne Untersuchung? Läuft weiter.",
        { t: "stamps", items: ["LÄUFT WEITER"], word: "", bg: "paper", single: true, c: "red" },
      ),
    ],
  },
  {
    id: "hangover",
    music: "tense",
    beats: [
      B(
        "Die Euphorie hält genau einen Tag.",
        { t: "vid", v: "coaster", cap: "Die Euphorie hält…", chip: "" },
        { at: 3, t: "sun", l1: "genau einen", l2: "Tag.", clock: true },
      ),
      B("Am Dienstag fällt die Aktie wieder um fast sechs Prozent.", { t: "num", from: 0, to: -5.9, dec: 1, suf: " %", c: "red", bg: "black", label: "Dienstag, 24. November" }),
      B(
        "Goldman Sachs schreibt: Das ist kein Befreiungsschlag.",
        { t: "photo", img: "nyse_floor", kb: "in", bw: true, sticker: "„kein Befreiungsschlag“ – Goldman Sachs" },
      ),
      B(
        "Am Mittwoch kommen heiße Inflationsdaten: drei Komma acht Prozent.",
        { t: "num", from: 0, to: 3.8, dec: 1, suf: " %", c: "red", bg: "yellow", label: "Inflation (PCE, Oktober)", tc: "black" },
      ),
      B(
        "Die Ratingagentur S und P setzt Nvidias Kreditwürdigkeit unter Beobachtung, mit negativem Ausblick.",
        { t: "vid", v: "ticker", cap: "Ratingagentur S&P", chip: "Kreditwürdigkeit" },
        { at: 8, t: "stamps", items: ["CREDITWATCH", "NEGATIV"], word: "", bg: "paper", c: "red" },
      ),
      B(
        "Und Nvidia stoppt vorerst Server-Lieferungen nach Malaysia, Singapur, Thailand und Indonesien.",
        { t: "vid", v: "port", cap: "Lieferstopp nach Südostasien", chip: "25. November" },
        { at: 6, t: "map", pins: ["Malaysia", "Singapur", "Thailand", "Indonesien"], focus: "asia", title: "Lieferstopp", stop: true },
      ),
      B(
        "Schlusskurs am Mittwoch: hundertneunundvierzig Dollar dreißig.",
        { t: "chart", from: "2026-10-01", to: "2026-11-25", tag: true, title: "NVDA · aktuell", c: "red" },
      ),
      B("Fast vierzig Prozent unter dem Rekord.", { t: "num", from: 0, to: -38, dec: 0, suf: " %", c: "red", bg: "paper", label: "unter dem Rekordhoch" }),
      B("Auch Europa spürt den Crash.", { t: "kin", w: ["AUCH", "EUROPA."], f: "archivo", c: "blue", bg: "paper" }),
      B(
        "Infineon verliert in einer Woche fast fünfzehn Prozent, auch ASML gibt deutlich nach.",
        { t: "photo", img: "infineon", kb: "in", sticker: "Infineon: fast −15 % in einer Woche" },
        { at: 8, t: "photo", img: "asml", kb: "left", sticker: "ASML gibt nach", bw: true },
      ),
      B(
        "Gleichzeitig kaufen deutsche Privatanleger den Absturz in großem Stil.",
        { t: "vid", v: "phone2", cap: "Privatanleger kaufen den Absturz", chip: "Deutschland" },
      ),
    ],
  },
  {
    id: "next",
    music: "drive",
    beats: [
      B("Und jetzt?", { t: "echo", big: "UND JETZT?", small: "was als Nächstes kommt" }),
      B(
        "Am ersten Dezember soll Huang vor Ausschüssen des Repräsentantenhauses aussagen.",
        { t: "date", d: "01", m: "DEZ", y: "2026", bg: "paper", sub: "Huang vor dem Kongress" },
        { at: 4, t: "photo", img: "capitol", kb: "in", sticker: "Aussage vor Ausschüssen" },
      ),
      B(
        "Am neunten Dezember entscheidet die Notenbank. Eine Zinserhöhung gilt als so gut wie sicher.",
        { t: "date", d: "09", m: "DEZ", y: "2026", bg: "black", sub: "Zinsentscheid der Fed" },
        { at: 5, t: "photo", img: "fed_building", kb: "out", sticker: "Zinserhöhung so gut wie sicher", bw: true },
      ),
      B("Die SEC ermittelt weiter. Ausgang: offen.", { t: "stamps", items: ["AUSGANG OFFEN"], word: "", bg: "paper", single: true }),
      B(
        "Und voraussichtlich Ende Februar zeigen die nächsten Zahlen, ob die hundertdreißig Milliarden wirklich kommen.",
        { t: "kin", w: ["ENDE", "FEBRUAR"], f: "anton", c: "white", bg: "black", sub: "die nächsten Quartalszahlen" },
        { at: 9, t: "num", from: 0, to: 130, dec: 0, pre: "$", suf: " MRD.?", c: "white", bg: "black", label: "Prognose fürs Quartal" },
      ),
      B("Hier ist, was dabei oft untergeht.", { t: "echo", big: "WAS UNTERGEHT", small: "hier ist, was oft untergeht" }),
      B(
        "Nvidias Geschäft ist während des ganzen Crashs gewachsen. Rekordumsatz, Rekordnachfrage.",
        { t: "vid", v: "network", cap: "Das Geschäft wächst weiter.", chip: "Nvidia" },
        { at: 7, t: "vs", title: "Umsatz pro Quartal, Mrd. $", a: { l: "Vorjahr", v: 57, txt: "≈ 57" }, b: { l: "jetzt", v: 115.8, txt: "115,8" }, reveal: "both" },
      ),
      B(
        "Gefallen ist etwas anderes: das Vertrauen.",
        { t: "kin", w: ["DAS", "VERTRAUEN."], f: "archivo", c: "white", bg: "black", crack: true },
      ),
      B(
        "Vertrauen in einen Mann, in einen Vorstand und in die Frage, ob der KI-Boom einfach so weitergehen kann.",
        { t: "list", title: "Vertrauen in …", items: [{ i: "person", l: "einen Mann" }, { i: "board", l: "einen Vorstand" }, { i: "ai", l: "den KI-Boom" }] },
      ),
      B(
        "Ein Unternehmen kann Billionen wert sein und trotzdem an einer einzigen Person hängen.",
        { t: "sun", l1: "Billionen wert", l2: "und trotzdem an einer Person.", c: "yellow" },
      ),
      B(
        "Die Frage ist also nicht, ob Nvidia gute Chips baut.",
        { t: "kin", w: ["GUTE", "CHIPS?"], f: "archivo", c: "green", bg: "black", obj: "gpu_cut" },
      ),
      B(
        "Sondern: Was ist eine Firma wert, wenn die Welt ihr nicht mehr vertraut?",
        { t: "final", l1: "Was ist eine Firma wert,", l2: "wenn die Welt ihr nicht mehr vertraut?" },
      ),
      B(
        "Stand: siebenundzwanzigster November 2026. Keine Anlageberatung.",
        { t: "end", l1: "DER NVIDIA-CRASH", l2: "Stand: 27.11.2026 · Keine Anlageberatung", l3: "Quellen: Reuters, WSJ, NYT, FT, CNBC, Bloomberg, Nvidia IR, SEC" },
      ),
    ],
  },
];
