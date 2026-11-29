/*
  Einstellungen für den Fragebogen.
  Hier passt du Name, Empfänger und Farben an – sonst muss nichts geändert werden.
*/
window.FRAGEBOGEN_CONFIG = {
  // Name im Kopf der Seite und im Betreff der Anfrage
  marke: 'Purpurwerk',
  zusatz: 'Webdesign',

  // Adresse, an die die Anfrage per E-Mail-Programm geschickt wird.
  // Bitte vor dem Veröffentlichen ersetzen.
  empfaenger: 'projekt@example.com',

  // Optional: eigene Adresse, an die die Antworten als JSON per POST gehen
  // (z. B. ein eigenes PHP-Skript oder ein Formulardienst).
  // Leer lassen = Versand über das E-Mail-Programm der Besucherin / des Besuchers.
  endpunkt: '',

  // Links im Fuß und beim Datenschutzhinweis (leer = ausgeblendet)
  datenschutzUrl: '',
  impressumUrl: '',
  webseite: '',

  // Farben
  farben: {
    papier: '#F7F5FA',
    flaeche: '#FFFFFF',
    tinte: '#1A0B2E',
    leise: '#6B5F7A',
    akzent: '#7A2BD9',
    akzentHell: '#EFE6FB',
    rand: '#E3DCEC'
  }
};
