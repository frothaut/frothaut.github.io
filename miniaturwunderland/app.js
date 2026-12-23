/* Kalender 2027. Antworten liegen als verschlüsselte Dateien in miniaturwunderland/antworten.
   Link für Gäste:  /miniaturwunderland#k=GITHUB-TOKEN   (Schreibrecht auf dieses Repo, wie bei guess_who_upload)
   Link für Filip:  /miniaturwunderland#leitstand=PRIVATER-SCHLUESSEL   (zum Löschen zusätzlich &k=GITHUB-TOKEN)
   Hier steht nur der öffentliche Schlüssel: damit kann man Antworten verschließen, aber nicht lesen. */
const REPO = 'frothaut/frothaut.github.io', ZWEIG = 'main', ORDNER = 'miniaturwunderland/antworten';
const OEFFENTLICH = { kty: 'EC', crv: 'P-256', x: '-1U4OzR5-xJj1nG51YU0ISvKran4RV-YcLKGK5JWahU', y: '4AALdMvXKv6xDNcd7y938I7W4bUHAz7FYggom9w_8GQ' };

const $ = id => document.getElementById(id);
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const FEIERTAGE = {
  '2027-05-01': 'Tag der Arbeit', '2027-05-06': 'Christi Himmelfahrt', '2027-05-17': 'Pfingstmontag',
  '2027-10-03': 'Tag der Deutschen Einheit', '2027-10-31': 'Reformationstag',
  '2027-12-25': '1. Weihnachtstag', '2027-12-26': '2. Weihnachtstag',
};
const ERSTER = '2027-04-01', LETZTER = '2027-12-31';
// Tag und Nacht für das Mauerwerk der neun Häuser
const ZIEGEL = [['#9c3f2e', '#56262a'], ['#b0553a', '#633029'], ['#87352c', '#4a2129'], ['#a84a31', '#5e2a29'], ['#8f3a2a', '#4f2328'],
  ['#b4603f', '#66332b'], ['#94402f', '#52252a'], ['#a5452f', '#5b2829'], ['#82312a', '#471f28']];

// ---- Datum (alles in UTC, damit die Sommerzeit nicht dazwischenfunkt) ----
const DAUER = 864e5;
const zuZeit = iso => Date.parse(iso + 'T00:00:00Z');
const zuIso = ms => new Date(ms).toISOString().slice(0, 10);
const plus = (iso, n) => zuIso(zuZeit(iso) + n * DAUER);
const wochentag = iso => (new Date(zuZeit(iso)).getUTCDay() + 6) % 7; // 0 = Montag
const montag = iso => plus(iso, -wochentag(iso));
const kw = mo => { // ISO-Woche: das Jahr des Donnerstags zählt
  const do_ = zuZeit(mo) + 3 * DAUER;
  return 1 + Math.floor((do_ - Date.UTC(new Date(do_).getUTCFullYear(), 0, 1)) / DAUER / 7);
};
const teile = iso => ({ t: +iso.slice(8), m: +iso.slice(5, 7) });
const heute = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
const waehlbar = iso => iso >= ERSTER && iso <= LETZTER && iso >= heute;
const langerTag = iso => `${TAGE[wochentag(iso)]}, ${teile(iso).t}. ${MONATE[teile(iso).m - 1]}`;
const zahlTage = n => n === 1 ? '1 Tag' : `${n} Tage`;

function bereiche(liste) { // sortierte Tage zu zusammenhängenden Zeiträumen
  const r = [];
  for (const d of liste) {
    const letzter = r[r.length - 1];
    if (letzter && plus(letzter.bis, 1) === d) { letzter.bis = d; letzter.n++; } else r.push({ von: d, bis: d, n: 1 });
  }
  return r;
}
function bereichText({ von, bis }) {
  const a = teile(von), b = teile(bis), k = m => MONATE[m - 1];
  if (von === bis) return `${a.t}. ${k(a.m)}`;
  return a.m === b.m ? `${a.t}. bis ${b.t}. ${k(b.m)}` : `${a.t}. ${k(a.m)} bis ${b.t}. ${k(b.m)}`;
}

// ---- Speicher im Browser ----
const lager = {
  lies(k) { try { return localStorage.getItem(k); } catch { return null; } },
  leg(k, v) { try { localStorage.setItem(k, v); } catch { /* privater Modus */ } },
};
const stand = Object.assign({ geheim: null, name: '', notiz: '', tage: [], gesichert: null },
  (() => { try { return JSON.parse(lager.lies('mw27')) || {}; } catch { return {}; } })());
const auswahl = new Set((Array.isArray(stand.tage) ? stand.tage : []).filter(waehlbar));
const sortiert = () => [...auswahl].sort();
const merke = () => { stand.tage = sortiert(); lager.leg('mw27', JSON.stringify(stand)); };

// ---- Schlüssel aus dem Link ----
const imLink = new URLSearchParams(location.hash.slice(1));
const schluessel = imLink.get('leitstand');
const imLeitstand = !!schluessel;
const token = imLink.get('k') || lager.lies('mw27_k') || '';
if (imLink.get('k')) lager.leg('mw27_k', token); // damit die Seite später auch ohne langen Link geht
addEventListener('hashchange', () => location.reload());

// ---- Verschlüsselung: Einmalschlüssel (ECDH P-256), daraus AES-GCM ----
const zuB64 = bytes => { let s = ''; for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b); return btoa(s); };
const vonB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const EC = { name: 'ECDH', namedCurve: 'P-256' };
async function aesKey(oeffentlich, privat, zweck) {
  const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: oeffentlich }, privat, 256);
  const roh = await crypto.subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: new TextEncoder().encode('mw27') },
    roh, { name: 'AES-GCM', length: 256 }, false, [zweck]);
}
async function verschliesse(daten) {
  const ziel = await crypto.subtle.importKey('jwk', OEFFENTLICH, EC, false, []);
  const einmal = await crypto.subtle.generateKey(EC, false, ['deriveBits']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  // Auf feste Länge auffüllen, damit die Dateigröße nicht verrät, wie viele Tage es sind
  const klar = new TextEncoder().encode(JSON.stringify(daten).padEnd(6000));
  const geheim = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(ziel, einmal.privateKey, 'encrypt'), klar);
  return JSON.stringify({ v: 1, e: zuB64(await crypto.subtle.exportKey('raw', einmal.publicKey)), iv: zuB64(iv), d: zuB64(geheim) });
}
async function oeffne(text, privat) {
  const p = JSON.parse(text);
  const e = await crypto.subtle.importKey('raw', vonB64(p.e), EC, false, []);
  const klar = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: vonB64(p.iv) }, await aesKey(e, privat, 'decrypt'), vonB64(p.d));
  return JSON.parse(new TextDecoder().decode(klar));
}

// ---- GitHub ----
async function github(pfad, { methode = 'GET', daten, mitToken = true } = {}) {
  const kopf = { Accept: 'application/vnd.github+json' };
  if (mitToken && token) kopf.Authorization = 'Bearer ' + token;
  try {
    return await fetch('https://api.github.com/repos/' + REPO + '/' + pfad,
      { method: methode, headers: kopf, cache: 'no-store', body: daten && JSON.stringify(daten) });
  } catch { throw new Error('netz'); }
}
const pruefe = a => {
  if (a.ok) return a;
  throw new Error(a.status === 401 || (a.status === 403 && a.headers.get('x-ratelimit-remaining') !== '0') ? 'token' : a.status === 403 || a.status === 429 ? 'limit' : 'server');
};
// inhalt = null löscht die Datei. Bei gleichzeitigen Commits (409/422) mit frischem Stand noch einmal.
async function schreibe(id, inhalt) {
  const pfad = 'contents/' + ORDNER + '/' + id + '.json';
  for (let versuch = 0; ; versuch++) {
    const da = await github(pfad + '?ref=' + ZWEIG);
    const sha = da.status === 404 ? undefined : (await pruefe(da).json()).sha;
    if (inhalt === null && !sha) return;
    const a = await github(pfad, inhalt === null
      ? { methode: 'DELETE', daten: { message: 'miniaturwunderland: Antwort entfernt', sha, branch: ZWEIG } }
      : { methode: 'PUT', daten: { message: 'miniaturwunderland: Antwort', content: btoa(inhalt), sha, branch: ZWEIG } });
    if ((a.status === 409 || a.status === 422) && versuch < 3) { await new Promise(r => setTimeout(r, 400 * (versuch + 1))); continue; }
    if (a.status === 404) throw new Error('token'); // GitHub meldet fehlendes Schreibrecht als 404
    pruefe(a);
    return;
  }
}
async function liesAlle() {
  let privat;
  try { privat = await crypto.subtle.importKey('jwk', { ...OEFFENTLICH, d: schluessel }, EC, false, ['deriveBits']); }
  catch { throw new Error('schluessel'); }
  // Über den festen Commit lesen, sonst liefert der Zwischenspeicher bis zu fünf Minuten alte Dateien
  const commit = (await pruefe(await github('commits/' + ZWEIG)).json()).sha;
  const liste = await github('contents/' + ORDNER + '?ref=' + commit);
  if (liste.status === 404) return [];
  const dateien = (await pruefe(liste).json()).filter(d => /^[0-9a-f-]{36}\.json$/.test(d.name));
  const alle = await Promise.all(dateien.map(async d => {
    let text;
    try { text = await pruefe(await fetch('https://raw.githubusercontent.com/' + REPO + '/' + commit + '/' + ORDNER + '/' + d.name)).text(); }
    catch { throw new Error('netz'); }
    try {
      const a = await oeffne(text, privat);
      const tage = [...new Set(a.tage)].filter(t => t >= ERSTER && t <= LETZTER && fenster.has(t)).sort();
      return { id: d.name.slice(0, -5), name: String(a.name).slice(0, 40), notiz: String(a.notiz || '').slice(0, 300), tage, geaendert_am: a.zeit };
    } catch { return null; }
  }));
  const lesbar = alle.filter(Boolean);
  if (alle.length && !lesbar.length) throw new Error('schluessel');
  unlesbar = alle.length - lesbar.length;
  return lesbar.sort((a, b) => a.name.localeCompare(b.name, 'de'));
}
const FEHLER = {
  netz: 'Keine Verbindung.',
  server: 'Das hat gerade nicht geklappt.',
  limit: 'GitHub nimmt gerade keine weiteren Anfragen an, in einer Stunde geht es wieder.',
  token: 'Der Schlüssel im Link fehlt oder ist abgelaufen. Frag Filip nach einem neuen Link.',
  schluessel: 'Der Leitstand-Schlüssel im Link stimmt nicht.',
};

// ---- Häuser bauen ----
const fenster = new Map(); // iso -> Knopf
const luken = [];          // { knopf, tage }

function baue() {
  const strasse = $('speicher');
  for (let m = 4; m <= 12; m++) {
    const i = m - 4, erster = `2027-${String(m).padStart(2, '0')}-01`;
    const haus = document.createElement('section');
    haus.className = 'haus';
    haus.setAttribute('aria-labelledby', 'm' + m);
    haus.style.setProperty('--ziegel-tag', ZIEGEL[i][0]);
    haus.style.setProperty('--ziegel-nacht', ZIEGEL[i][1]);
    haus.innerHTML = Szenen.giebel((i + Math.floor(i / 3)) % 3) + `<h2 id="m${m}">${MONATE[m - 1]}</h2>`;

    const fassade = document.createElement('div');
    fassade.className = 'fassade';
    fassade.innerHTML = '<div class="boden wochentage" aria-hidden="true"><span>KW</span><span>Mo</span><span>Di</span><span>Mi</span><span>Do</span><span>Fr</span><span>Sa</span><span>So</span></div>';
    for (let mo = montag(erster); mo.slice(0, 7) <= erster.slice(0, 7); mo = plus(mo, 7)) {
      const boden = document.createElement('div');
      boden.className = 'boden';
      const woche = [...Array(7).keys()].map(n => plus(mo, n));
      const luke = document.createElement(imLeitstand ? 'span' : 'button');
      luke.className = 'luke';
      luke.textContent = kw(mo);
      if (imLeitstand) { luke.style.cssText = 'display:grid;place-items:center'; }
      else {
        const offen = woche.filter(waehlbar);
        luke.type = 'button'; luke.tabIndex = -1;
        luke.setAttribute('aria-label', `Ganze Woche ${kw(mo)} ab ${teile(offen[0] || mo).t}. ${MONATE[teile(offen[0] || mo).m - 1]}`);
        luke.disabled = !offen.length;
        luke.dataset.luke = luken.length;
        luken.push({ knopf: luke, tage: offen });
      }
      boden.append(luke);
      for (const iso of woche) {
        if (teile(iso).m !== m) { const b = document.createElement('span'); b.className = 'blind'; boden.append(b); continue; }
        const f = document.createElement('button');
        f.type = 'button';
        f.className = 'fenster' + (wochentag(iso) > 4 ? ' we' : '') + (FEIERTAGE[iso] ? ' feiertag' : '');
        f.textContent = teile(iso).t;
        f.dataset.tag = iso;
        f.tabIndex = -1;
        f.disabled = !imLeitstand && !waehlbar(iso);
        f.setAttribute('aria-label', langerTag(iso) + (FEIERTAGE[iso] ? `, ${FEIERTAGE[iso]}` : ''));
        if (FEIERTAGE[iso]) f.title = FEIERTAGE[iso];
        fenster.set(iso, f);
        boden.append(f);
      }
      fassade.append(boden);
    }
    haus.append(fassade);
    haus.insertAdjacentHTML('beforeend', Szenen.kai(m));
    strasse.append(haus);
  }
  // Je ein Tab-Stopp für Tage und Luken, der Rest geht mit den Pfeiltasten
  const start = [...fenster.values()].find(f => !f.disabled);
  if (start) start.tabIndex = 0;
  const l = luken.find(l => !l.knopf.disabled);
  if (l) l.knopf.tabIndex = 0;
}

function wandere(von, zu) {
  if (!zu || zu.disabled) return;
  von.tabIndex = -1; zu.tabIndex = 0; zu.focus();
}
$('speicher').addEventListener('keydown', e => {
  const tag = e.target.dataset.tag, luke = e.target.dataset.luke;
  if (tag) {
    const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (n) { e.preventDefault(); wandere(e.target, fenster.get(plus(tag, n))); }
  } else if (luke) {
    const n = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (n) { e.preventDefault(); wandere(e.target, luken[+luke + n]?.knopf); }
  }
});

// ---- Auswählen ----
function zeichneAuswahl() {
  for (const [iso, f] of fenster) {
    const an = auswahl.has(iso);
    f.classList.toggle('an', an);
    f.setAttribute('aria-pressed', an);
  }
  for (const { knopf, tage } of luken) {
    const n = tage.filter(t => auswahl.has(t)).length;
    knopf.setAttribute('aria-pressed', n === 0 ? 'false' : n === tage.length ? 'true' : 'mixed');
  }
  zeichneZug();
}
const istGesichert = () => stand.gesichert !== null && stand.gesichert === sortiert().join();

function zeichneZug() {
  const liste = sortiert(), zug = $('zug'), knopf = $('speichernOeffnen');
  zug.innerHTML = '';
  // Lok fährt nach rechts, also hängen die Wagen links davon
  bereiche(liste).forEach((b, i) => {
    const w = document.createElement('div');
    const farbe = i % Szenen.wagenFarben.length;
    w.className = 'wagen' + (farbe === 2 ? ' hell' : '');
    w.style.setProperty('--farbe', Szenen.wagenFarben[farbe]);
    w.append(bereichText(b));
    const x = document.createElement('button');
    x.type = 'button'; x.textContent = '×';
    x.setAttribute('aria-label', `${bereichText(b)} entfernen`);
    x.onclick = () => { for (let d = b.von; d <= b.bis; d = plus(d, 1)) auswahl.delete(d); geaendert(); knopf.focus({ preventScroll: true }); };
    w.append(x);
    zug.append(w);
  });
  const lok = document.createElement('div');
  lok.className = 'lok';
  lok.innerHTML = Szenen.lok + `<b>${zahlTage(liste.length)}</b>`;
  zug.append(lok);
  if (!liste.length) zug.insertAdjacentHTML('beforeend', '<p class="leer">Such dir Tage aus, dann hängen hier Wagen dran.</p>');

  zug.parentElement.scrollLeft = zug.scrollWidth;

  const fertig = istGesichert();
  knopf.disabled = !liste.length && !stand.gesichert;
  knopf.textContent = fertig ? 'Gespeichert' : 'Speichern';
  knopf.classList.toggle('fertig', fertig);
}
function geaendert() { merke(); zeichneAuswahl(); }
const setze = (tage, an) => { for (const t of tage) if (waehlbar(t)) an ? auswahl.add(t) : auswahl.delete(t); };

let ziehen = null, mausKlick = false;
if (!imLeitstand) {
  const strasse = $('speicher');
  // Maus: drücken und über Tage ziehen. Touch und Tastatur: normaler Klick, damit Scrollen frei bleibt.
  strasse.addEventListener('pointerdown', e => {
    const f = e.target.closest('[data-tag]');
    mausKlick = false;
    if (e.pointerType !== 'mouse' || e.button !== 0 || !f || f.disabled) return;
    mausKlick = true;
    ziehen = { von: f.dataset.tag, an: !auswahl.has(f.dataset.tag), vorher: new Set(auswahl) };
    setze([ziehen.von], ziehen.an);
    zeichneAuswahl();
  });
  strasse.addEventListener('pointerover', e => {
    const f = ziehen && e.target.closest('[data-tag]');
    if (!f) return;
    auswahl.clear(); ziehen.vorher.forEach(t => auswahl.add(t));
    const [a, b] = [ziehen.von, f.dataset.tag].sort();
    for (let d = a; d <= b; d = plus(d, 1)) setze([d], ziehen.an);
    zeichneAuswahl();
  });
  const ende = () => { if (ziehen) { ziehen = null; geaendert(); } };
  addEventListener('pointerup', ende);
  addEventListener('pointercancel', ende);

  strasse.addEventListener('click', e => {
    const f = e.target.closest('[data-tag]'), l = e.target.closest('[data-luke]');
    if (f && !(mausKlick && e.detail > 0)) { setze([f.dataset.tag], !auswahl.has(f.dataset.tag)); geaendert(); }
    if (l) {
      const { tage } = luken[+l.dataset.luke];
      setze(tage, !tage.every(t => auswahl.has(t)));
      geaendert();
    }
    mausKlick = false;
  });
}

// ---- Tag und Nacht ----
function setzeLicht(l, merken) {
  document.documentElement.dataset.licht = l;
  $('lichtText').textContent = l === 'nacht' ? 'Tag machen' : 'Nacht machen';
  if (merken) lager.leg('mw27_licht', l);
}
$('licht').addEventListener('click', () => setzeLicht(document.documentElement.dataset.licht === 'nacht' ? 'tag' : 'nacht', true));

// ---- Fahrkarte ----
const karte = $('fahrkarte');
let abfahren = false;

$('speichernOeffnen').addEventListener('click', () => {
  const liste = sortiert();
  $('fkEingabe').hidden = false; $('fkFertig').hidden = true;
  $('fkFehler').textContent = '';
  $('fkTage').textContent = liste.length
    ? `${zahlTage(liste.length)}: ${bereiche(liste).map(bereichText).join(', ')}`
    : 'Gerade ist kein Tag ausgewählt.';
  $('name').value = stand.name; $('notiz').value = stand.notiz;
  $('senden').disabled = !liste.length;
  $('loeschen').hidden = !stand.gesichert;
  karte.showModal();
});
karte.addEventListener('click', e => { if (e.target === karte || e.target.closest('[data-zu]')) karte.close(); });
karte.addEventListener('close', () => {
  if (!abfahren) return;
  abfahren = false;
  const zug = $('zug');
  zug.classList.add('abfahrt');
  zug.addEventListener('animationend', () => zug.classList.remove('abfahrt'), { once: true });
});

$('formular').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('name').value.trim(), notiz = $('notiz').value.trim(), tage = sortiert();
  if (!name) { $('fkFehler').textContent = 'Trag noch deinen Namen ein.'; $('name').focus(); return; }
  if (!tage.length) return;
  const knopf = $('senden');
  knopf.disabled = true; knopf.textContent = 'Speichert …'; $('fkFehler').textContent = '';
  stand.geheim = stand.geheim || crypto.randomUUID();
  stand.name = name; stand.notiz = notiz;
  merke(); // Geheimnis vor dem Absenden sichern, sonst gäbe es bei Abbruch einen Doppeleintrag
  try {
    await schreibe(stand.geheim, await verschliesse({ name, notiz, tage, zeit: new Date().toISOString() }));
    stand.gesichert = tage.join();
    merke(); zeichneZug();
    $('fkDanke').textContent = `Danke, ${name}! Deine ${tage.length === 1 ? 'Auswahl ist' : tage.length + ' Tage sind'} angekommen.`;
    $('fkEingabe').hidden = true; $('fkFertig').hidden = false;
    $('fkFertig').querySelector('button').focus();
    setzeLicht('nacht', false); // Es wird Nacht im Speicher, alle Fenster leuchten
    abfahren = true;
  } catch (err) {
    $('fkFehler').textContent = `${FEHLER[err.message] || FEHLER.server} Deine Auswahl bleibt in diesem Browser, versuch es gleich noch einmal.`;
  } finally { knopf.disabled = false; knopf.textContent = 'Termine speichern'; }
});

$('loeschen').addEventListener('click', async () => {
  if (!confirm('Deinen gespeicherten Eintrag wirklich löschen?')) return;
  try {
    await schreibe(stand.geheim, null);
    Object.assign(stand, { geheim: null, name: '', notiz: '', gesichert: null });
    auswahl.clear(); geaendert(); karte.close();
  } catch (err) { $('fkFehler').textContent = `${FEHLER[err.message] || FEHLER.server} Der Eintrag ist noch da.`; }
});

// ---- Leitstand ----
let antworten = [], unlesbar = 0, stumm = new Set(), offenerTag = null;

async function ladeLeitstand() {
  const tafel = $('leitstand');
  tafel.hidden = false;
  try { antworten = await liesAlle(); }
  catch (err) { tafel.innerHTML = `<h2>Kein Bild</h2><p class="ls-info">${FEHLER[err.message] || FEHLER.server}</p>`; return; }
  zeichneLeitstand();
}

const el = (art, klasse, text) => { const n = document.createElement(art); if (klasse) n.className = klasse; if (text != null) n.textContent = text; return n; };

function zeichneLeitstand() {
  const aktiv = antworten.filter(a => !stumm.has(a.id));
  const wer = new Map([...fenster.keys()].map(t => [t, aktiv.filter(a => a.tage.includes(t))]));
  const spitze = Math.max(0, ...[...wer.values()].map(w => w.length));

  for (const [iso, f] of fenster) {
    const n = wer.get(iso).length, anteil = aktiv.length ? n / aktiv.length : 0;
    f.classList.toggle('an', n > 0);
    f.classList.toggle('alle', n > 0 && n === aktiv.length);
    f.classList.toggle('schwach', n > 0 && anteil < .5);
    f.classList.toggle('gewaehlt', iso === offenerTag);
    f.style.setProperty('--anteil', (.22 + anteil * .78).toFixed(2));
    f.innerHTML = teile(iso).t + (n ? `<small>${n}/${aktiv.length}</small>` : '');
  }

  const tafel = $('leitstand');
  tafel.innerHTML = '';
  const spalten = el('div', 'ls-spalten'), links = el('div'), rechts = el('div');
  links.append(el('h2', '', antworten.length === 1 ? '1 Antwort' : `${antworten.length} Antworten`));
  if (!antworten.length) links.append(el('p', 'ls-info', 'Noch hat niemand Tage gespeichert.'));
  if (unlesbar) links.append(el('p', 'ls-info', `Nicht entschlüsselbare Dateien: ${unlesbar}`));
  const leute = el('ul', 'leute');
  for (const a of antworten) {
    const li = el('li'), box = el('input'), label = el('label', '', a.name), weg = el('button', '', 'Löschen');
    box.type = 'checkbox'; box.id = 'p' + a.id; box.checked = !stumm.has(a.id); label.htmlFor = box.id;
    box.onchange = () => { box.checked ? stumm.delete(a.id) : stumm.add(a.id); zeichneLeitstand(); $(box.id).focus(); };
    weg.type = 'button'; weg.setAttribute('aria-label', `Eintrag von ${a.name} löschen`);
    weg.onclick = async () => {
      if (!confirm(`Eintrag von ${a.name} löschen?`)) return;
      try { await schreibe(a.id, null); await ladeLeitstand(); }
      catch (err) { alert(FEHLER[err.message] || FEHLER.server); }
    };
    li.append(box, label, ...(token ? [weg] : []), el('p', 'zeiten', bereiche(a.tage).map(bereichText).join(', ')));
    if (a.notiz) li.append(el('p', 'notiz', `„${a.notiz}“`));
    li.append(el('p', 'stand', `${zahlTage(a.tage.length)}, Stand ${new Date(a.geaendert_am).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}`));
    leute.append(li);
  }
  links.append(leute);

  if (spitze) {
    rechts.append(el('h2', '', spitze === aktiv.length
      ? (aktiv.length === 1 ? `Da kann ${aktiv[0].name}` : `Da können alle ${aktiv.length}`)
      : `Höchstens ${spitze} von ${aktiv.length} können`));
    const treffer = el('ul', 'treffer');
    bereiche([...wer].filter(([, w]) => w.length === spitze).map(([t]) => t))
      .sort((a, b) => b.n - a.n || (a.von < b.von ? -1 : 1)).slice(0, 6)
      .forEach(b => { const li = el('li', '', bereichText(b) + ' '); li.append(el('span', '', zahlTage(b.n))); treffer.append(li); });
    rechts.append(treffer);
  }
  spalten.append(links, rechts);
  const neu = el('button', 'ls-neu', 'Neu laden');
  neu.type = 'button'; neu.onclick = ladeLeitstand;
  tafel.append(spalten, neu);

  const zug = $('zug');
  zug.innerHTML = '';
  if (offenerTag) {
    const ja = wer.get(offenerTag).map(a => a.name), nein = aktiv.map(a => a.name).filter(n => !ja.includes(n));
    zug.append(el('p', 'tagesinfo', `${langerTag(offenerTag)}: ${ja.length ? ja.join(', ') + (ja.length === 1 ? ' kann' : ' können') : 'niemand kann'}${ja.length && nein.length ? `, nicht dabei: ${nein.join(', ')}` : ''}.`));
  } else zug.append(el('p', 'tagesinfo', 'Klick auf ein Fenster, um zu sehen, wer an dem Tag kann.'));
}

// ---- Los ----
$('panorama').innerHTML = Szenen.panorama();
$('bau').innerHTML = Szenen.bau;
setzeLicht(document.documentElement.dataset.licht, false);
baue();
if (imLeitstand) {
  document.body.classList.add('im-leitstand');
  document.title = 'Leitstand 2027';
  $('titel').textContent = 'Leitstand 2027';
  $('untertitel').textContent = 'Je heller ein Fenster, desto mehr Leute können an dem Tag.';
  $('legende').hidden = true;
  $('speichernOeffnen').hidden = true;
  $('speicher').addEventListener('click', e => {
    const f = e.target.closest('[data-tag]');
    if (f) { offenerTag = f.dataset.tag; zeichneLeitstand(); }
  });
  ladeLeitstand();
} else {
  $('ohneSchluessel').hidden = !!token;
  zeichneAuswahl();
}
