/* Projekt-Fragebogen – läuft komplett im Browser, ohne Server und ohne Fremddienste. */
(() => {
  'use strict';

  const C = window.FRAGEBOGEN_CONFIG || {};
  const SCHRITTE = [...(window.FRAGEBOGEN || []), { id: 'uebersicht', titel: 'Übersicht', uebersicht: true }];
  const SPEICHER = 'projekt-fragebogen.v1';
  const SONST = '__sonst';

  const $ = (s, r = document) => r.querySelector(s);
  const halter = $('#schritt');
  const pfad = $('#pfad');
  const knopfZurueck = $('#zurueck');
  const knopfWeiter = $('#weiter');
  const steuerung = $('#steuerung');

  let a = {};          // Antworten
  let pos = 0;         // aktueller Schritt
  let weitester = 0;   // weitester erreichter Schritt
  let fertig = false;  // Anfrage verschickt (nur mit Endpunkt sicher bekannt)

  /* ---------- Hilfen ---------- */

  function el(tag, attrs, ...kinder) {
    const n = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === undefined || v === null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
        else if (v === true) n.setAttribute(k, '');
        else n.setAttribute(k, v);
      }
    }
    for (const k of kinder.flat()) {
      if (k === null || k === undefined || k === false) continue;
      n.append(k instanceof Node ? k : document.createTextNode(String(k)));
    }
    return n;
  }

  const sichtbar = (f) => !f.wenn || !!f.wenn(a);
  const leer = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0) || v === false;

  function speichern() {
    try { localStorage.setItem(SPEICHER, JSON.stringify({ a, pos, weitester })); } catch (e) { /* privat-modus */ }
  }
  function laden() {
    try {
      const d = JSON.parse(localStorage.getItem(SPEICHER) || 'null');
      if (d && typeof d === 'object') {
        a = d.a || {};
        weitester = Math.min(d.weitester || 0, SCHRITTE.length - 1);
        pos = Math.min(d.pos || 0, weitester);
      }
    } catch (e) { /* ignorieren */ }
  }

  function datumDe(iso) {
    if (!iso) return '';
    const [j, m, t] = iso.split('-');
    return t && m && j ? `${t}.${m}.${j}` : iso;
  }

  /* ---------- Einstellungen anwenden ---------- */

  function einrichten() {
    const f = C.farben || {};
    const r = document.documentElement.style;
    const map = { papier: '--papier', flaeche: '--flaeche', tinte: '--tinte', leise: '--leise', akzent: '--akzent', akzentHell: '--akzent-hell', rand: '--rand' };
    for (const [k, v] of Object.entries(map)) if (f[k]) r.setProperty(v, f[k]);
    if (f.papier) $('meta[name="theme-color"]').setAttribute('content', f.papier);

    $('#marke-name').textContent = C.marke || '';
    $('#marke-zusatz').textContent = C.zusatz || '';
    if (C.webseite) $('#marke').setAttribute('href', C.webseite);
    if (C.marke) document.title = `Projektanfrage · ${C.marke}`;

    const links = $('#fuss-links');
    if (C.impressumUrl) links.append(el('a', { href: C.impressumUrl, class: 'fuss__link' }, 'Impressum'));
    if (C.datenschutzUrl) links.append(el('a', { href: C.datenschutzUrl, class: 'fuss__link' }, 'Datenschutz'));
  }

  /* ---------- Pfad (Abschnittsnavigation) ---------- */

  function pfadZeichnen() {
    pfad.replaceChildren();
    SCHRITTE.forEach((s, i) => {
      const erreichbar = i <= weitester && !fertig;
      const li = el('li', { class: 'pfad__punkt' + (i === pos ? ' ist-aktiv' : '') + (i < pos || (i <= weitester && i !== pos) ? ' ist-erledigt' : '') });
      if (erreichbar && i !== pos) {
        li.append(el('button', { type: 'button', class: 'pfad__knopf', onclick: () => gehe(i) }, s.titel));
      } else {
        li.append(el('span', { class: 'pfad__knopf', 'aria-current': i === pos ? 'step' : null }, s.titel));
      }
      pfad.append(li);
    });
    const aktiv = pfad.querySelector('.ist-aktiv');
    if (aktiv) {
      const box = pfad.parentElement;
      const ziel = aktiv.offsetLeft - box.clientWidth / 2 + aktiv.clientWidth / 2;
      box.scrollTo({ left: Math.max(0, ziel), behavior: 'smooth' });
    }
  }

  /* ---------- Felder ---------- */

  function feldKopf(f, fuer) {
    return [
      el(fuer ? 'label' : 'legend', { class: 'feld__frage', for: fuer || null, id: `frage-${f.id}` },
        f.label, f.pflicht ? el('span', { class: 'feld__pflicht', 'aria-hidden': 'true' }, ' *') : null),
      f.hilfe ? el('p', { class: 'feld__hilfe', id: `hilfe-${f.id}` }, f.hilfe) : null
    ];
  }

  function fehlerZeile(f) {
    return el('p', { class: 'feld__fehler', id: `fehler-${f.id}`, hidden: true });
  }

  function beschreibt(f) {
    return [f.hilfe ? `hilfe-${f.id}` : '', `fehler-${f.id}`].filter(Boolean).join(' ');
  }

  function feldEingabe(f) {
    const typen = { text: 'text', email: 'email', tel: 'tel', url: 'url', datum: 'date' };
    const id = `f-${f.id}`;
    const attrs = {
      id, name: f.id, class: 'eingabe', placeholder: f.platzhalter, autocomplete: f.autocomplete || 'off',
      required: f.pflicht, 'aria-describedby': beschreibt(f),
      oninput: (e) => { a[f.id] = e.target.value; nachEingabe(f); }
    };
    let feld;
    if (f.typ === 'textfeld') {
      feld = el('textarea', { ...attrs, rows: 4 });
      feld.value = a[f.id] || '';
    } else {
      feld = el('input', { ...attrs, type: typen[f.typ] || 'text', inputmode: f.typ === 'url' ? 'url' : null });
      feld.value = a[f.id] || '';
    }
    return el('div', { class: 'feld', 'data-feld': f.id }, ...feldKopf(f, id), feld, fehlerZeile(f));
  }

  function feldAuswahl(f) {
    const mehrfach = f.typ === 'mehr';
    const optionen = [...f.optionen];
    if (f.sonstiges) optionen.push({ wert: SONST, label: 'Etwas anderes' });
    const kompakt = !optionen.some((o) => o.text);

    const istGewaehlt = (w) => mehrfach ? (a[f.id] || []).includes(w) : a[f.id] === w;

    const liste = el('div', { class: 'optionen' + (kompakt ? ' optionen--kompakt' : '') });
    optionen.forEach((o, i) => {
      const id = `f-${f.id}-${i}`;
      const input = el('input', {
        type: mehrfach ? 'checkbox' : 'radio', id, name: f.id, value: o.wert, class: 'option__wahl',
        checked: istGewaehlt(o.wert),
        onchange: (e) => {
          if (mehrfach) {
            const set = new Set(a[f.id] || []);
            e.target.checked ? set.add(o.wert) : set.delete(o.wert);
            a[f.id] = [...set];
          } else {
            a[f.id] = o.wert;
          }
          nachEingabe(f);
          if (o.wert === SONST && e.target.checked) {
            const t = $(`#f-${f.id}-sonst`);
            if (t) setTimeout(() => t.focus(), 30);
          }
        }
      });
      liste.append(el('label', { class: 'option', for: id },
        input,
        el('span', { class: 'option__zeichen', 'aria-hidden': 'true' }),
        el('span', { class: 'option__text' },
          el('span', { class: 'option__titel' }, o.label),
          o.text ? el('span', { class: 'option__zusatz' }, o.text) : null)
      ));
    });

    const kinder = [liste];
    if (f.sonstiges) {
      const sonstId = `${f.id}Sonst`;
      const t = el('input', {
        type: 'text', id: `f-${f.id}-sonst`, class: 'eingabe eingabe--sonst', 'aria-label': `${f.label}: etwas anderes`,
        placeholder: 'Was genau?', oninput: (e) => { a[sonstId] = e.target.value; speichern(); }
      });
      t.value = a[sonstId] || '';
      kinder.push(el('div', { class: 'sonst', 'data-sonst': f.id, hidden: !istGewaehlt(SONST) }, t));
    }

    return el('fieldset', { class: 'feld', 'data-feld': f.id, 'aria-describedby': beschreibt(f) },
      ...feldKopf(f), ...kinder, fehlerZeile(f));
  }

  function feldZustimmung(f) {
    const id = `f-${f.id}`;
    return el('div', { class: 'feld feld--zustimmung', 'data-feld': f.id },
      el('label', { class: 'zustimmung', for: id },
        el('input', {
          type: 'checkbox', id, name: f.id, class: 'option__wahl', checked: !!a[f.id], required: f.pflicht,
          'aria-describedby': `fehler-${f.id}`,
          onchange: (e) => { a[f.id] = e.target.checked; nachEingabe(f); }
        }),
        el('span', { class: 'option__zeichen option__zeichen--kasten', 'aria-hidden': 'true' }),
        el('span', { class: 'zustimmung__text' }, f.label, ...(f.anhang || []))
      ),
      fehlerZeile(f));
  }

  /* Seitenplaner */
  function feldSeiten(f) {
    if (!Array.isArray(a[f.id])) a[f.id] = (f.vorauswahl || []).map((name) => ({ name, notiz: '' }));
    const seiten = () => a[f.id];
    const hat = (name) => seiten().some((s) => s.name.toLowerCase() === name.toLowerCase());

    const vorschlaege = el('div', { class: 'chips', role: 'group', 'aria-label': 'Vorschläge für Seiten' });
    const gewaehlt = el('ul', { class: 'seitenliste', 'aria-label': 'Ihre Seiten' });

    let frisch = '';
    function umschalten(name) {
      frisch = hat(name) ? '' : name;
      if (hat(name)) a[f.id] = seiten().filter((s) => s.name.toLowerCase() !== name.toLowerCase());
      else a[f.id] = [...seiten(), { name, notiz: '' }];
      zeichnen();
      speichern();
    }

    function zeichnen() {
      vorschlaege.replaceChildren(...f.vorschlaege.map((name) =>
        el('button', {
          type: 'button', class: 'chip', 'aria-pressed': hat(name) ? 'true' : 'false',
          onclick: () => umschalten(name)
        }, name)));

      gewaehlt.replaceChildren(...seiten().map((s, i) => {
        const notiz = el('input', {
          type: 'text', class: 'eingabe eingabe--klein', placeholder: 'Was gehört auf diese Seite?',
          'aria-label': `Notiz zur Seite ${s.name}`,
          oninput: (e) => { seiten()[i].notiz = e.target.value; speichern(); }
        });
        notiz.value = s.notiz || '';
        return el('li', { class: 'seite' + (s.name === frisch ? ' seite--neu' : '') },
          el('span', { class: 'seite__name' }, s.name),
          notiz,
          el('button', {
            type: 'button', class: 'seite__weg', 'aria-label': `Seite ${s.name} entfernen`,
            onclick: () => umschalten(s.name)
          }, el('span', { 'aria-hidden': 'true' }, '×'))
        );
      }));
      gewaehlt.hidden = seiten().length === 0;
    }

    const neu = el('input', {
      type: 'text', id: `f-${f.id}-neu`, class: 'eingabe', placeholder: 'Eigene Seite, z. B. Kurse',
      'aria-label': 'Eigene Seite hinzufügen',
      onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); hinzu(); } }
    });
    function hinzu() {
      const name = neu.value.trim().replace(/\s+/g, ' ');
      if (!name) { neu.focus(); return; }
      if (!hat(name)) { a[f.id] = [...seiten(), { name, notiz: '' }]; frisch = name; speichern(); }
      neu.value = '';
      zeichnen();
      neu.focus();
    }

    zeichnen();
    return el('div', { class: 'feld', 'data-feld': f.id },
      vorschlaege,
      el('div', { class: 'eigene' }, neu, el('button', { type: 'button', class: 'knopf knopf--leise knopf--klein', onclick: hinzu }, 'Hinzufügen')),
      gewaehlt,
      fehlerZeile(f));
  }

  function feldBauen(f) {
    if (f.typ === 'einzel' || f.typ === 'mehr') return feldAuswahl(f);
    if (f.typ === 'seiten') return feldSeiten(f);
    if (f.typ === 'zustimmung') return feldZustimmung(f);
    return feldEingabe(f);
  }

  /* ---------- Eingaben, Sichtbarkeit, Prüfung ---------- */

  function nachEingabe(f) {
    fehlerSetzen(f, '');
    sichtbarkeitAktualisieren();
    speichern();
  }

  function sichtbarkeitAktualisieren() {
    const s = SCHRITTE[pos];
    (s.felder || []).forEach((f) => {
      const n = halter.querySelector(`[data-feld="${f.id}"]`);
      if (n) n.hidden = !sichtbar(f);
      if (f.sonstiges) {
        const box = halter.querySelector(`[data-sonst="${f.id}"]`);
        const gew = f.typ === 'mehr' ? (a[f.id] || []).includes(SONST) : a[f.id] === SONST;
        if (box) box.hidden = !gew;
      }
    });
  }

  function fehlerSetzen(f, text) {
    const n = halter.querySelector(`#fehler-${f.id}`);
    const feld = halter.querySelector(`[data-feld="${f.id}"]`);
    if (!n || !feld) return;
    n.textContent = text;
    n.hidden = !text;
    feld.classList.toggle('hat-fehler', !!text);
    feld.querySelectorAll('input, textarea').forEach((i) => {
      if (text) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid');
    });
  }

  function pruefen(felder) {
    let erster = null;
    felder.forEach((f) => {
      if (!sichtbar(f)) return;
      let fehler = '';
      const v = a[f.id];
      if (f.pflicht && (leer(v) || (typeof v === 'string' && !v.trim()))) {
        fehler = f.typ === 'einzel' ? 'Bitte wählen Sie eine Antwort.'
          : f.typ === 'zustimmung' ? 'Bitte bestätigen Sie das, damit ich Ihre Anfrage bearbeiten darf.'
          : 'Bitte füllen Sie dieses Feld aus.';
      } else if (f.typ === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) {
        fehler = 'Diese E-Mail-Adresse sieht unvollständig aus.';
      }
      fehlerSetzen(f, fehler);
      if (fehler && !erster) erster = f;
    });
    if (erster) {
      const n = halter.querySelector(`[data-feld="${erster.id}"]`);
      const ziel = n && (n.querySelector('input:not([type=hidden]), textarea') || n);
      n && n.scrollIntoView({ behavior: 'smooth', block: 'center' });
      ziel && setTimeout(() => ziel.focus({ preventScroll: true }), 250);
      return false;
    }
    return true;
  }

  /* ---------- Antworten als Text ---------- */

  function wertText(f) {
    const v = a[f.id];
    if (leer(v)) return '';
    const label = (w) => {
      if (w === SONST) return a[`${f.id}Sonst`] ? `Anderes: ${a[`${f.id}Sonst`]}` : 'Etwas anderes';
      const o = (f.optionen || []).find((x) => x.wert === w);
      return o ? o.label : w;
    };
    switch (f.typ) {
      case 'einzel': return label(v);
      case 'mehr': return v.map(label).join(', ');
      case 'seiten': return v.map((s) => (s.notiz ? `${s.name} – ${s.notiz}` : s.name));
      case 'zustimmung': return 'Ja';
      case 'datum': return datumDe(v);
      default: return String(v).trim();
    }
  }

  function zusammenfassung() {
    const bloecke = [];
    SCHRITTE.forEach((s, i) => {
      if (!s.felder) return;
      const zeilen = s.felder.filter(sichtbar).map((f) => ({ f, wert: wertText(f) })).filter((z) => !leer(z.wert));
      bloecke.push({ schritt: s, index: i, zeilen });
    });
    return bloecke;
  }

  function alsMarkdown() {
    const titel = `Projektanfrage${a.name ? ' – ' + a.name : ''}${a.organisation ? ' (' + a.organisation + ')' : ''}`;
    const jetzt = new Date();
    const zeilen = [`# ${titel}`, '', `Erstellt am ${jetzt.toLocaleDateString('de-DE')} um ${jetzt.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`, ''];
    zusammenfassung().forEach(({ schritt, zeilen: z }) => {
      if (!z.length) return;
      zeilen.push(`## ${schritt.titel}`, '');
      z.forEach(({ f, wert }) => {
        if (Array.isArray(wert)) {
          zeilen.push(`**${f.label}**`);
          wert.forEach((w) => zeilen.push(`- ${w}`));
        } else if (wert.includes('\n')) {
          zeilen.push(`**${f.label}**`, wert);
        } else {
          zeilen.push(`**${f.label}:** ${wert}`);
        }
        zeilen.push('');
      });
    });
    return zeilen.join('\n').trim() + '\n';
  }

  function betreff() {
    return `Projektanfrage${a.organisation ? ' ' + a.organisation : a.name ? ' ' + a.name : ''}`;
  }

  /* ---------- Übersicht ---------- */

  const ZUSTIMMUNG = { id: 'einverstanden', typ: 'zustimmung', pflicht: true };

  function uebersichtBauen() {
    const teile = [];
    zusammenfassung().forEach(({ schritt, index, zeilen }) => {
      const dl = el('dl', { class: 'antworten' });
      if (!zeilen.length) dl.append(el('div', { class: 'antwort antwort--leer' }, el('dd', null, 'Noch keine Angaben.')));
      zeilen.forEach(({ f, wert }) => {
        dl.append(el('div', { class: 'antwort' },
          el('dt', null, f.label),
          el('dd', null, Array.isArray(wert) ? el('ul', null, wert.map((w) => el('li', null, w))) : wert)));
      });
      teile.push(el('section', { class: 'block' },
        el('div', { class: 'block__kopf' },
          el('h2', { class: 'block__titel' }, schritt.titel),
          el('button', { type: 'button', class: 'knopf knopf--text', onclick: () => gehe(index), 'aria-label': `${schritt.titel} ändern` }, 'Ändern')),
        dl));
    });

    const anhang = C.datenschutzUrl
      ? [' Mehr dazu in der ', el('a', { href: C.datenschutzUrl, target: '_blank', rel: 'noopener' }, 'Datenschutzerklärung'), '.']
      : [];
    const zustimmung = feldZustimmung({ ...ZUSTIMMUNG, label: 'Ich bin einverstanden, dass meine Angaben zur Bearbeitung dieser Anfrage gespeichert und verwendet werden.', anhang });

    const meldung = el('p', { class: 'meldung', id: 'meldung', role: 'status', hidden: true });

    const aktionen = el('div', { class: 'aktionen' },
      el('button', { type: 'button', class: 'knopf knopf--haupt knopf--gross', id: 'senden', onclick: senden }, 'Anfrage senden'),
      el('div', { class: 'aktionen__neben' },
        el('button', { type: 'button', class: 'knopf knopf--leise knopf--klein', onclick: kopieren }, 'Text kopieren'),
        el('button', { type: 'button', class: 'knopf knopf--leise knopf--klein', onclick: herunterladen }, 'Als Datei speichern'),
        el('button', { type: 'button', class: 'knopf knopf--leise knopf--klein', onclick: () => window.print() }, 'Drucken')));

    return [...teile, el('div', { class: 'abschluss' }, zustimmung, aktionen, meldung)];
  }

  function melden(text, art = '') {
    const m = $('#meldung');
    if (!m) return;
    m.className = 'meldung' + (art ? ` meldung--${art}` : '');
    m.replaceChildren(...[].concat(text));
    m.hidden = false;
  }

  async function kopieren() {
    const text = alsMarkdown();
    try {
      await navigator.clipboard.writeText(text);
      melden('Der Text liegt in der Zwischenablage.');
    } catch (e) {
      const t = el('textarea', { class: 'unsichtbar' });
      t.value = text;
      document.body.append(t);
      t.select();
      const ok = document.execCommand && document.execCommand('copy');
      t.remove();
      melden(ok ? 'Der Text liegt in der Zwischenablage.' : 'Kopieren hat nicht geklappt – bitte „Als Datei speichern“ nutzen.', ok ? '' : 'fehler');
    }
  }

  function herunterladen() {
    const blob = new Blob([alsMarkdown()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const name = (a.organisation || a.name || 'anfrage').toLowerCase().normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') || 'anfrage';
    const link = el('a', { href: url, download: `projektanfrage-${name}.md` });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    melden('Die Datei wurde gespeichert.');
  }

  function mailtoLink(body) {
    return `mailto:${C.empfaenger || ''}?subject=${encodeURIComponent(betreff())}&body=${encodeURIComponent(body)}`;
  }

  async function senden() {
    if (!pruefen([ZUSTIMMUNG])) return;
    const pflichtFehlt = SCHRITTE.findIndex((s) => (s.felder || []).some((f) => sichtbar(f) && f.pflicht && leer(a[f.id])));
    if (pflichtFehlt >= 0) {
      melden(['Im Abschnitt „', SCHRITTE[pflichtFehlt].titel, '“ fehlt noch eine Angabe. ',
        el('button', { type: 'button', class: 'knopf knopf--text', onclick: () => gehe(pflichtFehlt, true) }, 'Dorthin wechseln')], 'fehler');
      return;
    }
    const text = alsMarkdown();

    if (C.endpunkt) {
      const knopf = $('#senden');
      knopf.disabled = true;
      knopf.textContent = 'Wird gesendet …';
      try {
        const antwort = await fetch(C.endpunkt, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ betreff: betreff(), text, antworten: a, gesendet: new Date().toISOString() })
        });
        if (!antwort.ok) throw new Error(antwort.status);
        dankeZeigen(true);
        return;
      } catch (e) {
        knopf.disabled = false;
        knopf.textContent = 'Anfrage senden';
        melden(['Das Senden hat gerade nicht geklappt. ',
          el('a', { href: mailtoLink(text) }, 'Stattdessen per E-Mail-Programm senden'), '.'], 'fehler');
        return;
      }
    }

    window.location.href = mailtoLink(text);
    melden(['Ihr E-Mail-Programm sollte sich jetzt mit der fertigen Anfrage öffnen – dort nur noch auf Senden tippen. Falls nichts passiert: Text kopieren und ',
      el('a', { href: `mailto:${C.empfaenger || ''}?subject=${encodeURIComponent(betreff())}` }, 'in eine neue E-Mail einfügen'), '.']);
  }

  function dankeZeigen(gesendet) {
    fertig = true;
    try { localStorage.removeItem(SPEICHER); } catch (e) { /* egal */ }
    halter.replaceChildren(el('section', { class: 'schritt schritt--start rein' },
      el('h1', { class: 'schritt__titel', tabindex: '-1' }, 'Vielen Dank!'),
      el('p', { class: 'schritt__text' }, gesendet
        ? 'Ihre Anfrage ist angekommen. Ich sehe sie mir in Ruhe an und melde mich in den nächsten Tagen bei Ihnen.'
        : 'Ich melde mich in den nächsten Tagen bei Ihnen.')));
    steuerung.hidden = true;
    pfadZeichnen();
    $('.schritt__titel', halter).focus();
  }

  /* ---------- Schritt zeichnen ---------- */

  function zeichnen(fokus) {
    const s = SCHRITTE[pos];
    const kopf = s.start
      ? [el('h1', { class: 'schritt__titel schritt__titel--gross', tabindex: '-1' }, s.ueberschrift || s.titel),
         s.text ? el('p', { class: 'schritt__text' }, s.text) : null,
         s.hinweis ? el('p', { class: 'schritt__hinweis' }, s.hinweis) : null]
      : [el('h1', { class: 'schritt__titel', tabindex: '-1' }, s.uebersicht ? 'Alles auf einen Blick' : s.titel),
         el('p', { class: 'schritt__text' }, s.uebersicht ? 'Prüfen Sie Ihre Angaben und schicken Sie die Anfrage ab.' : s.text)];

    const inhalt = s.uebersicht ? uebersichtBauen() : (s.felder || []).map(feldBauen);
    const box = el('section', { class: `schritt rein${s.start ? ' schritt--start' : ''}${s.uebersicht ? ' schritt--uebersicht' : ''}`, 'data-schritt': s.id },
      ...kopf, el('div', { class: 'felder' }, ...inhalt));
    halter.replaceChildren(box);
    sichtbarkeitAktualisieren();

    knopfZurueck.hidden = pos === 0;
    knopfWeiter.hidden = !!s.uebersicht;
    knopfWeiter.textContent = s.start ? (weitester > 0 ? 'Weiter, wo ich war' : 'Los geht’s') : pos === SCHRITTE.length - 2 ? 'Zur Übersicht' : 'Weiter';
    steuerung.classList.toggle('steuerung--start', !!s.start);
    steuerung.hidden = false;
    pfadZeichnen();

    if (fokus) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      $('.schritt__titel', box).focus({ preventScroll: true });
    }
  }

  function gehe(i, zuFehler) {
    pos = Math.max(0, Math.min(i, SCHRITTE.length - 1));
    weitester = Math.max(weitester, pos);
    speichern();
    zeichnen(true);
    if (zuFehler) pruefen(SCHRITTE[pos].felder || []);
  }

  /* ---------- Ereignisse ---------- */

  $('#bogen').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = SCHRITTE[pos];
    if (s.start && weitester > 0) { gehe(weitester); return; }
    if (s.felder && !pruefen(s.felder)) return;
    gehe(pos + 1);
  });
  knopfZurueck.addEventListener('click', () => gehe(pos - 1));

  $('#neu').addEventListener('click', () => {
    if (!window.confirm('Alle Eingaben löschen und von vorn beginnen?')) return;
    a = {}; pos = 0; weitester = 0; fertig = false;
    try { localStorage.removeItem(SPEICHER); } catch (e) { /* egal */ }
    steuerung.hidden = false;
    zeichnen(true);
  });

  einrichten();
  laden();
  zeichnen(false);
})();
