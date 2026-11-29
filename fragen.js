/*
  Inhalt des Fragebogens.
  Jeder Schritt hat einen Titel, einen kurzen Einleitungssatz und Felder.

  Feldtypen:
    text, email, tel, url, datum, textfeld   – freie Eingabe
    einzel   – eine Auswahl aus Optionen
    mehr     – mehrere Auswahlen aus Optionen
    seiten   – Seitenplaner (Vorschläge + eigene Seiten + Notiz je Seite)
    zustimmung – Häkchen (z. B. Datenschutz)

  Optionale Angaben je Feld:
    pflicht: true            – muss ausgefüllt werden
    wenn: (a) => …           – Feld nur zeigen, wenn die Bedingung stimmt (a = alle Antworten)
    sonstiges: true          – bei einzel/mehr zusätzlich „Etwas anderes“ mit Textfeld
    platzhalter, hilfe       – Beispieltext im Feld, kleiner Satz unter der Frage
*/
window.FRAGEBOGEN = [
  {
    id: 'start',
    titel: 'Willkommen',
    start: true,
    ueberschrift: 'Erzählen Sie mir von Ihrem Projekt.',
    text: 'Ein paar Fragen zu Ihrer neuen Website – was sie leisten soll, welche Seiten sie braucht und was schon da ist. Es gibt keine falschen Antworten, und alles, was Sie noch nicht wissen, klären wir gemeinsam im Gespräch.',
    hinweis: 'Ihre Eingaben bleiben auf Ihrem Gerät, bis Sie die Anfrage am Ende selbst abschicken.'
  },

  {
    id: 'kontakt',
    titel: 'Über Sie',
    text: 'Damit ich weiß, mit wem ich spreche.',
    felder: [
      { id: 'name', typ: 'text', label: 'Ihr Name', pflicht: true, autocomplete: 'name' },
      { id: 'organisation', typ: 'text', label: 'Unternehmen, Verein oder Organisation', autocomplete: 'organization' },
      { id: 'email', typ: 'email', label: 'E-Mail-Adresse', pflicht: true, autocomplete: 'email' },
      { id: 'telefon', typ: 'tel', label: 'Telefon', hilfe: 'Falls Sie lieber kurz telefonieren möchten.', autocomplete: 'tel' },
      {
        id: 'bereich', typ: 'einzel', label: 'Für wen ist die Website?',
        optionen: [
          { wert: 'business', label: 'Unternehmen', text: 'Selbstständig, Handwerk, Mittelstand' },
          { wert: 'gemeinnuetzig', label: 'Gemeinnützig', text: 'Verein, Träger, soziale Einrichtung' },
          { wert: 'privat', label: 'Privat', text: 'Persönliches Projekt, Portfolio, Familie' }
        ]
      },
      { id: 'branche', typ: 'text', label: 'Branche oder Tätigkeitsfeld', platzhalter: 'z. B. Physiotherapie, Sportverein, Tischlerei' }
    ]
  },

  {
    id: 'projekt',
    titel: 'Das Projekt',
    text: 'Worum geht es im Kern?',
    felder: [
      {
        id: 'art', typ: 'einzel', label: 'Was soll entstehen?', pflicht: true, sonstiges: true,
        optionen: [
          { wert: 'neu', label: 'Neue Website', text: 'Es gibt noch keine' },
          { wert: 'relaunch', label: 'Neuauflage', text: 'Die bestehende Seite wird ersetzt' },
          { wert: 'landingpage', label: 'Einzelne Seite', text: 'Für ein Angebot, eine Aktion, ein Event' },
          { wert: 'shop', label: 'Onlineshop', text: 'Produkte online verkaufen' },
          { wert: 'anwendung', label: 'Web-Anwendung', text: 'Buchung, Datenbank, Mitgliederbereich' }
        ]
      },
      {
        id: 'alteUrl', typ: 'url', label: 'Adresse der bisherigen Website', platzhalter: 'https://',
        wenn: (a) => a.art === 'relaunch'
      },
      {
        id: 'alteKritik', typ: 'textfeld', label: 'Was stört Sie an der bisherigen Seite, was soll bleiben?',
        wenn: (a) => a.art === 'relaunch'
      },
      {
        id: 'beschreibung', typ: 'textfeld', label: 'Beschreiben Sie Ihr Vorhaben in ein paar Sätzen', pflicht: true,
        platzhalter: 'Was bieten Sie an, und was soll die Website dafür tun?'
      }
    ]
  },

  {
    id: 'ziele',
    titel: 'Ziele',
    text: 'Woran merken Sie später, dass sich die Website lohnt?',
    felder: [
      {
        id: 'ziele', typ: 'mehr', label: 'Was soll die Website erreichen?', hilfe: 'Mehrere Antworten möglich.', sonstiges: true,
        optionen: [
          { wert: 'anfragen', label: 'Mehr Anfragen und Kunden' },
          { wert: 'informieren', label: 'Gut informieren' },
          { wert: 'verkaufen', label: 'Online verkaufen' },
          { wert: 'termine', label: 'Termine buchen lassen' },
          { wert: 'mitglieder', label: 'Mitglieder oder Spenden gewinnen' },
          { wert: 'personal', label: 'Personal finden' },
          { wert: 'auftritt', label: 'Professioneller auftreten' },
          { wert: 'aufwand', label: 'Weniger Aufwand im Alltag' }
        ]
      },
      {
        id: 'zielgruppe', typ: 'textfeld', label: 'Wen möchten Sie erreichen?',
        platzhalter: 'z. B. Familien aus der Region, Firmenkunden, Jugendliche, ältere Menschen'
      },
      {
        id: 'mitbewerber', typ: 'textfeld', label: 'Mitbewerber oder Vorbilder im Netz',
        hilfe: 'Gern mit Adresse und einem Satz, was Ihnen dort gefällt oder nicht.'
      }
    ]
  },

  {
    id: 'seiten',
    titel: 'Seiten',
    text: 'Welche Seiten soll die Website haben? Tippen Sie an, was passt, und ergänzen Sie eigene.',
    felder: [
      {
        id: 'seiten', typ: 'seiten', label: 'Seitenstruktur',
        vorschlaege: [
          'Startseite', 'Über uns', 'Leistungen', 'Angebote & Preise', 'Projekte & Referenzen', 'Team',
          'Aktuelles', 'Termine', 'Galerie', 'Shop', 'Häufige Fragen', 'Karriere', 'Kontakt',
          'Impressum', 'Datenschutz'
        ],
        vorauswahl: ['Startseite', 'Kontakt', 'Impressum', 'Datenschutz']
      },
      {
        id: 'seitenUnklar', typ: 'zustimmung',
        label: 'Ich bin mir bei der Struktur noch unsicher und hätte gern einen Vorschlag.'
      }
    ]
  },

  {
    id: 'funktionen',
    titel: 'Funktionen',
    text: 'Was soll die Website können?',
    felder: [
      {
        id: 'funktionen', typ: 'mehr', label: 'Funktionen', hilfe: 'Mehrere Antworten möglich.', sonstiges: true,
        optionen: [
          { wert: 'formular', label: 'Kontaktformular' },
          { wert: 'cms', label: 'Inhalte selbst pflegen', text: 'Texte, Bilder, Termine ohne Programmierkenntnisse' },
          { wert: 'news', label: 'Aktuelles oder Blog' },
          { wert: 'buchung', label: 'Terminbuchung' },
          { wert: 'shop', label: 'Onlineshop' },
          { wert: 'login', label: 'Mitgliederbereich mit Login' },
          { wert: 'sprachen', label: 'Mehrere Sprachen' },
          { wert: 'newsletter', label: 'Newsletter' },
          { wert: 'karte', label: 'Karte und Anfahrt' },
          { wert: 'social', label: 'Social-Media-Einbindung' },
          { wert: 'suche', label: 'Suche' },
          { wert: 'downloads', label: 'Downloads', text: 'Formulare, Flyer, Preislisten' },
          { wert: 'barrierefrei', label: 'Barrierefreiheit', text: 'Nach WCAG / BFSG' },
          { wert: 'animation', label: 'Animation und 3D' },
          { wert: 'statistik', label: 'Besucherstatistik' }
        ]
      },
      {
        id: 'sprachen', typ: 'text', label: 'Welche Sprachen?', platzhalter: 'z. B. Deutsch, Englisch, Türkisch',
        wenn: (a) => (a.funktionen || []).includes('sprachen')
      },
      {
        id: 'shopUmfang', typ: 'einzel', label: 'Wie viele Produkte etwa?',
        wenn: (a) => a.art === 'shop' || (a.funktionen || []).includes('shop'),
        optionen: [
          { wert: 'bis20', label: 'Bis 20' },
          { wert: 'bis200', label: '20 bis 200' },
          { wert: 'mehr200', label: 'Mehr als 200' },
          { wert: 'offen', label: 'Weiß ich noch nicht' }
        ]
      },
      {
        id: 'anbindungen', typ: 'textfeld', label: 'Gibt es Programme, die angebunden werden sollen?',
        platzhalter: 'z. B. Kalender, Warenwirtschaft, Vereinsverwaltung, Buchhaltung'
      }
    ]
  },

  {
    id: 'inhalte',
    titel: 'Inhalte & Gestaltung',
    text: 'Was ist schon da, und wie soll es wirken?',
    felder: [
      {
        id: 'texte', typ: 'einzel', label: 'Texte',
        optionen: [
          { wert: 'vorhanden', label: 'Liefere ich' },
          { wert: 'teilweise', label: 'Teilweise da', text: 'Brauchen Überarbeitung' },
          { wert: 'erstellen', label: 'Bitte schreiben' }
        ]
      },
      {
        id: 'bilder', typ: 'einzel', label: 'Fotos und Bilder',
        optionen: [
          { wert: 'eigene', label: 'Eigene vorhanden' },
          { wert: 'shooting', label: 'Fotoshooting gewünscht' },
          { wert: 'auswahl', label: 'Bitte passende aussuchen', text: 'Lizenzierte Bilder' }
        ]
      },
      {
        id: 'logo', typ: 'einzel', label: 'Logo und Erscheinungsbild',
        optionen: [
          { wert: 'vorhanden', label: 'Vorhanden', text: 'Bleibt, wie es ist' },
          { wert: 'ueberarbeiten', label: 'Überarbeiten' },
          { wert: 'neu', label: 'Neu entwickeln' }
        ]
      },
      {
        id: 'stil', typ: 'mehr', label: 'Wie soll die Website wirken?', hilfe: 'Bis zu drei Begriffe reichen meistens.',
        optionen: [
          { wert: 'klar', label: 'Klar und ruhig' },
          { wert: 'modern', label: 'Modern und mutig' },
          { wert: 'warm', label: 'Warm und persönlich' },
          { wert: 'edel', label: 'Hochwertig und edel' },
          { wert: 'frisch', label: 'Frisch und lebendig' },
          { wert: 'serioes', label: 'Seriös und sachlich' },
          { wert: 'immersiv', label: 'Eindrucksvoll mit Bewegung' }
        ]
      },
      {
        id: 'gefaellt', typ: 'textfeld', label: 'Websites, die Ihnen gefallen',
        hilfe: 'Es muss nicht Ihre Branche sein – Farben, Bilder oder Stimmung reichen als Anhaltspunkt.'
      }
    ]
  },

  {
    id: 'technik',
    titel: 'Technik & Betreuung',
    text: 'Was passiert rund um die Website?',
    felder: [
      {
        id: 'domain', typ: 'einzel', label: 'Domain (Internetadresse)',
        optionen: [
          { wert: 'vorhanden', label: 'Habe ich schon' },
          { wert: 'neu', label: 'Brauche ich neu' },
          { wert: 'unklar', label: 'Weiß ich nicht' }
        ]
      },
      {
        id: 'domainName', typ: 'text', label: 'Welche Domain?', platzhalter: 'beispiel.de',
        wenn: (a) => a.domain === 'vorhanden'
      },
      {
        id: 'hosting', typ: 'einzel', label: 'Hosting (wo die Website liegt)',
        optionen: [
          { wert: 'vorhanden', label: 'Habe ich schon' },
          { wert: 'gewuenscht', label: 'Bitte mit übernehmen' },
          { wert: 'unklar', label: 'Weiß ich nicht' }
        ]
      },
      {
        id: 'pflege', typ: 'einzel', label: 'Wer pflegt die Website nach dem Start?',
        optionen: [
          { wert: 'selbst', label: 'Wir selbst' },
          { wert: 'gemeinsam', label: 'Gemischt', text: 'Kleines selbst, Größeres über Sie' },
          { wert: 'extern', label: 'Am liebsten komplett über Sie' }
        ]
      }
    ]
  },

  {
    id: 'rahmen',
    titel: 'Zeit & Budget',
    text: 'Damit der Vorschlag zu Ihren Möglichkeiten passt.',
    felder: [
      {
        id: 'budget', typ: 'einzel', label: 'Budgetrahmen',
        hilfe: 'Eine grobe Richtung genügt – sie hilft, den richtigen Umfang vorzuschlagen.',
        optionen: [
          { wert: 'bis1500', label: 'Bis 1.500 €' },
          { wert: 'bis3000', label: '1.500 – 3.000 €' },
          { wert: 'bis6000', label: '3.000 – 6.000 €' },
          { wert: 'bis12000', label: '6.000 – 12.000 €' },
          { wert: 'mehr', label: 'Über 12.000 €' },
          { wert: 'offen', label: 'Noch offen' }
        ]
      },
      {
        id: 'zeit', typ: 'einzel', label: 'Bis wann soll die Website online sein?',
        optionen: [
          { wert: 'bald', label: 'So bald wie möglich' },
          { wert: 'quartal', label: 'In ein bis drei Monaten' },
          { wert: 'halbjahr', label: 'In drei bis sechs Monaten' },
          { wert: 'termin', label: 'Zu einem festen Termin' },
          { wert: 'offen', label: 'Kein fester Zeitplan' }
        ]
      },
      {
        id: 'termin', typ: 'datum', label: 'Wunschtermin',
        wenn: (a) => a.zeit === 'termin'
      },
      { id: 'anmerkungen', typ: 'textfeld', label: 'Was möchten Sie sonst noch loswerden?' },
      {
        id: 'quelle', typ: 'einzel', label: 'Wie sind Sie auf mich aufmerksam geworden?', sonstiges: true,
        optionen: [
          { wert: 'empfehlung', label: 'Empfehlung' },
          { wert: 'suche', label: 'Suchmaschine' },
          { wert: 'social', label: 'Social Media' },
          { wert: 'referenz', label: 'Über eine Referenz-Website' }
        ]
      }
    ]
  }
];
