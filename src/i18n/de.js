// Deutsch. {km}, {kmRound}, {capacity}, {brand}, {count}, {countries}, {reply}, {exFrom}, {exTo} und {exPrice} werden beim Build eingesetzt, {d} und {n} im Browser.
export default {
  lang: 'de',
  locale: 'de-DE',
  ogLocale: 'de_DE',
  nameIdx: 1,
  label: 'Deutsch',
  kmUnit: 'km',
  short: 'DE',

  meta: {
    title: 'Internationaler Autotransport in der EU | {brand}',
    description:
      'Autotransport zwischen allen EU-Ländern mit eigenem Autotransporter: von Tür zu Tür, CMR-versichert, zum Festpreis. Schicken Sie uns Ihre Strecke, wir antworten innerhalb von {reply} Minuten.',
    ogAlt: 'Europakarte mit den Autotransport-Strecken von Voz-Trans',
    serviceName: 'Internationaler Autotransport in der EU',
    serviceType: 'Fahrzeugtransport per Autotransporter',
  },

  skip: 'Zum Inhalt springen',
  nav: {
    how: 'So funktioniert’s',
    business: 'Für Firmen',
    faq: 'FAQ',
    contact: 'Kontakt',
    cta: 'Angebot anfordern',
    menu: 'Menü',
    close: 'Menü schließen',
    langs: 'Sprache',
    home: '{brand} Startseite',
  },

  hero: {
    h1: ['Autotransport', 'in ganz Europa,', 'von Tür zu Tür'],
    lead:
      'Wir transportieren Autos zwischen allen EU-Ländern mit unserem eigenen Autotransporter, für Händler, Exporteure, Flotten und Privatkunden. Von Tür zu Tür, CMR-versichert, zum Festpreis.',
    cta: 'Angebot anfordern',
    cta2: 'Per WhatsApp schreiben',
    facts: [
      ['{reply} Min.', 'bis zur Antwort'],
      ['{count}', 'EU-Länder'],
      ['{capacity} Autos', 'pro Ladung'],
      ['CMR', 'versichert von Tür zu Tür'],
    ],
    roads: 'Länder, in denen wir fahren',
  },

  route: {
    h2: 'So läuft ein Transport ab',
    intro:
      'Gezeigt an einer Beispielstrecke, Amsterdam bis Sofia ({km} km). Abholung, Papiere, Tracking und Übergabe laufen auf jeder Strecke in der EU gleich.',
    legs: [
      {
        title: 'Abholung und Fotoprotokoll',
        text: 'Wir holen das Auto beim Händler, auf der Auktion oder beim Privatverkäufer ab, prüfen es und fotografieren es mit Datum und Uhrzeit. Sie müssen nicht dabei sein.',
      },
      { title: 'Gesichert und versichert', text: 'Das Auto wird auf unserem Autotransporter verzurrt und fährt unter unserer CMR-Versicherung, mit CMR-Frachtbrief.' },
      { title: 'Tracking auf der ganzen Strecke', text: 'Sie erhalten kostenlosen Zugang zu unserem Kundenportal: Live-Standort, Dokumente und Fotos Ihres Autos, auf Deutsch, Englisch oder Bulgarisch.' },
      { title: 'Kein Zoll innerhalb der EU', text: 'Im EU-Binnenmarkt fahren Autos frei: keine Zollpapiere und keine Abfertigung an den Grenzen.' },
      { title: 'Übergabe an Ihrer Adresse', text: 'Zustellung an Ihre Adresse oder einen Ort Ihrer Wahl, mit zweitem Fotoprotokoll. Unterschreiben, Schlüssel nehmen, fertig.' },
    ],
    driven: 'km gefahren',
    toGo: 'km bis Sofia',
  },

  lanes: {
    h2: 'Für wen wir fahren',
    intro: 'Vier Arten von Kunden, derselbe sorgfältige Umgang. Wählen Sie Ihre, und wir füllen das Angebotsformular für Sie aus.',
    items: [
      {
        sign: 'Händler und Exporteure',
        text: 'Regelmäßige Ladungen zwischen EU-Ländern, Mengenpreise ab zwei Autos und Rechnungen mit Reverse Charge.',
        cta: 'Händlerangebot',
      },
      {
        sign: 'Leasing- und Flottenfirmen',
        text: 'Leasingrückläufer, Überführungen zwischen Standorten und Autos mit Zulassung im Ausland. Ein Ansprechpartner und ein Fotoprotokoll für jedes Auto.',
        cta: 'Angebot für eine Komplettladung',
      },
      {
        sign: 'Privatkäufer',
        text: 'Auto auf mobile.de, AutoScout24 oder Marktplaats gefunden? Wir holen es beim Verkäufer ab und liefern es vor Ihre Tür.',
        cta: 'Angebot für ein Auto',
      },
      {
        sign: 'Umzug innerhalb der EU',
        text: 'Sie ziehen in ein anderes Land? Ihr Auto fährt auf dem Lkw mit, ohne Überführungskennzeichen und ohne zusätzliche Kilometer auf dem Tacho.',
        cta: 'Angebot für mein Auto',
      },
    ],
  },

  portal: {
    h2: "Ihr Auto live verfolgen, kostenlos",
    intro: "Jeder Kunde bekommt ab der Abholung kostenlosen Zugang zu unserem Online-Portal: wo das Auto gerade ist, alle Dokumente und die Fotos, an einem Ort.",
    items: [
      { title: "Live-Standort", text: "Sehen Sie auf der Karte, wo Ihr Auto gerade ist und wann es ankommt. Ohne den Fahrer anzurufen." },
      { title: "Alle Dokumente an einem Ort", text: "Laden Sie CMR-Frachtbrief, Fotoprotokolle, Übergabeprotokoll und Rechnung herunter. Was wir von Ihnen brauchen, etwa den Kaufvertrag, laden Sie am selben Ort hoch." },
      { title: "Fotos Ihres Autos", text: "Fotos mit Datum und Uhrzeit bei Abholung und Zustellung, damit Sie den Zustand mit eigenen Augen sehen, bevor es bei Ihnen ist." },
    ],
    // the example screen next to it
    mock: {
      label: "Beispiel des Kundenportals",
      order: "Auftrag VT-2412-031",
      car: "BMW 320d Touring",
      status: "Unterwegs",
      where: "bei Budapest",
      eta: "Ankunft Do., 14:00",
      live: "Live",
      docs: "Dokumente",
      photos: "Fotos bei Abholung",
      docList: [
        { name: "CMR-Frachtbrief", state: "bereit", done: true },
        { name: "Fotoprotokoll Abholung, 24 Fotos", state: "bereit", done: true },
        { name: "Kaufvertrag", state: "von Ihnen hochgeladen", done: true },
        { name: "Übergabeprotokoll", state: "nach Zustellung", done: false },
        { name: "Rechnung", state: "nach Zustellung", done: false },
      ],
      photoLabels: ["Vorne", "Seite", "Hinten", "Tacho"],
    },
  },

  calc: {
    h2: 'Angebot anfordern',
    intro: 'Nennen Sie uns Strecke und Fahrzeug. Wir antworten innerhalb von {reply} Minuten (Mo–Sa, 8:00–19:00 Uhr), und Sie erhalten einen Festpreis, bevor Sie etwas buchen.',
    popular: 'Beliebte Strecken',
    popularNote: 'Wir fahren zwischen allen EU-Ländern. Tippen Sie auf eine Strecke, um sie einzutragen.',
    from: 'Abholung',
    to: 'Zustellung',
    vehicle: 'Fahrzeug',
    vehicles: { compact: 'Kleinwagen', sedan: 'Limousine oder Kombi', suv: 'SUV oder Geländewagen', van: 'Transporter oder Pick-up' },
    cars: 'Anzahl Autos',
    carsHint: 'Bessere Preise ab 2 Autos',
    less: 'Ein Auto weniger',
    more: 'Ein Auto mehr',
    condition: 'Zustand',
    running: 'Fahrbereit',
    nonRunning: 'Nicht fahrbereit',
    extras: 'Extras',
    express: 'Express-Abholung innerhalb 48 h',
    inspection: 'Kaufcheck beim Verkäufer',
    insurance: 'Vollwertversicherung',
    customer: 'Rechnung an',
    private: 'Privatperson',
    business: 'Firma',
    approx: 'ca.',
    kmApprox: 'km, ca.',
    onRoad: '{d} Tage unterwegs',
    days: 'Tage',
    shared: 'Sammelladung: Autos anderer Kunden füllen die freien Plätze',
    full: 'Komplettladung: der ganze Lkw gehört Ihnen',
    promiseNum: '{reply} Min.',
    promise: 'Wir antworten innerhalb von {reply} Minuten, Mo–Sa 8:00–19:00 Uhr.',
    promise2: 'Sie erhalten einen Festpreis, bevor Sie etwas buchen.',
    whatsapp: 'Per WhatsApp senden',
    you: 'Ihre Kontaktdaten',
    truckAlt: 'Autotransporter, auf dem Ihre Autos {n} von {capacity} Plätzen belegen',
    summary: 'Angebotsanfrage',
  },

  compare: {
    h2: 'Selbst fahren oder auf den Lkw?',
    intro: 'Ein Auto selbst quer durch Europa zu fahren wirkt günstiger, bis man alles zusammenrechnet.',
    cols: ['', 'Selbst fahren', 'Mit unserem Autotransporter'],
    rows: [
      ['Kilometer auf dem Auto', 'die ganze Strecke, oft 1.000–3.000 km', 'keine'],
      ['Ihre Zeit', 'ein Flug hin und Tage Fahrt zurück', 'keine, wir holen ab und liefern'],
      ['Kennzeichen und Versicherung', 'Überführungskennzeichen und Kurzzeitversicherung', 'nicht nötig, das Auto steht auf dem Lkw'],
      ['Maut', 'Vignetten und Maut in jedem Land unterwegs', 'inklusive'],
      ['Wenn etwas passiert', 'Pannen und Steinschläge sind Ihr Problem', 'versichert von Tür zu Tür'],
      ['Was Sie zahlen', 'Sprit, Maut, Flug und Hotels', 'ein Festpreis'],
    ],
  },

  dealers: {
    h2: 'Für Händler, Exporteure und Flotten',
    text: 'Ein Frachtführer, der die Papiere kennt: regelmäßige Strecken in der ganzen EU, ein Ansprechpartner und jedes Auto dokumentiert.',
    points: [
      'Regelmäßige Strecken zwischen West- und Osteuropa, jede Woche geplant',
      'Ein Ansprechpartner auf Deutsch, Englisch oder Bulgarisch',
      'Live-Standort, CMR-Frachtbrief und Fotos jedes Autos in einem Portal',
      'Rechnungen mit Reverse Charge für EU-Firmen',
      'Komplettladungen mit {capacity} Autos zum besten Preis pro Auto',
    ],
    cta: 'Händlerkonditionen anfragen',
  },

  faq: {
    h2: 'Häufige Fragen',
    items: [
      {
        q: 'Wie lange dauert ein Autotransport innerhalb Europas?',
        a: 'Unser Lkw schafft nach den EU-Lenkzeitregeln rund 650 km am Tag, die meisten Strecken dauern also 2–6 Tage nach der Verladung. Das Angebotsformular zeigt die Dauer für Ihre Strecke.',
      },
      {
        q: 'Was kostet ein Autotransport in Europa?',
        a: 'Das hängt von Strecke, Termin, Fahrzeuggröße und der Zahl der Autos ab, deshalb erstellen wir für jeden Transport ein eigenes Angebot. Als Beispiel: Ein normales Auto von {exFrom} nach {exTo} kostet in einer Sammelladung meist {exPrice} inkl. MwSt. Schicken Sie uns Ihre Strecke, wir antworten innerhalb von {reply} Minuten.',
        aNoPrice: 'Das hängt von Strecke, Termin, Fahrzeuggröße und der Zahl der Autos ab, deshalb erstellen wir für jeden Transport ein eigenes Angebot. Schicken Sie uns Ihre Strecke, und Sie erhalten innerhalb von {reply} Minuten eine Antwort mit Festpreis.',
      },
      {
        q: 'Wie schnell antworten Sie?',
        a: 'Innerhalb von {reply} Minuten, Montag bis Samstag von 8:00 bis 19:00 Uhr. Anfragen außerhalb dieser Zeiten beantworten wir am nächsten Werktag ab 8:00 Uhr.',
      },
      {
        q: 'In welche Länder fahren Sie?',
        a: 'In alle EU-Länder auf dem Festland: {countries}. Irland, Finnland, Zypern und Malta auf Anfrage.',
      },
      {
        q: 'Haben Sie feste Abfahrten?',
        a: 'Wir planen jede Woche Strecken in der ganzen EU nach Auftragslage und kombinieren Ladungen, damit der Lkw kaum leer fährt. Zwischen den Niederlanden und Bulgarien fahren wir jede Woche. Fragen Sie nach dem nächsten freien Termin auf Ihrer Strecke.',
      },
      {
        q: "Kann ich sehen, wo mein Auto ist?",
        a: "Ja. Jeder Kunde bekommt kostenlosen Zugang zu unserem Online-Portal: Live-Standort des Lkw, voraussichtliche Ankunft, alle Dokumente (CMR-Frachtbrief, Fotoprotokolle, Übergabeprotokoll, Rechnung) und die Fotos bei Abholung und Zustellung. Dort laden Sie auch die Unterlagen hoch, die wir von Ihnen brauchen.",
      },
      {
        q: 'Ist mein Auto während des Transports versichert?',
        a: 'Ja. Jedes Auto ist von der Abholung bis zur Zustellung über unsere CMR-Frachtführerhaftung versichert. Die CMR-Haftung ist nach Gewicht begrenzt (8,33 Sonderziehungsrechte pro Kilogramm, rund 15.000 € bei einem Auto mit 1.500 kg), deshalb empfehlen wir für wertvollere Autos unsere Vollwertversicherung.',
      },
      {
        q: 'Welche Unterlagen brauche ich?',
        a: 'Kaufvertrag oder Rechnung, die Fahrzeugpapiere und beide Schlüssel. Hat der Verkäufer das Auto für den Export abgemeldet, legen Sie die Exportpapiere bei. Das Auto fährt auf unserem Lkw und braucht deshalb weder Kennzeichen noch Versicherung für die Fahrt.',
      },
      {
        q: 'Muss ich bei der Abholung dabei sein?',
        a: 'Nein. Sagen Sie dem Verkäufer Bescheid, dass wir kommen. Wir prüfen das Auto, fotografieren es und schicken Ihnen die Fotos, bevor wir losfahren.',
      },
      {
        q: 'Transportieren Sie auch nicht fahrbereite Autos?',
        a: 'Ja. Nicht fahrbereite und beschädigte Autos laden wir mit der Seilwinde. Wählen Sie im Angebotsformular „Nicht fahrbereit“, damit wir die Verladung planen können.',
      },
      {
        q: 'Fahren Sie in beide Richtungen, nach Osten und nach Westen?',
        a: 'Ja. Wir transportieren Autos von West- nach Osteuropa und zurück, zum Beispiel aus Bulgarien, Rumänien oder Ungarn nach Deutschland, in die Niederlande oder nach Italien. Fragen Sie nach Terminen.',
      },
      {
        q: 'Wie werden Firmen abgerechnet?',
        a: 'Firmen mit Sitz in einem anderen EU-Land erhalten eine Rechnung ohne MwSt. im Reverse-Charge-Verfahren. Bulgarische Firmen zahlen 20 % MwSt. Preise für Privatkunden enthalten immer die MwSt.',
      },
    ],
  },

  contact: {
    h2: 'Lieber direkt sprechen?',
    intro: 'Rufen Sie an oder schreiben Sie uns. Wir antworten innerhalb von {reply} Minuten, Mo–Sa 8:00–19:00 Uhr.',
    name: 'Name',
    phone: 'Telefon oder WhatsApp',
    email: 'E-Mail',
    message: 'Genaue Adressen, Link zum Auto, Wunschtermin (optional)',
    consent: 'Ich bin einverstanden, dass Sie meine Angaben zur Beantwortung dieser Anfrage nutzen.',
    submit: 'Anfrage senden',
    sending: 'Wird gesendet …',
    sent: 'Danke, Ihre Anfrage ist angekommen. Wir antworten innerhalb von {reply} Minuten.',
    sentLater: 'Danke, Ihre Anfrage ist angekommen. Unser Büro ist gerade geschlossen, wir antworten am nächsten Werktag ab 8:00 Uhr.',
    error: 'Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder schreiben Sie uns per WhatsApp.',
    required: 'Bitte geben Sie Ihren Namen und eine Telefonnummer oder E-Mail an.',
    noInbox: 'Diese Vorschau ist noch mit keinem Postfach verbunden. Kopieren Sie Ihre Anfrage oder senden Sie sie per WhatsApp oder Viber.',
    copy: 'Anfrage kopieren',
    copied: 'Kopiert',
    direct: 'Direkt erreichen',
    phoneLabel: 'Telefon',
    emailLabel: 'E-Mail',
    hours: 'Mo–Sa, 8:00–19:00 Uhr',
    languages: 'Wir sprechen Deutsch, Englisch und Bulgarisch.',
    privacy: 'Wir nutzen Ihre Angaben nur zur Beantwortung Ihrer Anfrage. Keine Cookies, kein Tracking.',
  },

  footer: {
    tagline: 'Autotransport in ganz Europa, von Tür zu Tür.',
    company: 'Firma',
    companyId: 'Firmennummer (ЕИК)',
    vat: 'USt-IdNr.',
    placeholder: 'Kontaktdaten und Firmendaten sind Platzhalter.',
    rights: 'Alle Rechte vorbehalten.',
  },

  toast: { text: 'Diese Seite gibt es auch auf Deutsch.', go: 'Zur deutschen Version', close: 'Schließen' },
};
