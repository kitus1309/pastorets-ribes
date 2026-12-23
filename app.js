// Pastorets de Ribes · prototip
// Tot es desa al navegador (localStorage). Les dades són inventades.
// Quan es connecti, les dades vindran del servidor i es sincronitzaran amb els fulls de Google.

const CLAU = 'pastorets-prototip-v4';
const MINIM = 40; // % d'assistència per sortir per la festa major

const $ = s => document.querySelector(s);
const nuvolActiu = () => typeof NUVOL !== 'undefined' && NUVOL.actiu;
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const maj = s => s.charAt(0).toUpperCase() + s.slice(1);
const dia = d => maj(new Date(d).toLocaleDateString('ca-ES', { weekday: 'long', day: 'numeric', month: 'long' }));
const hora = d => new Date(d).toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit' });
const diaHora = d => `${dia(d)}, ${hora(d)}`;
const mesCurt = d => new Date(d).toLocaleDateString('ca-ES', { month: 'short' }).replace(/^de |^d’|^d'|\.$/g, '').slice(0, 3);
const euros = n => n.toLocaleString('ca-ES', { style: 'currency', currency: 'EUR' });

// ---------- Icones ----------
const P = {
  inici: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
  assajos: '<rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="m9 15 2 2 4-4"/>',
  assistencia: '<path d="M3 20h18"/><rect x="5" y="11" width="3" height="6" rx="1"/><rect x="10.5" y="6" width="3" height="11" rx="1"/><rect x="16" y="9" width="3" height="8" rx="1"/>',
  quotes: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10.5h18M16 15h2"/><path d="M6 6V5.5A2.5 2.5 0 0 1 8.5 3H17"/>',
  mes: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  lloc: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  campana: '<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  no: '<path d="M6 6l12 12M18 6 6 18"/>',
  mes1: '<path d="M12 5v14M5 12h14"/>',
  camisa: '<path d="M8 3 3 6l2 5 3-1.5V21h8V9.5l3 1.5 2-5-5-3a4 4 0 0 1-8 0Z"/>',
  doc: '<path d="M7 3h7l5 5v13H7Z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>',
  mobil: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  compartir: '<path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>',
  rellotge: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
  text: '<path d="M5 6h14M5 12h14M5 18h9"/>',
  persones: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  pal: '<path d="M5 20 19 4"/><path d="m7.5 14.5 2 2M14.5 7.5l2 2"/>',
  cerca: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  paperera: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  llapis: '<path d="M4 20h4L19 9l-4-4L4 16Z"/>',
  obre: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>',
  arxiu: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10h14V9M10 13h4"/>',
  directe: '<circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M6.5 6.5a8 8 0 0 0 0 11M17.5 6.5a8 8 0 0 1 0 11"/>',
  taula: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  telefon: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
  correu: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  copia: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  avall: '<path d="m6 9 6 6 6-6"/>',
  vot: '<path d="M4 13h16v7H4z"/><path d="m8 13 4-9 6 3-3 6"/>',
  euro: '<path d="M17 6.5a7 7 0 1 0 0 11"/><path d="M4 10h9M4 14h9"/>',
  envia: '<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4Z"/>',
  foto: '<rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8 5l1.5-2h5L16 5"/>',
  llibre: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5Z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20"/>',
  cadenat: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

// ---------- Dades inicials (inventades) ----------
function dadesInicials() {
  const noms = ['Pol', 'Abril', 'Martina', 'Biel', 'Carla', 'Roc', 'Aina', 'Txell', 'Quim', 'Mar', 'Guillem', 'Ona', 'Pere', 'Bruna'];
  const persones = noms.map((n, i) => ({ id: 'p' + i, nom: n, cap: n === 'Txell' || n === 'Quim' }));
  const dates = ['2026-11-08T20:00', '2026-11-15T21:00', '2026-11-16T20:00', '2026-11-22T20:00', '2026-11-29T20:00', '2026-12-01T20:00', '2026-12-07T11:00'];
  const actes = dates.map((d, k) => ({
    id: 'e' + k, data: d, lloc: k === 6 ? 'Creu del terme' : 'Local de la colla', resposta: {},
    // Assistència inventada: uns quants queden per sota del 40 %.
    llista: Object.fromEntries(persones.map((p, i) => [p.id, ((i * 7 + k * 3) % 10) < (i % 5 === 4 ? 3 : 7)]))
  }));
  const v = ids => ids.map(i => 'p' + i);
  return {
    jo: 'p0',
    persones,
    actes,
    enquestes: [
      {
        id: 'v1', titol: 'Quan assagem aquest cap de setmana?', lloc: 'Local de la colla', multi: true, fins: '2026-12-11T23:59', tancada: false, de: 'p7',
        opcions: [
          { id: 'o1', data: '2026-12-12T19:00', vots: v([1, 2, 5]) },
          { id: 'o2', data: '2026-12-12T20:00', vots: v([1, 3, 4, 6, 9]) },
          { id: 'o3', data: '2026-12-13T12:00', vots: v([2, 7]) },
          { id: 'o4', data: '2026-12-13T19:00', vots: v([3, 4, 6, 7, 8, 10, 11]) },
          { id: 'o5', data: '2026-12-13T20:00', vots: v([4, 5, 7, 8, 9, 10, 11, 12, 13]) },
          { id: 'o6', text: 'No puc aquest cap de setmana 😢', vots: v([12]) }
        ]
      },
      {
        id: 'v2', titol: 'Sopar de Nadal de la colla: què fem?', multi: false, fins: '2026-12-14T22:00', tancada: false, de: 'p8',
        opcions: [
          { id: 's1', text: 'Pizzes al local', vots: v([1, 3, 9, 11]) },
          { id: 's2', text: 'Sopar a la plaça', vots: v([2, 5, 13]) },
          { id: 's3', text: 'Calçotada al gener', vots: v([6, 10]) },
          { id: 's4', text: 'No hi podré anar', vots: [] }
        ]
      }
    ],
    avisos: [
      { id: 'a1', de: 'p8', data: '2026-12-08T23:04', text: "Recordeu que cal un 40 % d'assistència per sortir per la festa major. Si cap opció de l'enquesta no us va bé, aviseu-nos i ens adaptem." },
      { id: 'a2', de: 'p7', data: '2026-12-05T10:30', text: "Als nous: la colla us dona la tela de l'armilla, els camals i el sarró. Teniu el protocol de vestuari a “Més”." }
    ],
    quotes: [
      { id: 'q0', titol: 'Samarretes noves', import: 12, estat: Object.fromEntries(Array.from({ length: 14 }, (_, i) => ['p' + i, 'confirmat'])) },
      { id: 'q1', titol: 'Quota de Sant Pere 2026', import: 10, estat: Object.fromEntries([1, 2, 3, 5, 7, 8, 9, 11, 12].map(i => ['p' + i, 'confirmat'])) },
      { id: 'q2', titol: 'Sopar de pizzes', import: 5, qui: ['p0', 'p1', 'p3', 'p5', 'p7', 'p8', 'p10', 'p12'], estat: { p1: 'confirmat', p3: 'pendent', p7: 'confirmat', p8: 'confirmat', p10: 'pendent' } }
    ],
    funcions: { enquestes: true, quotes: true, pals: true, avisos: true }, prefs: {}, justificacions: {}, faltes: [],
    edicions: {},
    filesNoves: {},
    pals: { p1: 1, p3: 2, p4: 1, p7: 1, p8: 2, p10: 1, p11: 1, p13: 1 }
  };
}

let E = carrega();
const formBuit = () => ({ titol: '', lloc: 'Local de la colla', fins: '', multi: true, opcions: [{ t: 'hora', v: '' }, { t: 'hora', v: '' }, { t: 'text', v: 'No puc' }] });
const quotaBuida = () => ({ titol: '', import: '10', tots: true, qui: [] });
const mesActual = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}`; };
const ui = { vista: 'inici', pestanya: 'llista', acte: null, dia: null, mes: mesActual(), qObertes: new Set(), form: formBuit(), avis: '', quota: quotaBuida(), formObert: false };

function carrega() {
  try { return JSON.parse(localStorage.getItem(CLAU)) || dadesInicials(); } catch { return dadesInicials(); }
}
function desa() {
  if (nuvolActiu()) { desaLocal(); puja(); return; }
  localStorage.setItem(CLAU, JSON.stringify(E));
}

// ---------- Ajudes ----------
// Cada temporada té la seva colla: a E.persones hi ha qui surt a la pestanya de la temporada actual;
// la resta (d'altres temporades) és a E.altres, perquè els noms de l'historial es continuïn veient.
// Ordre de la colla: els caps a dalt i, després, per ordre alfabètic.
// L'admin té els mateixos permisos que un cap (també és cap), però a l'app surt amb una altra etiqueta.
const ETIQUETA_ADMIN = 'Dev';
// El dev només el veuen com a dev ell mateix i els caps; per a la resta és un pastoret com qualsevol.
const esDev = x => !!x?.admin;
const capVisible = x => x?.id === E.jo ? !!jo()?.cap : !!x?.cap && (!esDev(x) || (!!jo()?.cap && !esDev(jo())));
const rol = x => !capVisible(x) ? '' : esDev(x) ? ETIQUETA_ADMIN : 'Cap';
const ordreColla = (a, b) => (capVisible(b) ? 1 : 0) - (capVisible(a) ? 1 : 0) || a.nom.localeCompare(b.nom, 'ca', { sensitivity: 'base' });
const totes = () => [...E.persones, ...(E.altres || [])];
// En mode pastoret, el dev veu i fa servir l'app com un pastoret qualsevol (sense permisos de cap).
const modePastoret = () => (E.prefs?.[E.jo] || {}).modePastoret === true;
const joReal = () => totes().find(p => p.id === E.jo);
const jo = () => { const x = joReal(); return x && esDev(x) && modePastoret() ? { ...x, cap: false } : x; };
const persona = id => totes().find(p => p.id === id);
const esDeLaTemporada = (p, t) => !Array.isArray(p.temporades) || !t || p.temporades.includes(t);
function repartirColla() {
  const t = temporadaActual(), tot = totes();
  E.persones = tot.filter(p => esDeLaTemporada(p, t));
  E.altres = tot.filter(p => !esDeLaTemporada(p, t));
}
const nom = id => persona(id)?.nom ?? '?';
const avui0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const passats = () => E.actes.filter(a => a.llista && (!a.temporada || a.temporada === temporadaActual())).sort((a, b) => a.data.localeCompare(b.data));
const propers = () => E.actes.filter(a => !a.llista && new Date(a.data) >= avui0()).sort((a, b) => a.data.localeCompare(b.data));
// Data i hora locals en format de camp (AAAA-MM-DDTHH:MM).
const dataLocal = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
// Termini per votar si el cap no en posa cap: el divendres abans del primer dia proposat, a les 23:59.
// Si ja ha passat (o no hi ha cap dia), tres dies des d'ara, i mai després del primer dia proposat.
function finsPerDefecte(primer) {
  const tres = dataLocal(new Date(Date.now() + 3 * 864e5));
  if (!primer) return tres;
  const d = new Date(primer.slice(0, 10) + 'T23:59');
  do d.setDate(d.getDate() - 1); while (d.getDay() !== 5);
  if (d > new Date()) return dataLocal(d);
  return primer < tres ? primer : tres;
}
// «dissabte 12/12 a les 23:59» (el mateix format que els avisos del servidor).
const quanCurt = d => `${new Date(d.slice(0, 10) + 'T12:00').toLocaleDateString('ca-ES', { weekday: 'long' })} ${+d.slice(8, 10)}/${+d.slice(5, 7)} a les ${d.slice(11, 16)}`;
const etiquetaOpcio = o => o.data ? diaHora(o.data) : o.text;

// Els assajos amb el valor null (lesió, Erasmus…) no compten.
const comptats = pid => passats().filter(a => a.llista[pid] === true || a.llista[pid] === false);
function percentatge(pid) {
  const ps = comptats(pid);
  if (!ps.length) return null;
  return Math.round(ps.filter(a => a.llista[pid]).length / ps.length * 100);
}

function falten(d) {
  const dies = Math.round((new Date(new Date(d).toDateString()) - avui0()) / 864e5);
  return dies <= 0 ? 'Avui' : dies === 1 ? 'Demà' : `D'aquí a ${dies} dies`;
}

const COLORS = ['#5b7bd5', '#e0703f', '#1d9a5b', '#9b59d0', '#d4508a', '#2a9db5', '#c2932a', '#e0453f', '#4f6b8f', '#6a9f2d'];
function av(pid, mida = '') {
  const p = persona(pid);
  const k = parseInt(pid.replace(/\D/g, ''), 10) || 0;
  return `<span class="av ${mida}" style="--c:${COLORS[k % COLORS.length]}" title="${esc(p?.nom)}">${esc((p?.nom || '?').charAt(0))}</span>`;
}
function avNom(n, mida = '') {
  const h = [...n].reduce((a, c) => a + c.charCodeAt(0), 0);
  return `<span class="av ${mida}" style="--c:${COLORS[h % COLORS.length]}">${esc(n.charAt(0))}</span>`;
}
function pila(ids, max = 4, mida = 'p') {
  if (!ids.length) return '';
  return `<span class="pila">${ids.slice(0, max).map(i => av(i, mida)).join('')}${ids.length > max ? `<span class="mes-av">+${ids.length - max}</span>` : ''}</span>`;
}

function anell(pct) {
  const r = 42, c = 2 * Math.PI * r, v = pct ?? 0, baix = pct !== null && pct < MINIM;
  const a = (MINIM / 100 * 360 - 90) * Math.PI / 180;
  const x1 = 50 + 36 * Math.cos(a), y1 = 50 + 36 * Math.sin(a), x2 = 50 + 48 * Math.cos(a), y2 = 50 + 48 * Math.sin(a);
  return `<svg class="anell ${baix ? 'baix' : ''}" viewBox="0 0 100 100" role="img" aria-label="${v} per cent d'assistència">
    <circle class="fons" cx="50" cy="50" r="${r}"/>
    <circle class="valor" cx="50" cy="50" r="${r}" stroke-dasharray="${c * v / 100} ${c}" transform="rotate(-90 50 50)"/>
    <line class="marca-min" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>
    <text x="50" y="54" text-anchor="middle">${pct ?? '–'}</text><text class="pc" x="50" y="68" text-anchor="middle">%</text></svg>`;
}
const barraP = pct => `<div class="barra-p ${pct !== null && pct < MINIM ? 'baix' : ''}"><i style="width:${pct ?? 0}%"></i></div>`;

function toast(t) {
  const el = $('#toast');
  el.textContent = t;
  el.classList.add('visible');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('visible'), 3200);
}

// Amb dades compartides, el servidor envia la notificació a tota la colla (menys a qui l'envia).
// Al prototip, només surt en aquest dispositiu.
// "per": llista d'identificadors de persona; si és buida o null, va a tota la colla.
async function notifica(titol, cos, per = null, tipus = 'avis') {
  toast(`${titol}: ${cos}`);
  if (nuvolActiu()) { if (jo()?.cap) enviaPush(titol, cos, per, tipus); return; }
  notificaLocal(titol, cos);
}
// Avisos només per als caps de colla (els pot enviar qualsevol membre en fer una acció).
function avisaCaps(tipus, titol, cos) {
  if (nuvolActiu()) enviaPushCaps(titol, cos, tipus);
}

// Tipus que venen apagats de per defecte (cap, de moment): es poden canviar a Més → Notificacions.
const NOTIF_APAGADES = [];

// ---------- Textos dels avisos ----------
// Cada avís té un títol i un text per defecte. Els caps els poden canviar per a tota la colla
// (Més → Textos dels avisos). Les paraules entre claudàtors, com [nom], les omple l'app.
// Els que tenen «servidor» els envia el servidor sol (el llegeix de la mateixa configuració).
const TEXTOS_AVISOS = [
  { grup: 'Per a tota la colla' },
  { k: 'enquesta-nova', nom: 'Nova enquesta', titol: '🗳️ Nova enquesta', text: "[enquesta] Vota a l'app.", ex: { enquesta: 'Quan assagem aquest cap de setmana?' } },
  { k: 'assaig-fixat', nom: "Assaig fixat des d'una enquesta", titol: '📅 Assaig fixat', text: 'Assaig: [dia], [lloc].', ex: { dia: 'Diumenge, 13 de desembre, 11:00', lloc: 'La Creu' } },
  { k: 'resultat', nom: "Resultat d'una enquesta", titol: '📊 Resultat de l’enquesta', text: '[enquesta] → [resultat]', ex: { enquesta: 'Sopar de Nadal: quin dia?', resultat: 'Dissabte 19' } },
  { k: 'assaig-nou', nom: 'Assaig nou', titol: '📅 Assaig nou', text: 'Assaig: [dia], [lloc]. Digues si hi seràs.', ex: { dia: 'Diumenge, 13 de desembre, 11:00', lloc: 'La Creu' } },
  { k: 'avis-colla', nom: 'Avís dels caps a tothom', titol: '📢 Avís dels caps de colla', text: '[missatge]', ex: { missatge: 'Diumenge porteu els pals i el mocador!' } },
  { k: 'quota', nom: 'Nou pagament', titol: '💶 Nou pagament', text: '[concepte]: [import]', ex: { concepte: 'Sopar de Nadal', import: '15,00 €' } },
  { grup: 'Per a una persona' },
  { k: 'avis-persona', nom: 'Avís dels caps a algunes persones', titol: '📢 Avís per a tu', text: '[missatge]', ex: { missatge: 'Diumenge et toca portar la farmaciola.' } },
  { k: 'falta-vot', nom: 'Falta el teu vot', titol: '🗳️ Falta el teu vot', text: '“[enquesta]”: vota abans de [termini].', ex: { enquesta: 'Quan assagem aquest cap de setmana?', termini: 'divendres 11/12 a les 23:59' }, nota: "També l'envia l'app sola el dia abans del termini." },
  { k: 'sota-minim', nom: 'Per sota del mínim d’assistència', titol: '⚠️ Vas per sota del [minim] %', text: "Ara mateix vas per sota del [minim] % d'assistència que cal per sortir per la festa major. Encara hi ets a temps: t'esperem als assajos!", ex: { minim: '40' } },
  { k: 'just-ok', nom: 'Justificació aprovada', titol: '✅ Falta justificada', text: "T'hem aprovat la justificació: [motiu].", ex: { motiu: 'Lesió al genoll' } },
  { k: 'just-no', nom: 'Justificació no aprovada', titol: '❌ Justificació no aprovada', text: 'Un cap no ha aprovat la justificació ([motiu]). Si no hi pots anar, parla-hi.', ex: { motiu: 'Lesió al genoll' } },
  { k: 'pagat-ok', nom: 'Pagament confirmat', titol: '✅ Pagament confirmat', text: 'Ja et consta pagat “[concepte]” ([import]). Gràcies!', ex: { concepte: 'Sopar de Nadal', import: '15,00 €' } },
  { k: 'falta-posada', nom: 'Falta posada', titol: "⚠️ T'han posat una falta [tipus]", text: "[motiu]. Portes [recompte]. Si no hi estàs d'acord, parla amb els caps.", ex: { tipus: 'lleu', motiu: "No va venir a l'assaig del 7/12 sense avisar", recompte: '1 lleu · 0 greus' } },
  { grup: 'Per als caps' },
  { k: 'hi-sera', nom: 'Algú hi serà', titol: '👍 Hi serà', text: "[nom] vindrà a l'assaig del [dia].", ex: { nom: 'Pol', dia: 'diumenge, 13 de desembre, 11:00' } },
  { k: 'no-hi-sera', nom: 'Algú no hi serà', titol: '👋 No hi serà', text: "[nom] no vindrà a l'assaig del [dia].", ex: { nom: 'Pol', dia: 'diumenge, 13 de desembre, 11:00' } },
  { k: 'no-hi-sera-motiu', nom: 'Algú no hi serà (amb motiu)', titol: '👋 No hi serà', text: "[nom] no vindrà a l'assaig del [dia]: [motiu]", ex: { nom: 'Pol', dia: 'diumenge, 13 de desembre, 11:00', motiu: 'Treballo' } },
  { k: 'just-nova', nom: 'Justificació per aprovar', titol: '📝 Justificació per aprovar', text: '[nom]: [motiu] ([quan]).', ex: { nom: 'Pol', motiu: 'Erasmus', quan: 'del 14/12 al 20/12' } },
  { k: 'vot-nou', nom: 'Vot nou', titol: '🗳️ Vot nou', text: '[nom] ha votat “[opcio]” a “[enquesta]”. Ja han votat [votats] de [total].', ex: { nom: 'Pol', opcio: 'Diumenge, 13 de desembre, 11:00', enquesta: 'Quan assagem aquest cap de setmana?', votats: '12', total: '21' } },
  { k: 'pagat', nom: 'Pagament per confirmar', titol: '💶 Pagament per confirmar', text: '[nom] diu que ha pagat “[concepte]” ([import]).', ex: { nom: 'Pol', concepte: 'Sopar de Nadal', import: '15,00 €' } },
  { k: 'falten-pals', nom: "Falten pals (24 h abans)", titol: '🪵 Falten [falten] pals per a demà', text: "Assaig de [dia]: n'arriben [arriben] de [calen]. [qui]", ex: { falten: '3', dia: 'diumenge 13/12 a les 11:00', arriben: '5', calen: '8', qui: 'No hi seran i en tenen: Isona (2), Jan (1).' }, nota: "L'envia l'app sola." },
  { grup: 'Automàtics' },
  { k: 'recordatori-pals', nom: "1 hora abans (a qui té pals)", titol: "⏰ Assaig d'aquí a una hora", text: 'A les [hora] · [lloc]. Porta els pals!', ex: { hora: '11:00', lloc: 'La Creu' } },
  { k: 'recordatori', nom: "1 hora abans (a qui no en té)", titol: "⏰ Assaig d'aquí a una hora", text: 'A les [hora] · [lloc]. Fins ara!', ex: { hora: '11:00', lloc: 'La Creu' } },
];
const TEXT_AVIS = Object.fromEntries(TEXTOS_AVISOS.filter(t => t.k).map(t => [t.k, t]));
const etiquetaVar = { enquesta: "títol de l'enquesta", dia: 'dia i hora', lloc: 'lloc', resultat: 'opció guanyadora', missatge: 'el que escriu el cap', concepte: 'concepte', import: 'import', termini: 'termini', minim: 'mínim (%)', motiu: 'motiu', tipus: 'lleu o greu', recompte: 'faltes que porta', nom: 'nom', quan: 'dies', opcio: 'opció votada', votats: 'quants han votat', total: 'total de la colla', falten: 'pals que falten', arriben: 'pals que arriben', calen: 'pals que calen', qui: 'qui no hi serà i en té', hora: 'hora' };
// Omple un text amb els valors: [nom] → Pol. Les paraules que no coneix les deixa tal qual.
function ompleText(k, vals, quin = null) {
  const d = TEXT_AVIS[k], t = quin || E.textos?.[k] || {};
  const f = x => String(x).replace(/\[(\w+)\]/g, (m, v) => v in d.ex ? String(vals[v] ?? '') : m).replace(/ {2,}/g, ' ').trim();
  return [f(t.titol ?? d.titol), f(t.text ?? d.text)];
}
// Envia un avís amb el text (editable) de la colla.
const avisa = (k, vals, per = null, tipus = 'avis') => notifica(...ompleText(k, vals), per, tipus);
const avisaCapsT = (tipus, k, vals) => avisaCaps(tipus, ...ompleText(k, vals));
const prefActiva = (pr, k) => (pr || {})[k] ?? !NOTIF_APAGADES.includes(k);
// Tipus de notificacions que cada cap pot activar o desactivar.
const TIPUS_NOTIF = [
  ['recordatori', "Recordatori una hora abans de l'assaig"],
  ['resposta', "Algú diu si vindrà a l'assaig"],
  ['vot', 'Algú vota una enquesta'],
  ['pagat', 'Algú diu que ha pagat'],
  ['justificacio', 'Algú demana justificar una falta'],
  ['avis', 'Avisos dels altres caps'],
  ['pals', "Falten pals per a l'assaig de l'endemà"],
  ['enquesta', 'Enquestes noves i resultats'],
  ['assaig', 'Assajos fixats'],
  ['pagament', 'Pagaments nous'],
];

async function notificaLocal(titol, cos) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const reg = await navigator.serviceWorker?.getRegistration();
  if (reg) reg.showNotification(titol, { body: cos, icon: 'icona-512.png', badge: 'insignia-96.png' });
  else new Notification(titol, { body: cos, icon: 'icona-512.png' });
}

function pendents() {
  const p = jo();
  const llista = [];
  if (fun('enquestes')) E.enquestes.filter(v => !v.tancada && !v.opcions.some(o => o.vots.includes(p.id)))
    .forEach(v => llista.push({ icona: 'vot', to: '', titol: v.titol, sub: `Vota abans del ${diaHora(v.fins).toLowerCase()}`, vista: 'assajos' }));
  if (fun('quotes')) E.quotes.filter(q => !completa(q) && obligats(q).includes(p.id) && !q.estat[p.id])
    .forEach(q => llista.push({ icona: 'euro', to: 'or', titol: `${q.titol}: ${euros(q.import)}`, sub: 'Encara no consta que hagis pagat', vista: 'quotes' }));
  const prop = propers()[0];
  if (prop && !prop.resposta[p.id]) llista.unshift({ icona: 'assajos', to: 'verd', titol: 'Hi seràs, a l’assaig?', sub: diaHora(prop.data), vista: 'inici' });
  if (fun('pals') && E.pals[p.id] === undefined) llista.push({ icona: 'pal', to: 'vermell', titol: 'Quants pals tens?', sub: "Així sabrem si n'hi ha prou per assajar", vista: 'mes' });
  return llista;
}

// ---------- Vistes ----------
function salutacio() {
  const h = new Date().getHours();
  return h < 14 ? 'Bon dia' : h < 20 ? 'Bona tarda' : 'Bona nit';
}

function heroiActe(a) {
  // Si un període justificat (lesió, Erasmus…) cobreix aquest assaig, compta com a “no hi seré”.
  const pj = periodeJust(a.id, E.jo);
  const meva = a.resposta[E.jo] || (pj ? { v: 'no', motiu: pj.motiu, justifica: true } : undefined);
  const venen = Object.entries(a.resposta).filter(([, r]) => r.v === 'si').map(([k]) => k);
  const noVenen = Object.entries(a.resposta).filter(([, r]) => r.v === 'no');
  return `<section class="heroi">
    <span class="etiq">Proper assaig</span>
    <span class="compte-enrere">${falten(a.data)}</span>
    <div class="heroi-cap">
      <div class="calendari"><div class="mes">${esc(mesCurt(a.data))}</div><div class="num">${new Date(a.data).getDate()}</div></div>
      <div><div class="quan">${esc(maj(new Date(a.data).toLocaleDateString('ca-ES', { weekday: 'long' })))} a les ${hora(a.data)}</div>
      <div class="on">${ic('lloc')} ${esc(a.lloc)}</div></div>
    </div>
    <div class="segment" role="group" aria-label="Hi seràs?">
      <button class="si ${meva?.v === 'si' ? 'actiu' : ''}" data-act="resposta" data-a="${a.id}" data-r="si">${ic('ok')} Hi seré</button>
      <button class="no ${meva?.v === 'no' ? 'actiu' : ''}" data-act="resposta" data-a="${a.id}" data-r="no">${ic('no')} No hi seré</button>
    </div>
    ${meva?.v === 'no' ? `<div class="motiu"><input type="text" id="motiu" placeholder="Motiu: lesió, Erasmus, feina…" value="${esc(ui.motiuTemp ?? meva.motiu ?? '')}" aria-label="Motiu">
      <button class="boto petit" data-act="motiu" data-a="${a.id}">Desa</button></div>
      ${pj ? `<div class="just-estat">${estatJustificacio(a.id, E.jo)}</div>` : `<label class="just-demana"><input type="checkbox" id="just-check" ${ui.justFins !== undefined ? 'checked' : ''} data-act="just-toggle">
        <span>És una falta justificada (lesió, Erasmus…). Un cap l'ha d'aprovar.</span></label>
      ${ui.justFins !== undefined ? `<label class="just-fins"><span>Fins a quin dia? (si en són uns quants)</span><input type="date" id="just-fins" value="${esc(ui.justFins)}" min="${a.data.slice(0, 10)}"></label>` : ''}`}` : ''}
    <div class="heroi-peu"><span>${pila(venen, 5)} </span><span><strong>${venen.length}</strong> hi seran · <strong>${noVenen.length}</strong> no ${fun('pals') ? ` · <strong>${venen.reduce((t, id) => t + (E.pals[id] || 0), 0)}</strong> pals` : ''}</span></div>
    ${jo().cap && fun('pals') ? (() => {
      // Només els caps: pals que calen per a aquest assaig i qui en té però no hi serà.
      const cal = a.pals ?? PALS_PER_DEFECTE, hi = palsQueArriben(a), falta = cal - hi;
      const noVenenAmbPals = noVenen.map(([id]) => id).filter(id => E.pals[id] > 0);
      return `<div class="heroi-pals ${falta > 0 ? 'falten' : ''}">${ic('pal')} ${falta > 0 ? `Falten <strong>${falta}</strong> pals: n'arriben ${hi} de ${cal}.` : `Pals: n'arriben ${hi} de ${cal}. N'hi ha prou.`}
        ${falta > 0 && noVenenAmbPals.length ? `<span>No hi seran i en tenen: ${noVenenAmbPals.map(id => `${esc(nom(id))} (${E.pals[id]})`).join(', ')}.</span>` : ''}</div>`;
    })() : ''}
  </section>`;
}

// ---------- Primers passos: instal·lar l'app i activar els avisos ----------
const ES_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const INSTAL·LADA = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
// Al mòbil, l'app només es fa servir instal·lada: al navegador només s'explica com instal·lar-la. A l'ordinador, com sempre.
const CAL_INSTAL·LAR = !INSTAL·LADA && !!window.SUPABASE_CONFIG?.url
  && (ES_IOS || /Android/.test(navigator.userAgent) || matchMedia('(pointer: coarse) and (hover: none)').matches);
let ACABADA_INSTAL·LAR = false;
let PROMPTE_INSTAL·LA = null;
let ESTAT_APP = INSTAL·LADA || null; // true: instal·lada · false: segur que no · null: no se sap
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); PROMPTE_INSTAL·LA = e;
  // El navegador només ofereix instal·lar-la si no hi és: si la tenia, l'ha desinstal·lada.
  if (!INSTAL·LADA) { ESTAT_APP = false; if (typeof marcaApp === 'function') marcaApp(); }
  if (CAL_INSTAL·LAR ? document.querySelector('.pantalla-installa') : ui.vista === 'inici' && !document.body.classList.contains('sense-sessio')) pinta(false);
});
addEventListener('appinstalled', () => { PROMPTE_INSTAL·LA = null; ESTAT_APP = null; ACABADA_INSTAL·LAR = true; if (CAL_INSTAL·LAR || ui.vista === 'inici') pinta(false); });

function pantallaInstalla() {
  // A l'iPhone, l'adreça ha de portar el codi perquè la icona entri sola.
  let codi = null; try { codi = localStorage.getItem(CODI_LOCAL); } catch {}
  if (ES_IOS && codi && !/entra=/.test(location.hash)) recordaCodi(codi);
  document.body.classList.add('sense-sessio'); amagaArrencada();
  const inst = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const comparteix = inst('M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2'), mes = inst('M4 4h16v16H4zM12 8v8M8 12h8'), fet = inst('M4 13l5 5L20 6'),
    punts = inst('M12 5v.01M12 12v.01M12 19v.01'), casa = inst('M4 11l8-7 8 7v9H4zM10 20v-6h4v6');
  const passos = ACABADA_INSTAL·LAR || PROMPTE_INSTAL·LA ? [] : ES_IOS ? [
    ["Toca <strong>Compartir</strong><small>Si no hi és, toca primer els tres puntets ···</small>", comparteix],
    ["Baixa i toca <strong>Afegir a la pantalla d'inici</strong>", mes],
    ["Toca <strong>Afegir</strong>, a dalt", fet],
    ["Obre l'app des de la <strong>icona nova</strong>", casa],
  ] : [
    ["Toca els <strong>tres puntets</strong> del navegador", punts],
    ["Toca <strong>Instal·lar l'aplicació</strong> o <strong>Afegir a la pantalla d'inici</strong>", mes],
    ["Obre l'app des de la <strong>icona nova</strong>", casa],
  ];
  $('#menu').innerHTML = '';
  $('#vista').innerHTML = `<div class="pantalla-installa">
      <img src="icona.svg" alt="" width="72" height="72">
      <h1>Instal·la l'app</h1>
      <p>${ACABADA_INSTAL·LAR ? "<strong>Ja està!</strong> Tanca aquesta pàgina i obre l'app des de la icona dels Pastorets." : `Hola, <strong>${esc(jo().nom)}</strong>! Per fer servir l'app al mòbil, primer instal·la-la.`}</p>
      ${PROMPTE_INSTAL·LA && !ACABADA_INSTAL·LAR ? `<button class="boto" data-act="installa">${ic('mobil')} Instal·la l'app</button>` : ''}
      ${passos.length ? `<ol>${passos.map(([t, i]) => `<li><span>${t}</span>${i}</li>`).join('')}</ol>` : ''}
      <p class="minuscul">Si ja la tens instal·lada, tanca aquesta pàgina i obre-la des de la icona.</p>
    </div>`;
}

function cartaPrimersPassos() {
  if (typeof nuvolActiu === 'function' && !nuvolActiu()) return '';
  if (!INSTAL·LADA && PROMPTE_INSTAL·LA) return `<section class="carta destacada">
      <h3>Instal·la l'app al mòbil</h3>
      <p class="minuscul" style="margin:0 0 12px">Tindràs la icona a la pantalla d'inici i entraràs directament, sense codi.</p>
      <button class="boto" style="width:100%" data-act="installa">${ic('mobil')} Instal·la l'app</button>
    </section>`;
  const perm = 'Notification' in window ? Notification.permission : 'cap';
  if (perm === 'default') return `<section class="carta destacada">
      <h3>Activa els avisos</h3>
      <p class="minuscul" style="margin:0 0 12px">T'arribaran al mòbil els assajos nous, els avisos i les enquestes.</p>
      <button class="boto" style="width:100%" data-act="activa-notif">${ic('campana')} Activa els avisos</button>
    </section>`;
  return '';
}

function vistaInici() {
  const p = jo();
  const prop = propers()[0];
  const enq = E.enquestes.find(v => !v.tancada);
  const pct = percentatge(p.id);
  const pend = pendents();
  return `
    <div class="salutacio"><h1>${salutacio()}, ${esc(p.nom)}</h1><p>${maj(new Date().toLocaleDateString('ca-ES', { weekday: 'long', day: 'numeric', month: 'long' }))}${p.cap ? ` · <span class="xip or">${p.admin ? ETIQUETA_ADMIN : 'Cap de colla'}</span>` : ''}</p></div>
    ${cartaPrimersPassos()}
    ${p.cap ? cartaJustificacions() + cartaFaltesPerRevisar() + cartaPendentsFull() : ''}
    ${prop ? heroiActe(prop) : `<section class="heroi">
      <span class="etiq">Proper assaig</span>
      <div class="heroi-cap"><div class="calendari"><div class="mes">?</div><div class="num">–</div></div>
      <div><div class="quan">Encara per decidir</div><div class="on">${enq ? `${new Set(enq.opcions.flatMap(o => o.vots)).size} de ${E.persones.length} ja han votat` : 'No hi ha cap enquesta oberta'}</div></div></div>
      ${enq && fun('enquestes') ? `<button class="boto-heroi" data-act="vista" data-v="assajos">${ic('vot')} Vota quan et va bé</button>` : ''}
    </section>`}

    ${pend.length ? `<div class="seccio"><h2>Tens pendent</h2></div>
    <div class="files">${pend.map(x => `<button class="fila-l" data-act="vista" data-v="${x.vista}">
      <span class="icona-q ${x.to}">${ic(x.icona)}</span><span class="cos"><strong>${esc(x.titol)}</strong><span class="minuscul">${esc(x.sub)}</span></span>${ic('chev', 'chev')}</button>`).join('')}</div>` : ''}

    <div class="seccio"><h2>La teva assistència</h2><button class="enllac" data-act="vista" data-v="assistencia">Detall</button></div>
    <section class="carta resum-assist">${anell(pct)}
      <div><h3>${pct !== null && pct < MINIM ? 'Per sota del mínim' : fun('faltes') && resumFaltes(p.id).fora ? 'Massa faltes' : 'Pots sortir per la festa major'}</h3>
      <div class="sub">${comptats(p.id).filter(a => a.llista[p.id]).length} de ${comptats(p.id).length} assajos. Cal un ${MINIM} % (la ratlla fosca).</div>
      ${fun('faltes') ? (() => { const rf = resumFaltes(p.id); return `<div class="sub" style="margin-top:6px">${rf.lleus || rf.greus ? `Faltes: ${textFaltes(rf)}.${rf.fora ? ' <strong class="text-vermell">Amb aquestes faltes no pots sortir per la festa major.</strong>' : ''}` : 'Cap falta. 👏'}</div>`; })() : ''}</div>
    </section>

    ${fun('avisos') ? `<div class="seccio"><h2>Avisos</h2></div>
    ${p.cap ? `<section class="carta">
      <label class="camp"><span>Nou avís</span>
      <textarea class="entrada" id="nou-avis" data-f="avis" placeholder="Diumenge porteu els pals…">${esc(ui.avis)}</textarea></label>
      <label class="interruptor">Per a tota la colla<input type="checkbox" data-a-f="tots" ${ui.avisTots !== false ? 'checked' : ''}></label>
      ${ui.avisTots !== false ? '' : `<div class="camp"><span>Per a qui? (${(ui.avisPer || []).length})</span>
        <div class="xips-tria">${E.persones.filter(x => x.id !== E.jo).map(x => `<button class="xip-tria ${(ui.avisPer || []).includes(x.id) ? 'on' : ''}" data-act="avis-persona" data-p="${x.id}">${av(x.id, 'p')}${esc(x.nom)}</button>`).join('')}</div></div>`}
      <button class="boto ample" data-act="avis">${ic('envia')} Envia l'avís</button>
      <p class="minuscul" style="margin:8px 0 0;text-align:center">${ui.avisTots !== false ? 'Arribarà com a notificació al mòbil de tothom.' : 'Arribarà com a notificació només a les persones triades.'}</p></section>` : ''}
    <div class="files">${E.avisos.filter(a => p.cap || !a.per || a.de === p.id || a.per.includes(p.id)).slice().sort((a, b) => b.data.localeCompare(a.data)).map(a => `
      <div class="avis">${av(a.de)}<div class="cos"><span class="qui">${esc(nom(a.de))}</span> <span class="minuscul">· ${diaHora(a.data)}${a.per ? ` · per a ${a.per.includes(p.id) && !p.cap ? 'tu' : a.per.map(nom).join(', ')}` : ''}</span>
      <div class="text">${esc(a.text)}</div>${p.cap ? `<div style="margin-top:6px">${botoElimina('avis', a.id)}</div>` : ''}</div></div>`).join('') || '<p class="buit">Cap avís.</p>'}</div>` : ''}`;
}

function cartaEnquesta(v) {
  const p = jo();
  const total = new Set(v.opcions.flatMap(o => o.vots)).size;
  const max = Math.max(1, ...v.opcions.map(o => o.vots.length));
  const guanyadora = v.opcions.find(o => o.id === v.guanyadora);
  return `<section class="carta">
    <div class="enquesta-cap">${av(v.de || 'p7', 'g')}<div style="flex:1;min-width:0">
      <h3>${esc(v.titol)}</h3>
      <div class="minuscul">${esc(nom(v.de || 'p7'))}${v.lloc ? ' · ' + esc(v.lloc) : ''} · ${v.multi ? 'Pots triar diverses opcions' : 'Tria una opció'}${v.tancada ? ' · Tancada' : ` · Fins al ${diaHora(v.fins).toLowerCase()}`}</div>
    </div></div>
    ${v.opcions.map(o => {
      const meva = o.vots.includes(p.id);
      const pc = total ? Math.round(o.vots.length / E.persones.length * 100) : 0;
      return `<button class="opcio ${meva ? 'meva' : ''} ${v.multi ? '' : 'unica'}" style="--p:${pc}%" ${v.tancada ? 'disabled' : `data-act="vota" data-v="${v.id}" data-o="${o.id}"`} aria-pressed="${meva}">
        <span class="marc">${meva ? ic('ok') : ''}</span>
        <span class="cos"><strong>${o.data ? esc(`${maj(new Date(o.data).toLocaleDateString('ca-ES', { weekday: 'long' }))} ${new Date(o.data).getDate()} · ${hora(o.data)}`) : esc(o.text)}</strong>${o.data ? `<span class="minuscul">${esc(new Date(o.data).toLocaleDateString('ca-ES', { month: 'long' }))}</span>` : ''}</span>
        ${pila(o.vots, 2)}
        <span class="vots ${o.vots.length === max && o.vots.length ? 'guanya' : ''}">${o.vots.length}</span>
      </button>
      ${p.cap && !v.tancada ? `<div class="accions-cap"><button class="boto petit sec" data-act="tria" data-v="${v.id}" data-o="${o.id}">${o.data ? ic('assajos') + ' Fixa aquest assaig' : ic('ok') + ' Tria aquesta'}</button></div>` : ''}`;
    }).join('')}
    <div class="fila" style="justify-content:space-between;margin-top:6px">
      <span class="minuscul">${ic('persones')} Han votat ${total} de ${E.persones.length}</span>
      ${p.cap ? `<span class="fila" style="gap:4px">${!v.tancada ? `<button class="boto petit fantasma" data-act="tanca" data-v="${v.id}">Tanca</button>` : ''}${botoElimina('enquesta', v.id)}</span>` : ''}
    </div>
    ${total ? `<details class="historial" style="margin-top:10px" data-qdet="qv${v.id}" ${ui.qObertes.has('qv' + v.id) ? 'open' : ''}>
      <summary><span>Qui ha votat què</span>${ic('avall')}</summary>
      ${v.opcions.map(o => `<div class="vots-opcio"><strong>${esc(etiquetaOpcio(o))}</strong> <span class="minuscul">(${o.vots.length})</span>
        <div class="minuscul">${o.vots.length ? o.vots.map(id => esc(nom(id))).sort((a, b) => a.localeCompare(b, 'ca')).join(', ') : 'Ningú'}</div></div>`).join('')}
    </details>` : ''}
    ${p.cap && !v.tancada ? (() => {
      // Els caps veuen qui de la colla d'aquesta temporada encara no ha votat, i els poden avisar.
      const han = new Set(v.opcions.flatMap(o => o.vots));
      const falten = [...E.persones].sort(ordreColla).filter(x => !han.has(x.id));
      if (!falten.length) return `<p class="minuscul" style="margin:8px 0 0">${ic('ok')} Ja ha votat tothom.</p>`;
      // Tots marcats de per defecte; tocant un nom es desmarca (per avisar-ne només alguns).
      const fora = ui.noAvisar?.[v.id] || new Set(), triats = falten.filter(x => !fora.has(x.id)).length;
      return `<details class="historial" style="margin-top:10px" data-qdet="nv${v.id}" ${ui.qObertes.has('nv' + v.id) ? 'open' : ''}>
        <summary><span>Falten per votar (${falten.length})</span>${ic('avall')}</summary>
        <p class="minuscul" style="margin:8px 0 0">Toca un nom per treure'l o tornar-lo a posar a l'avís.</p>
        <div class="xips-tria" style="margin:8px 0 10px">${falten.map(x => `<button class="xip-tria ${fora.has(x.id) ? '' : 'on'}" data-act="tria-avis-vot" data-v="${v.id}" data-p="${x.id}" aria-pressed="${!fora.has(x.id)}">${av(x.id, 'p')}${esc(x.nom)}</button>`).join('')}</div>
        <button class="boto petit sec" data-act="avisa-enquesta" data-v="${v.id}" ${triats ? '' : 'disabled'}>${ic('envia')} ${triats === falten.length ? `Avisa'ls a tots (${triats})` : triats === 1 ? `Avisa ${esc(falten.find(x => !fora.has(x.id)).nom)}` : `Avisa'ls (${triats})`}</button>
      </details>`;
    })() : ''}
    ${guanyadora ? `<p class="resultat"><strong>Resultat:</strong> ${esc(etiquetaOpcio(guanyadora))}</p>` : ''}
  </section>`;
}

function formulariEnquesta() {
  const f = ui.form;
  if (!ui.formObert) return `<button class="boto ample sec" data-act="obre-form" style="margin-bottom:12px">${ic('mes1')} Nova enquesta</button>`;
  return `<section class="carta">
    <h3 style="margin-bottom:14px">Nova enquesta</h3>
    <label class="camp"><span>Pregunta</span><input class="entrada" type="text" data-f="titol" value="${esc(f.titol)}" placeholder="Quan assagem la setmana que ve?"></label>
    <span class="camp" style="margin-bottom:6px"><span>Opcions</span></span>
    ${f.opcions.map((o, i) => `<div class="opcio-form">
      <span class="tipus ${o.t}" title="${o.t === 'hora' ? 'Dia i hora' : 'Text lliure'}">${ic(o.t === 'hora' ? 'rellotge' : 'text')}</span>
      ${o.t === 'hora'
        ? `<input class="entrada" type="datetime-local" data-oi="${i}" value="${esc(o.v)}" aria-label="Dia i hora ${i + 1}">`
        : `<input class="entrada" type="text" data-oi="${i}" value="${esc(o.v)}" placeholder="Text de l'opció (p. ex. No puc)" aria-label="Opció ${i + 1}">`}
      <button class="treu" data-act="treu-opcio" data-i="${i}" aria-label="Treu l'opció">${ic('no')}</button></div>`).join('')}
    <div class="fila" style="margin:4px 0 14px">
      <button class="boto petit sec" data-act="afegeix-opcio" data-t="hora">${ic('rellotge')} Afegeix dia i hora</button>
      <button class="boto petit sec" data-act="afegeix-opcio" data-t="text">${ic('text')} Afegeix text</button>
    </div>
    ${f.opcions.some(o => o.t === 'hora') ? `<label class="camp"><span>Lloc de l'assaig</span><input class="entrada" type="text" data-f="lloc" value="${esc(f.lloc)}"></label>` : ''}
    <label class="camp"><span>Es pot votar fins a</span><input class="entrada" type="datetime-local" data-f="fins" value="${esc(f.fins)}"></label>
    <p class="minuscul" style="margin:-6px 0 12px">Si ho deixes buit: el divendres abans del primer dia, a les 23:59. El dia abans, l'app avisa qui encara no ha votat.</p>
    <label class="interruptor">Es poden triar diverses opcions<input type="checkbox" data-f="multi" ${f.multi ? 'checked' : ''}></label>
    <div class="fila"><button class="boto fantasma" data-act="tanca-form">Cancel·la</button><button class="boto" style="flex:1" data-act="crea-enquesta">${ic('envia')} Publica i avisa</button></div>
  </section>`;
}

// Els caps poden fixar un assaig directament, sense enquesta.
function formulariAssaig() {
  const f = ui.nouAssaig;
  if (!f) return `<button class="boto ample sec" data-act="obre-assaig" style="margin-bottom:12px">${ic('mes1')} Nou assaig</button>`;
  const camps = fun('pals') ? `<label class="camp"><span>Pals necessaris</span><input class="entrada" type="number" min="0" max="40" inputmode="numeric" data-na="pals" value="${esc(f.pals)}"></label>` : '';
  return `<section class="carta">
    <h3 style="margin-bottom:14px">Nou assaig</h3>
    <label class="camp"><span>Dia i hora</span><input class="entrada" type="datetime-local" data-na="data" value="${esc(f.data)}"></label>
    <label class="camp"><span>Lloc</span><input class="entrada" type="text" data-na="lloc" value="${esc(f.lloc)}"></label>
    ${camps}
    <label class="interruptor">Avisa tota la colla<input type="checkbox" data-na="avisa" ${f.avisa ? 'checked' : ''}></label>
    <div class="fila"><button class="boto fantasma" data-act="tanca-assaig">Cancel·la</button><button class="boto" style="flex:1" data-act="crea-assaig">${ic('ok')} Fixa l'assaig</button></div>
  </section>`;
}

function vistaAssajos() {
  const p = jo();
  const obertes = E.enquestes.filter(v => !v.tancada);
  const tancades = E.enquestes.filter(v => v.tancada).slice(-2).reverse();
  return `
    <div class="salutacio"><h1>Assajos i enquestes</h1><p>Vota quan et va bé i mira què s'ha decidit.</p></div>
    ${p.cap ? formulariAssaig() : ''}
    ${propers().length ? `<div class="seccio"><h2>Assajos fixats</h2></div>
      <div class="files">${propers().map(a => `<button class="fila-l" data-act="vista" data-v="inici">
        <span class="icona-q verd">${ic('assajos')}</span><span class="cos"><strong>${esc(diaHora(a.data))}</strong><span class="minuscul">${esc(a.lloc)} · ${falten(a.data)}${fun('pals') ? ` · ${Object.entries(a.resposta).filter(([, r]) => r.v === 'si').reduce((t, [id]) => t + (E.pals[id] || 0), 0) === 1 ? '1 pal' : `${Object.entries(a.resposta).filter(([, r]) => r.v === 'si').reduce((t, [id]) => t + (E.pals[id] || 0), 0)} pals`}` : ''}</span></span>
        ${a.resposta[E.jo] ? `<span class="xip ${a.resposta[E.jo].v === 'si' ? 'verd' : 'vermell'}">${a.resposta[E.jo].v === 'si' ? 'Hi seràs' : 'No hi seràs'}</span>` : '<span class="xip or">Respon</span>'}</button>`).join('')}</div>` : ''}
    ${fun('enquestes') ? `<div class="seccio"><h2>Enquestes obertes</h2></div>
    ${p.cap ? formulariEnquesta() : ''}
    ${obertes.map(cartaEnquesta).join('') || '<section class="carta"><p class="buit">No hi ha cap enquesta oberta.</p></section>'}
    ${tancades.length ? `<div class="seccio"><h2>Tancades fa poc</h2></div>${tancades.map(cartaEnquesta).join('')}` : ''}` : ''}`;
}

function vistaAssistencia() {
  const p = jo();
  const ps = comptats(p.id);
  if (!p.cap) {
    const pct = percentatge(p.id);
    return `<div class="salutacio"><h1>La meva assistència</h1><p>Cal un ${MINIM} % per sortir per la festa major.</p></div>
      <section class="carta resum-assist">${anell(pct)}<div><h3>${ps.filter(a => a.llista[p.id]).length} de ${ps.length} assajos</h3>
      <div class="sub">${pct !== null && pct < MINIM ? `Et falten assajos per arribar al ${MINIM} %.` : 'Vas bé!'}</div></div></section>
      <section class="carta">${calendari('meu')}
      <div class="llegenda"><span><i class="pt verd"></i>Hi vas ser</span><span><i class="pt vermell"></i>No hi vas ser</span><span><i class="pt blau"></i>Proper</span></div></section>`;
  }
  const pest = ui.pestanya;
  return `<div class="salutacio"><h1>Assistència</h1><p>Toca un dia del calendari per passar llista o corregir-la.</p></div>
    <div class="pestanyes"><button class="${pest === 'llista' ? 'actiu' : ''}" data-act="pestanya" data-p="llista">Calendari</button>
    <button class="${pest === 'colla' ? 'actiu' : ''}" data-act="pestanya" data-p="colla">Tota la colla</button></div>
    ${pest === 'llista' ? passaLlista() : rankingColla()}`;
}

// Calendari del mes. Mode 'cap': marca els dies amb assaig (fet o per passar). Mode 'meu': si hi vas ser o no.
function calendari(mode) {
  const [any, mes] = ui.mes.split('-').map(Number);
  const primer = new Date(any, mes - 1, 1);
  const dies = new Date(any, mes, 0).getDate();
  const buits = (primer.getDay() + 6) % 7; // dilluns primer
  const clau = d => `${any}-${String(mes).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const t = new Date(), avui = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  const titol = maj(primer.toLocaleDateString('ca-ES', { month: 'long', year: 'numeric' }));
  let cel = '';
  for (let i = 0; i < buits; i++) cel += '<span></span>';
  for (let d = 1; d <= dies; d++) {
    const k = clau(d);
    const a = E.actes.find(x => x.data.slice(0, 10) === k);
    let cls = '', marca = '';
    if (a) {
      if (mode === 'cap') {
        cls = a.llista ? 'fet' : new Date(a.data) < new Date() ? 'pend' : 'futur';
        marca = a.llista ? `<small>${Object.values(a.llista).filter(Boolean).length}</small>` : '';
      } else {
        cls = a.llista ? (a.llista[E.jo] === true ? 'present' : a.llista[E.jo] === false ? 'absent' : 'excusat') : 'futur';
      }
    }
    const sel = mode === 'cap' && ui.dia === k ? 'sel' : '';
    cel += `<button class="dia ${cls} ${sel} ${k === avui ? 'avui' : ''}" ${mode === 'cap' ? `data-act="tria-dia" data-d="${k}"` : 'tabindex="-1"'} aria-label="${d}">${d}${marca}</button>`;
  }
  return `<div class="cal-cap"><button class="boto petit fantasma" data-act="mes" data-d="-1" aria-label="Mes anterior">${ic('chev', 'gira')}</button>
      <strong>${titol}</strong><button class="boto petit fantasma" data-act="mes" data-d="1" aria-label="Mes següent">${ic('chev')}</button></div>
    <div class="cal">${['dl', 'dt', 'dc', 'dj', 'dv', 'ds', 'dg'].map(x => `<span class="cal-dia-s">${x}</span>`).join('')}${cel}</div>`;
}

function passaLlista() {
  // Dia triat per defecte: l'últim assaig que falta passar o, si no n'hi ha, l'últim fet.
  if (!ui.dia) {
    const perPassar = E.actes.filter(a => !a.llista && new Date(a.data) <= new Date()).sort((a, b) => b.data.localeCompare(a.data))[0];
    const darrer = passats().slice(-1)[0];
    const a0 = perPassar || darrer;
    if (a0) { ui.dia = a0.data.slice(0, 10); ui.mes = a0.data.slice(0, 7); }
  }
  const a = E.actes.find(x => x.data.slice(0, 10) === ui.dia);
  let detall;
  if (!a) {
    detall = ui.dia ? `<section class="carta" style="text-align:center">
      <p class="sub" style="margin:0 0 12px">${esc(dia(ui.dia + 'T12:00'))}: no hi ha cap assaig.</p>
      ${(() => { const c = (ui.calAssaig ||= { hora: '20:00', lloc: 'Local de la colla', pals: PALS_PER_DEFECTE, avisa: true }), futur = ui.dia >= new Date().toISOString().slice(0, 10);
        return `<div style="text-align:left">
        <div class="fila" style="gap:10px;margin-bottom:10px">
          <label class="camp" style="flex:0 0 120px;margin:0"><span>Hora</span><input class="entrada" type="time" data-ca="hora" value="${esc(c.hora)}"></label>
          <label class="camp" style="flex:1;min-width:0;margin:0"><span>Lloc</span><input class="entrada" type="text" data-ca="lloc" value="${esc(c.lloc)}"></label></div>
        ${futur && fun('pals') ? `<label class="camp"><span>Pals necessaris</span><input class="entrada" type="number" min="0" max="40" inputmode="numeric" data-ca="pals" value="${esc(c.pals)}"></label>` : ''}
        ${futur ? `<label class="interruptor">Avisa tota la colla<input type="checkbox" data-ca="avisa" ${c.avisa ? 'checked' : ''}></label>` : ''}</div>`; })()}
      <button class="boto sec" data-act="nou-acte">${ic('mes1')} Afegeix un assaig aquest dia</button></section>` : '';
  } else {
    ui.acte = a.id;
    if (!ui.marques || ui.marques.acte !== a.id) {
      ui.marques = { acte: a.id, v: Object.fromEntries(E.persones.map(x => [x.id, a.llista ? (a.llista[x.id] === true ? true : a.llista[x.id] === 'just' ? 'just' : false)
        : periodeJust(a.id, x.id)?.estat === 'aprovada' ? 'just' : a.resposta[x.id]?.v === 'si'])) };
    }
    const m = ui.marques.v;
    const n = Object.values(m).filter(v => v === true).length;
    const palsHi = Object.entries(m).filter(([, v]) => v === true).reduce((t, [id]) => t + (E.pals[id] || 0), 0);
    detall = `<div class="seccio"><h2>${esc(diaHora(a.data))}</h2>${a.llista ? '<span class="xip verd">Llista passada</span>' : '<span class="xip or">Per passar</span>'}</div>
      <div class="fila" style="margin:-4px 2px 10px">${fun('pals') ? `<span class="xip ${palsHi >= 8 ? 'verd' : 'or'}">${ic('pal')} ${palsHi === 1 ? '1 pal' : `${palsHi} pals`} entre els que hi són</span>` : ''}<span style="flex:1"></span>${botoElimina('acte', a.id, "Elimina l'assaig")}</div>
      <div class="cerca">${ic('cerca')}<input type="search" placeholder="Busca algú…" data-cerca aria-label="Busca algú"></div>
      <p class="minuscul" style="margin:0 2px 10px">Toca una persona per canviar-la: ${ic('ok')} hi és · <b>J</b> justificat (lesió, Erasmus…) · buit, no hi és.</p>
      <div class="files">${E.persones.map(x => {
        const r = a.resposta[x.id];
        return `<button class="fila-l" data-act="marca" data-p="${x.id}" data-nom="${esc(x.nom.toLowerCase())}">${av(x.id)}
          <span class="cos"><strong>${esc(x.nom)}</strong>${a.llistaText?.[x.id] && m[x.id] === 'just' ? `<span class="minuscul">Justificat: ${esc(a.llistaText[x.id])}</span>`
            : periodeJust(a.id, x.id)?.estat === 'aprovada' ? `<span class="minuscul">Justificació aprovada: ${esc(periodeJust(a.id, x.id).motiu)}</span>`
            : r?.v === 'no' ? `<span class="minuscul">Ha avisat que no${r.motiu ? ': ' + esc(r.motiu) : ''}${r.justifica ? ' (justificació per aprovar)' : ''}</span>` : r?.v === 'si' ? '<span class="minuscul">Va dir que hi seria</span>' : ''}</span>
          <span class="toc ${m[x.id] === true ? 'on' : m[x.id] === 'just' ? 'just' : ''}">${m[x.id] === true ? ic('ok') : m[x.id] === 'just' ? '<b>J</b>' : ''}</span></button>`;
      }).join('')}</div>
      <div class="fila" style="gap:8px"><button class="boto fantasma" data-act="tots" data-v="1">Tots</button><button class="boto fantasma" data-act="tots" data-v="0">Ningú</button>
      <button class="boto" style="flex:1" data-act="desa-llista">${ic('ok')} ${a.llista ? 'Desa els canvis' : 'Desa la llista'} (${n})</button></div>`;
  }
  return `<section class="carta">${calendari('cap')}
    <div class="llegenda"><span><i class="pt verd"></i>Llista passada</span><span><i class="pt or"></i>Per passar</span><span><i class="pt blau"></i>Proper</span></div></section>
    ${detall}`;
}

function rankingColla() {
  const r = E.persones.map(x => ({ ...x, pct: percentatge(x.id) })).sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0));
  const sota = r.filter(x => x.pct !== null && x.pct < MINIM).length;
  return `<section class="carta" style="display:flex;align-items:center;gap:14px">
      <span class="icona-q ${sota ? 'vermell' : 'verd'}">${ic(sota ? 'campana' : 'ok')}</span>
      <div style="flex:1"><h3>${sota} per sota del ${MINIM} %</h3><div class="minuscul">Comptats ${passats().length} assajos</div></div>
      ${sota ? `<button class="boto petit" data-act="avisa-sota">Avisa'ls</button>` : ''}</section>
    <div class="cerca">${ic('cerca')}<input type="search" placeholder="Busca algú…" data-cerca aria-label="Busca algú"></div>
    <div class="files">${r.map(x => { const rf = fun('faltes') ? resumFaltes(x.id) : null;
      return `<button class="fila-l" data-act="fitxa" data-p="${x.id}" data-nom="${esc(x.nom.toLowerCase())}">${av(x.id)}
      <span class="cos"><strong>${esc(x.nom)} ${rol(x) ? `<span class="xip or">${rol(x)}</span>` : ''}</strong>${barraP(x.pct)}${rf && (rf.lleus || rf.greus) ? `<span class="minuscul ${rf.fora ? 'text-vermell' : ''}">Faltes: ${textFaltes(rf)}</span>` : ''}</span>
      <span class="pct ${x.pct !== null && x.pct < MINIM ? 'baix' : ''}">${x.pct ?? '–'} %</span>${ic('chev', 'chev')}</button>`; }).join('')}</div>`;
}

const obligats = q => (q.qui || E.persones.map(p => p.id)).filter(id => persona(id));
const completa = q => q.arxivada || obligats(q).every(id => q.estat[id] === 'confirmat');
const fun = k => E.funcions?.[k] !== false;

// Botó d'eliminar amb confirmació: el primer toc demana "Segur?", el segon elimina.
function botoElimina(t, id, text = 'Elimina') {
  const segur = ui.confirma === `${t}:${id}`;
  if (segur) return `<span class="confirma-elim"><button class="boto petit perill segur" data-act="elimina" data-t="${t}" data-id="${id}">${ic('paperera')} Sí, elimina</button><button class="boto petit fantasma" data-act="no-eliminis">No</button></span>`;
  return `<button class="boto petit perill" data-act="elimina" data-t="${t}" data-id="${id}">${ic('paperera')} ${text}</button>`;
}

function cartaQuota(q) {
  const p = jo();
  const ob = obligats(q);
  const meu = q.estat[p.id];
  const conf = ob.filter(id => q.estat[id] === 'confirmat').length;
  const toca = ob.includes(p.id);
  const feta = completa(q);
  return `<section class="carta ${feta ? 'apagada' : ''}">
    <div class="quota-cap"><div><h3>${esc(q.titol)}</h3><div class="minuscul">${q.qui ? `${ob.length} persones` : 'Tota la colla'} · ${conf} de ${ob.length} han pagat${q.arxivada ? ' · Arxivada' : ''}</div></div><div class="import">${euros(q.import)}</div></div>
    <div class="progres"><i style="width:${ob.length ? conf / ob.length * 100 : 0}%"></i></div>
    <div class="minuscul" style="margin-bottom:14px">Recaptat ${euros(conf * q.import)} de ${euros(ob.length * q.import)}</div>
    ${!toca ? `<span class="xip">No et toca pagar-la</span>`
      : meu === 'confirmat' ? `<span class="xip verd">${ic('ok')} Pagat i confirmat</span>`
      : meu === 'pendent' ? `<div class="fila"><span class="xip or">${ic('rellotge')} Falta que ho confirmi un cap</span><button class="boto petit fantasma" data-act="desfes" data-q="${q.id}">Desfés</button></div>`
      : feta ? `<span class="xip">Tancada</span>` : `<button class="boto ample" data-act="pagat" data-q="${q.id}">${ic('ok')} Ja he pagat</button>`}
    ${p.cap ? `<details style="margin-top:14px" data-qdet="${q.id}" ${ui.qObertes.has(q.id) ? 'open' : ''}><summary class="minuscul" style="cursor:pointer;font-weight:700">Gestiona els pagaments</summary>
      <div style="margin-top:8px">${ob.map(id => {
        const s = q.estat[id];
        return `<div class="fila-l" style="padding:9px 0">${av(id, 'p')}<span class="cos"><strong>${esc(nom(id))}</strong></span>
          ${s === 'pendent' ? '<span class="xip or">Diu que ha pagat</span>' : ''}
          <button class="toc ${s === 'confirmat' ? 'on' : ''}" data-act="${s === 'confirmat' ? 'anul-la' : 'confirma'}" data-q="${q.id}" data-p="${id}" aria-label="${s === 'confirmat' ? 'Treu' : 'Confirma'} el pagament de ${esc(nom(id))}">${s === 'confirmat' ? ic('ok') : ''}</button></div>`;
      }).join('')}</div>
      <div class="fila" style="margin-top:10px">${q.arxivada ? `<button class="boto petit sec" data-act="arxiva" data-q="${q.id}">Torna-la a obrir</button>` : feta ? '' : `<button class="boto petit sec" data-act="arxiva" data-q="${q.id}">${ic('arxiu')} Tanca-la</button>`}${botoElimina('quota', q.id)}</div>
      </details>` : ''}
  </section>`;
}

// Ordre de les temporades: la més nova primer (Sant Pau és al gener; Sant Pere, al juny).
const pesTemporada = t => { const m = String(t || '').match(/(Pere|Pau)\s*(\d{4})/i); return m ? +m[2] + (/pere/i.test(m[1]) ? .5 : 0) : 0; };
const temporadaQuota = q => q.temporada || temporadaActual();

function vistaQuotes() {
  const p = jo();
  const ara = temporadaActual();
  const daquesta = E.quotes.filter(q => temporadaQuota(q) === ara);
  const obertes = daquesta.filter(q => !completa(q));
  const fetes = daquesta.filter(completa);
  // Si et queda alguna cosa per pagar d'una temporada anterior, també surt a dalt.
  const deutes = E.quotes.filter(q => temporadaQuota(q) !== ara && !completa(q) && obligats(q).includes(p.id) && q.estat[p.id] !== 'confirmat');
  const altres = [...new Set(E.quotes.map(temporadaQuota).filter(t => t !== ara))].sort((x, y) => pesTemporada(y) - pesTemporada(x));
  return `<div class="salutacio"><h1>Quotes</h1><p>Marca quan hagis pagat i un cap de colla ho confirmarà.</p></div>
    <div class="seccio"><h2>${esc(ara || 'Aquesta temporada')}</h2></div>
    ${obertes.map(cartaQuota).join('') || `<section class="carta"><p class="buit">${daquesta.length ? 'Tot pagat! 🎉' : 'Aquesta temporada encara no hi ha cap quota.'}</p></section>`}
    ${deutes.length ? `<div class="seccio"><h2>Pendent d'altres temporades</h2></div>${deutes.map(cartaQuota).join('')}` : ''}
    ${p.cap ? `<section class="carta"><h3 style="margin-bottom:14px">Nou pagament</h3>
      <label class="camp"><span>Concepte</span><input class="entrada" type="text" data-q-f="titol" value="${esc(ui.quota.titol)}" placeholder="Sopar de final de temporada"></label>
      <label class="camp"><span>Import (€)</span><input class="entrada" type="number" data-q-f="import" min="0" step="0.5" inputmode="decimal" value="${esc(ui.quota.import)}"></label>
      <label class="interruptor">Ha de pagar tota la colla<input type="checkbox" data-q-f="tots" ${ui.quota.tots ? 'checked' : ''}></label>
      ${ui.quota.tots ? '' : `<div class="camp"><span>Qui ha de pagar? (${ui.quota.qui.length})</span>
        <div class="xips-tria">${E.persones.map(x => `<button class="xip-tria ${ui.quota.qui.includes(x.id) ? 'on' : ''}" data-act="quota-persona" data-p="${x.id}">${av(x.id, 'p')}${esc(x.nom)}</button>`).join('')}</div></div>`}
      <button class="boto ample" data-act="crea-quota">${ic('envia')} Crea'l i avisa ${ui.quota.tots ? 'la colla' : 'qui ha de pagar'}</button></section>` : ''}
    ${fetes.length ? `<details class="historial" data-hist ${ui.histQ ? 'open' : ''}><summary><span>Pagades d'aquesta temporada (${fetes.length})</span>${ic('avall')}</summary>${fetes.map(cartaQuota).join('')}</details>` : ''}
    ${altres.length ? `<div class="seccio"><h2>Temporades anteriors</h2></div>` : ''}
    ${altres.map(t => {
      const qs = E.quotes.filter(q => temporadaQuota(q) === t);
      const perCobrar = qs.reduce((n, q) => n + (completa(q) ? 0 : obligats(q).filter(id => q.estat[id] !== 'confirmat').length), 0);
      return `<details class="historial" data-temp-q="${esc(t)}" ${ui.tempQ?.has(t) ? 'open' : ''}><summary><span>${esc(t)} · ${qs.length === 1 ? '1 quota' : `${qs.length} quotes`}${perCobrar ? ` · ${perCobrar} per cobrar` : ' · tot pagat'}</span>${ic('avall')}</summary>${qs.map(cartaQuota).join('')}</details>`;
    }).join('')}`;
}

// ---------- Fulls i documents de la colla (en directe des de Google) ----------
// Els fulls i documents de la colla es carreguen de la base de dades (només per als membres).
const FONTS = [];
const DOCS = [];

const dadesFull = {};
function netejaFiles(f) {
  let files = f.map(r => r.map(x => x.trim()));
  const amp = Math.max(0, ...files.map(r => { let i = r.length; while (i > 0 && !r[i - 1]) i--; return i; }));
  files = files.map(r => { const x = r.slice(0, amp); while (x.length < amp) x.push(''); return x; });
  while (files.length && files[files.length - 1].every(x => !x)) files.pop();
  return files;
}
// Llegeix el full amb JSONP (gviz): funciona amb els fulls compartits per enllaç, sense servidor.
function carregaFull(font, full, forca = false) {
  const k = `${font.id}|${full}`;
  if (dadesFull[k] && !forca && dadesFull[k].estat !== 'error') return dadesFull[k];
  dadesFull[k] = { estat: 'carregant' };
  const cb = '__full' + uid();
  const s = document.createElement('script');
  const fi = (estat, files) => {
    if (dadesFull[k]?.estat !== 'carregant') return;
    dadesFull[k] = { estat, files };
    delete window[cb]; s.remove();
    if (ui.esperaImport) { ui.esperaImport = false; importaColla(); desa(); pinta(false); }
    else if (ui.vista === 'full') pinta(false);
  };
  if (gConnectat(font.doc) && gTeToken()) {
    gLlegeix(font.doc, full).then(f => { dadesFull[k] = { estat: 'ok', files: netejaFiles(f) }; if (ui.esperaImport) { ui.esperaImport = false; importaColla(); desa(); pinta(false); } else if (ui.vista === 'full') pinta(false); })
      .catch(() => { dadesFull[k] = null; G.token = null; carregaFull(font, full, true); });
    return dadesFull[k];
  }
  window[cb] = r => r.status === 'ok' ? fi('ok', netejaFiles(r.table.rows.map(row => (row.c || []).map(c => c ? String(c.f ?? c.v ?? '') : '')))) : fi('error');
  s.onerror = () => fi('error');
  s.src = `https://docs.google.com/spreadsheets/d/${font.doc}/gviz/tq?tqx=out:json;responseHandler:${cb}&headers=0&sheet=${encodeURIComponent(full)}`;
  document.head.appendChild(s);
  setTimeout(() => fi('error'), 15000);
  return dadesFull[k];
}

function classeCel(v) {
  const s = String(v).trim().toUpperCase();
  if (/^SÍ|^SI\b/.test(s)) return 'c-si';
  if (s === 'NO') return 'c-no';
  if (/LESI|ERASMUS|JUSTIF/.test(s)) return 'c-just';
  if (s === 'NO FET' || s === 'PER CONCRETAR') return 'c-nofet';
  if (/^-?€?\s?0[,.]00\s?€?$/.test(s)) return 'c-no';
  return '';
}

// ---------- Panells visuals dels fulls ----------
// Aplica a les dades del full els canvis fets a l'app (caselles i files noves).
function fullEditat(k, d) {
  const amp = Math.max(3, d.files[0]?.length || 3);
  const files = d.files.map(r => { const x = r.slice(); while (x.length < amp) x.push(''); return x; });
  for (let i = 0; i < (E.filesNoves[k] || 0); i++) files.push(Array(amp).fill(''));
  Object.entries(E.edicions[k] || {}).forEach(([kk, v]) => { const [r, c] = kk.split(',').map(Number); if (files[r]) files[r][c] = v; });
  return files;
}
function posaCel(k, r, c, v) {
  const orig = dadesFull[k]?.files?.[r]?.[c] ?? '';
  const ed = (E.edicions[k] ||= {});
  if (v === orig) delete ed[`${r},${c}`]; else ed[`${r},${c}`] = v;
  if (!Object.keys(ed).length) delete E.edicions[k];
  // Si la persona té el full connectat amb el seu compte, el canvi s'escriu de seguida a Google.
  const [id, full] = k.split('|'), font = FONTS.find(f => f.id === id);
  if (font && gConnectat(font.doc) && v !== orig) {
    gEscriu(font.doc, full, r, c, v).then(() => {
      const d = dadesFull[k];
      if (d?.files) { while (d.files.length <= r) d.files.push(Array(d.files[0]?.length || c + 1).fill('')); while (d.files[r].length <= c) d.files[r].push(''); d.files[r][c] = v; }
      if (E.edicions[k]?.[`${r},${c}`] === v) { delete E.edicions[k][`${r},${c}`]; if (!Object.keys(E.edicions[k]).length) delete E.edicions[k]; }
      desa(); toast('Desat al full de Google'); if (ui.vista === 'full') pinta(false);
    }).catch(e => toast(e.status === 403 ? 'El teu compte no pot editar aquest full' : 'No s\'ha pogut desar a Google: queda com a canvi pendent'));
  }
}
const num = s => {
  s = String(s ?? '').trim();
  if (!/\d/.test(s)) return null;
  const x = parseFloat(s.replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
  return isNaN(x) ? null : x;
};
const dataCurta = h => { const m = String(h).match(/^(\d{1,2})\/(\d{1,2})/); return m ? `${+m[1]}/${+m[2]}` : String(h).slice(0, 6); };
const dataDe = t => { const m = String(t).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/); return m ? new Date(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2] - 1, +m[1]) : null; };
const estat = v => { const s = String(v).trim().toUpperCase(); return /^SÍ|^SI\b/.test(s) ? 'si' : s === 'NO' ? 'no' : /LESI|ERASMUS|JUSTIF|MALALT/.test(s) ? 'just' : ''; };
const ESTAT_TXT = { si: 'SÍ', no: 'NO', just: 'Lesió', '': '' };

function kpi(valor, etiqueta, to = '') {
  return `<div class="kpi ${to}"><strong>${valor}</strong><span>${etiqueta}</span></div>`;
}

// Gràfic de barres verticals (una sola sèrie, un sol color). Etiquetes només al màxim i a l'última barra.
function barresV(dades, titol, unitat) {
  if (!dades.length) return '';
  const W = 340, H = 150, b = 26, t = 18;
  const max = Math.max(1, ...dades.map(x => x.v));
  const pas = W / dades.length, amp = Math.min(34, pas - 8);
  const iMax = dades.reduce((m, x, i) => x.v > dades[m].v ? i : m, 0);
  const bars = dades.map((x, i) => {
    const h = Math.max(x.v ? 4 : 0, (H - b - t) * x.v / max), xx = i * pas + (pas - amp) / 2, y = H - b - h;
    const r = Math.min(4, h, amp / 2);
    const cami = h ? `M${xx},${H - b} V${y + r} Q${xx},${y} ${xx + r},${y} H${xx + amp - r} Q${xx + amp},${y} ${xx + amp},${y + r} V${H - b} Z` : '';
    const etiq = i === iMax || i === dades.length - 1;
    return `<g class="barra-g" data-act="info" data-t="${esc(`${x.l}: ${x.v} ${unitat}`)}">
      <rect x="${i * pas}" y="0" width="${pas}" height="${H}" fill="transparent"/>
      <path d="${cami}" class="${i === dades.length - 1 ? 'b-ult' : 'b'}"/>
      ${etiq ? `<text x="${xx + amp / 2}" y="${y - 5}" text-anchor="middle" class="v">${x.v}</text>` : ''}
      <text x="${xx + amp / 2}" y="${H - 8}" text-anchor="middle" class="l">${esc(x.l)}</text><title>${esc(`${x.l}: ${x.v} ${unitat}`)}</title></g>`;
  }).join('');
  return `<section class="carta"><h3>${titol}</h3><div class="minuscul" style="margin-bottom:8px">Toca una barra per veure'n el valor</div>
    <svg class="grafic" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titol)}"><line x1="0" x2="${W}" y1="${H - b}" y2="${H - b}" class="eix"/>${bars}</svg></section>`;
}

// Barres horitzontals amb el nom a l'esquerra i el valor a la dreta.
function barresH(dades, titol, fmt) {
  const max = Math.max(1, ...dades.map(x => x.v));
  return `<section class="carta"><h3 style="margin-bottom:12px">${titol}</h3>
    ${dades.map(x => `<div class="bh" data-act="info" data-t="${esc(`${x.l}: ${fmt(x.v)}`)}"><span class="bh-l">${esc(x.l)}</span>
      <span class="bh-b"><i style="width:${Math.max(2, x.v / max * 100)}%"></i></span><span class="bh-v">${fmt(x.v)}</span></div>`).join('')}</section>`;
}

function panellAssist(k, f) {
  const cap = jo().cap;
  const noms = [];
  for (let i = 1; i < f.length; i++) { const n = (f[i][0] || '').trim(); if (!n || /^(ASSIST|PERCENT|PASTORETS)/i.test(n)) break; noms.push({ i, n }); }
  const cols = [];
  (f[0] || []).forEach((h, j) => {
    if (!j || /concretar/i.test(h)) return;
    const vals = noms.map(x => estat(f[x.i][j] || ''));
    if (vals.some(v => v === 'si' || v === 'no')) cols.push({ j, h: dataCurta(h), vals });
  });
  if (!noms.length || !cols.length) return `<section class="carta"><p class="buit">Aquesta temporada encara no té cap assaig apuntat.</p></section>`;
  const pers = noms.map((x, r) => {
    const si = cols.filter(c => c.vals[r] === 'si').length, no = cols.filter(c => c.vals[r] === 'no').length;
    return { ...x, r, pct: si + no ? Math.round(si / (si + no) * 100) : null };
  });
  const perAssaig = cols.map(c => ({ l: c.h, v: c.vals.filter(v => v === 'si').length }));
  const mitjana = Math.round(perAssaig.reduce((a, x) => a + x.v, 0) / perAssaig.length);
  const sota = pers.filter(p => p.pct !== null && p.pct < MINIM);
  const glif = { si: ic('ok'), no: ic('no'), just: '<b>L</b>', '': '' };
  return `
    <div class="kpis">${kpi(cols.length, 'assajos fets')}${kpi(mitjana, 'persones de mitjana')}${kpi(sota.length, `per sota del ${MINIM} %`, sota.length ? 'alerta' : '')}</div>
    ${barresV(perAssaig, 'Gent a cada assaig', 'persones')}
    ${sota.length ? `<section class="carta"><h3>Per sota del ${MINIM} %</h3><div class="minuscul" style="margin-bottom:10px">No podrien sortir per la festa major</div>
      <div class="xips-tria">${sota.sort((a, b) => a.pct - b.pct).map(p => `<span class="xip vermell">${esc(p.n)} · ${p.pct} %</span>`).join('')}</div></section>` : ''}
    <section class="carta">
      <h3>Assistència de cadascú</h3>
      <div class="minuscul" style="margin-bottom:12px">${cap ? 'Toca una casella per canviar-la: SÍ → NO → lesió → buida.' : 'Toca una casella per veure-la.'}</div>
      <div class="cerca petita">${ic('cerca')}<input type="search" placeholder="Busca algú…" data-cerca aria-label="Busca algú"></div>
      <div class="mapa" style="--n:${cols.length}">
        <span></span>${cols.map(c => `<span class="mapa-cap">${esc(c.h)}</span>`).join('')}<span class="mapa-cap">%</span>
        ${pers.map(p => `<div class="mapa-fila" data-nom="${esc(p.n.toLowerCase())}"><span class="mapa-nom">${esc(p.n)}</span>
          ${cols.map(c => { const v = c.vals[p.r]; return `<button class="mc ${v}" data-act="${cap ? 'cicla' : 'info'}" data-r="${p.i}" data-c="${c.j}" data-v="${v}" data-t="${esc(`${p.n} · ${c.h}: ${ESTAT_TXT[v] || 'sense dada'}`)}" aria-label="${esc(`${p.n}, ${c.h}: ${ESTAT_TXT[v] || 'sense dada'}`)}">${glif[v]}</button>`; }).join('')}
          <span class="mapa-pct ${p.pct !== null && p.pct < MINIM ? 'baix' : ''}">${p.pct ?? '–'}</span></div>`).join('')}
      </div>
      <div class="llegenda"><span><i class="mc si mini">${ic('ok')}</i>Hi va anar</span><span><i class="mc no mini">${ic('no')}</i>No hi va anar</span><span><i class="mc just mini"><b>L</b></i>Lesió o Erasmus (no compta)</span></div>
    </section>`;
}

function llegeixEconomia(f) {
  const blocs = [];
  const w = f[0]?.length || 0;
  for (let j = 0; j < w - 1; j++) {
    const t = (f[0][j] || '').trim();
    if (!t || /^[-€\d\s,.]+$/.test(t)) continue;
    const despesa = /DESPES/i.test(t);
    const ent = []; let total = null;
    for (let i = 1; i < f.length; i++) {
      const n = (f[i][j] || '').trim(), cel = (f[i][j + 1] || '').trim();
      if (!n) { if (ent.length) break; else continue; }
      if (/^TOTAL/i.test(n)) { total = num(cel); break; }
      if (/^CONCEPTE$/i.test(n)) continue;
      ent.push({ n, v: num(cel) ?? 0, i, c: j + 1 });
    }
    if (ent.length) blocs.push({ t, ent, total, despesa });
  }
  return blocs;
}

function panellEconomia(k, f) {
  const cap = jo().cap;
  const tots = llegeixEconomia(f);
  const blocs = tots.filter(b => !b.despesa);
  const despeses = tots.filter(b => b.despesa).flatMap(b => b.ent);
  if (!tots.length) return `<section class="carta"><p class="buit">No he trobat cap concepte en aquest full.</p></section>`;
  const recaptat = blocs.reduce((a, b) => a + b.ent.reduce((s, e) => s + e.v, 0), 0);
  const gastat = despeses.reduce((a, e) => a + Math.abs(e.v), 0);
  const pendents = blocs.reduce((a, b) => a + b.ent.filter(e => !e.v).length, 0);
  return `
    <section class="carta heroi-xifra"><span class="etiq">Saldo de la caixa</span><strong>${euros(recaptat - gastat)}</strong>
      <span class="minuscul">Entrades ${euros(recaptat)} · Despeses ${euros(gastat)}<br>Calculat només amb el que hi ha apuntat al full</span></section>
    <div class="kpis">${kpi(blocs.length, 'conceptes')}${kpi(pendents, 'pagaments pendents', pendents ? 'alerta' : '')}${kpi(despeses.length, 'despeses')}</div>
    ${barresH(blocs.map(b => ({ l: b.t, v: b.ent.reduce((s, e) => s + e.v, 0) })), 'Recaptat per concepte', euros)}
    ${blocs.map((b, bi) => {
      const pagats = b.ent.filter(e => e.v > 0);
      const falten = b.ent.filter(e => !e.v);
      const tipic = pagats.map(e => e.v).sort((x, y) => pagats.filter(e => e.v === y).length - pagats.filter(e => e.v === x).length)[0] || 10;
      return `<section class="carta">
        <div class="quota-cap"><div><h3>${esc(b.t)}</h3><div class="minuscul">${pagats.length} de ${b.ent.length} han pagat</div></div><div class="import">${euros(pagats.reduce((s, e) => s + e.v, 0))}</div></div>
        <div class="progres"><i style="width:${pagats.length / b.ent.length * 100}%"></i></div>
        ${falten.length ? `<div class="minuscul" style="margin:10px 0 6px">Falta que paguin:</div><div class="xips-tria">${falten.map(e => `<span class="xip vermell">${esc(e.n)}</span>`).join('')}</div>` : `<span class="xip verd" style="margin-top:10px">${ic('ok')} Tothom ha pagat</span>`}
        <details style="margin-top:12px" data-qdet="eco${bi}" ${ui.qObertes.has('eco' + bi) ? 'open' : ''}><summary class="minuscul" style="cursor:pointer;font-weight:700">${cap ? 'Gestiona els pagaments' : 'Mira-ho tot'}</summary>
          ${b.ent.map(e => `<div class="fila-l" style="padding:9px 0">${avNom(e.n, 'p')}<span class="cos"><strong>${esc(e.n)}</strong></span><span class="minuscul">${euros(e.v)}</span>
            ${cap ? `<button class="toc ${e.v ? 'on' : ''}" data-act="paga-full" data-r="${e.i}" data-c="${e.c}" data-v="${e.v ? '0' : tipic}" aria-label="${e.v ? 'Marca com a no pagat' : 'Marca com a pagat'}: ${esc(e.n)}">${e.v ? ic('ok') : ''}</button>` : ''}</div>`).join('')}
        </details>
      </section>`;
    }).join('')}
    ${despeses.length ? barresH(despeses.map(e => ({ l: e.n, v: Math.abs(e.v) })).sort((x, y) => y.v - x.v).slice(0, 8), despeses.length > 8 ? `Les 8 despeses més grans (de ${despeses.length})` : 'Despeses', euros) : ''}`;
}

function llegeixEspera(f) {
  const hi = f.findIndex(r => r.some(c => /^NOM/i.test((c || '').trim())));
  if (hi < 0) return null;
  const h = f[hi].map(c => (c || '').trim().toUpperCase());
  const cn = h.findIndex(c => /^NOM/.test(c)), cd = h.findIndex(c => /DATA/.test(c));
  // Si la columna del telèfon no té títol, es busca la que té números de telèfon.
  let ct = h.findIndex(c => /TEL/.test(c));
  if (ct < 0) ct = h.findIndex((c, j) => j !== cn && j !== cd && f.slice(hi + 1).some(r => /^\+?[\d\s]{9,}$/.test((r[j] || '').trim())));
  const titol = f.slice(0, hi).flat().find(c => (c || '').trim()) || '';
  const gent = [];
  for (let i = hi + 1; i < f.length; i++) {
    const n = (f[i][cn] || '').trim();
    if (n) gent.push({ i, n, tel: ct >= 0 ? (f[i][ct] || '').trim() : '', data: cd >= 0 ? (f[i][cd] || '').trim() : '' });
  }
  return { titol, gent, cn, ct, cd };
}

function panellEspera(k, f) {
  const cap = jo().cap;
  const L = llegeixEspera(f);
  if (!L) return `<section class="carta"><p class="buit">No he trobat la llista en aquest full.</p></section>`;
  const avui = avui0();
  const dies = p => { const d = dataDe(p.data); return d ? Math.round((avui - d) / 864e5) : null; };
  const ordenats = L.gent.slice().sort((a, b) => (dataDe(a.data) || 0) - (dataDe(b.data) || 0));
  const primer = ordenats.find(p => dies(p) !== null && dies(p) >= 0);
  const perMes = {};
  L.gent.forEach(p => { const d = dataDe(p.data); if (d) { const m = d.toLocaleDateString('ca-ES', { month: 'short', year: '2-digit' }); perMes[m] = (perMes[m] || 0) + 1; } });
  return `
    <div class="kpis">${kpi(L.gent.length, 'persones esperant')}${kpi(primer ? dies(primer) : '–', 'dies esperant la primera')}</div>
    ${L.gent.length >= 4 ? barresV(Object.entries(perMes).map(([l, v]) => ({ l, v })), 'Sol·licituds per mes', 'sol·licituds') : ''}
    <section class="carta"><h3>${esc(maj(L.titol.toLowerCase()) || 'Llista')}</h3><div class="minuscul" style="margin-bottom:6px">Per ordre d'arribada</div>
      ${ordenats.map((p, n) => { const d = dies(p); return `<div class="fila-l" style="padding:12px 0"><span class="posicio">${n + 1}</span>
        <span class="cos"><strong>${esc(p.n)}</strong><span class="minuscul">${p.data ? `Des del ${esc(p.data)}${d !== null && d >= 0 ? ` · fa ${d} dies` : ''}` : 'Sense data'}</span></span>
        ${p.tel ? `<a class="boto petit sec" href="tel:${esc(p.tel.replace(/\s/g, ''))}" aria-label="Truca a ${esc(p.n)}">${ic('telefon')}</a>` : ''}
        ${cap ? `<button class="boto petit ${ui.confirma === 'entra:' + p.i ? '' : 'fantasma'}" data-act="entra-colla" data-r="${p.i}" data-n="${esc(p.n)}">${ui.confirma === 'entra:' + p.i ? 'Segur?' : 'Entra'}</button>` : ''}</div>`; }).join('') || '<p class="buit">No hi ha ningú esperant.</p>'}
    </section>
    ${cap ? `<section class="carta"><h3 style="margin-bottom:12px">Afegeix algú a la llista</h3>
      <label class="camp"><span>Nom</span><input class="entrada" type="text" data-esp="n" value="${esc(ui.esp?.n || '')}"></label>
      <label class="camp"><span>Telèfon</span><input class="entrada" type="tel" inputmode="tel" data-esp="tel" value="${esc(ui.esp?.tel || '')}"></label>
      <button class="boto ample" data-act="afegeix-espera">${ic('mes1')} Afegeix</button></section>` : ''}`;
}

function vistaFull() {
  const font = FONTS.find(f => f.id === ui.font);
  const full = font.fulls.includes(ui.fullNom) ? ui.fullNom : font.fulls[0];
  ui.fullNom = full;
  const k = `${font.id}|${full}`;
  const d = carregaFull(font, full);
  // Des de l'app, les faltes es canvien a la fitxa (amb motiu i avís), no a les caselles.
  const cap = jo().cap && font.id !== 'faltes';
  const nEd = Object.keys(E.edicions[k] || {}).length + (E.filesNoves[k] || 0);
  const taula = ui.modeTaula;
  let cos;
  if (d.estat === 'carregant') cos = `<section class="carta"><p class="buit"><span class="girant"></span> Llegint el full de Google…</p></section>`;
  else if (d.estat === 'error') cos = `<section class="carta" style="text-align:center"><p class="sub">No s'ha pogut llegir el full. Potser no hi ha connexió.</p><button class="boto sec" data-act="recarrega">Torna-ho a provar</button></section>`;
  else if (!taula) {
    const f = fullEditat(k, d);
    cos = font.id === 'assist' ? panellAssist(k, f) : font.id === 'economia' ? panellEconomia(k, f) : font.id === 'faltes' ? panellFaltes(f) : panellEspera(k, f);
  } else {
    const ed = E.edicions[k] || {};
    const files = fullEditat(k, d);
    cos = `<div class="cerca">${ic('cerca')}<input type="search" placeholder="Busca a la primera columna…" data-cerca aria-label="Busca"></div>
      <div class="taula-wrap"><table class="taula">${files.map((r, i) => `<tr ${i ? `data-nom="${esc((r[0] || '').toLowerCase())}"` : ''}>${r.map((val, j) => {
      const kk = `${i},${j}`, tag = i === 0 ? 'th' : 'td', editant = cap && ui.cel === kk;
      return `<${tag} class="${classeCel(val)} ${kk in ed || i >= d.files.length ? 'editada' : ''}" ${cap ? `data-act="cel" data-k="${kk}"` : ''}>${editant ? `<input class="cel-in" data-cel="${kk}" value="${esc(val)}" aria-label="Casella">` : esc(val)}</${tag}>`;
    }).join('')}</tr>`).join('')}</table></div>
      ${cap ? `<button class="boto ample sec" data-act="afegeix-fila" style="margin-top:12px">${ic('mes1')} Afegeix una fila</button>` : ''}`;
  }
  return `<div class="cap-full"><button class="boto petit fantasma" data-act="torna">${ic('chev', 'gira')} Tornar</button>
      <a class="boto petit sec" href="https://docs.google.com/spreadsheets/d/${font.doc}" target="_blank" rel="noopener">${ic('obre')} Obre a Google</a></div>
    <div class="salutacio"><h1>${esc(font.titol)}</h1><p>${font.id === 'faltes' ? "Les faltes de l'app i les del full, sempre iguals." : cap ? 'Ho pots veure i canviar.' : 'Només lectura. Els caps de colla hi poden fer canvis.'} <span class="xip verd">${ic('directe')} En directe</span></p></div>
    ${font.fulls.length > 1 ? `<div class="selector-acte">${font.fulls.map(f => `<button class="${f === full ? 'actiu' : ''}" data-act="tria-full" data-f="${esc(f)}"><strong>${esc(f)}</strong></button>`).join('')}</div>` : ''}
    ${cap && (G.actiu ? !gConnectat(font.doc) : !compte()) ? `<button class="carta sync avis-connecta" data-act="ves-connecta"><span class="g-logo">G</span><span style="flex:1;text-align:left"><strong>Connecta el teu compte de Google</strong><span class="minuscul" style="display:block">Sense això, els canvis no arribaran al full. Toca per connectar-lo.</span></span>${ic('chev', 'chev')}</button>` : ''}
    <div class="pestanyes"><button class="${taula ? '' : 'actiu'}" data-act="mode-full" data-m="0">${ic('assistencia')} Resum</button><button class="${taula ? 'actiu' : ''}" data-act="mode-full" data-m="1">${ic('taula')} Taula</button></div>
    ${cap && nEd ? `<section class="carta sync"><span class="icona-q or">${ic('rellotge')}</span><div style="flex:1"><h3>${nEd} ${nEd === 1 ? 'canvi pendent' : 'canvis pendents'}</h3><div class="minuscul">${compte() ? `A l'app real es desaran al moment amb el teu compte (${esc(compte().correu)}).` : 'Al prototip es queden aquí. Connecta el teu compte de Google perquè arribin al full.'}</div></div><button class="boto petit fantasma" data-act="desfes-edicions">Desfés-los</button></section>` : ''}
    ${cos}`;
}

// Converteix "4/10/2026" en una data ISO (hora per defecte, 20:00).
function llegeixData(t) {
  const m = String(t).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}T20:00` : null;
}

// ---------- Format del full ----------
// Quan l'app escriu en caselles que no tenien format (columna o concepte nous), hi copia el format,
// els desplegables i els colors condicionals del tros del costat, perquè quedi igual que la resta del full.
async function propietatsFull(doc, full) {
  const info = await gApi(`https://sheets.googleapis.com/v4/spreadsheets/${doc}?fields=sheets.properties(sheetId,title,gridProperties)`);
  const p = info.sheets.map(x => x.properties).find(x => x.title === full);
  if (!p) throw new Error('No trobo la pestanya');
  return { sheetId: p.sheetId, files: p.gridProperties?.rowCount || 0, cols: p.gridProperties?.columnCount || 0 };
}
// orig: { f0, f1, c0, c1 } (índexs des de 0, final exclòs); dest: { f0, c0 }. Si el full és massa petit, s'amplia.
function copiaFormat(prop, orig, dest) {
  const reqs = [];
  const altF = orig.f1 - orig.f0, ampC = orig.c1 - orig.c0;
  if (dest.c0 + ampC > prop.cols) reqs.push({ appendDimension: { sheetId: prop.sheetId, dimension: 'COLUMNS', length: dest.c0 + ampC - prop.cols } });
  if (dest.f0 + altF > prop.files) reqs.push({ appendDimension: { sheetId: prop.sheetId, dimension: 'ROWS', length: dest.f0 + altF - prop.files } });
  const source = { sheetId: prop.sheetId, startRowIndex: orig.f0, endRowIndex: orig.f1, startColumnIndex: orig.c0, endColumnIndex: orig.c1 };
  const destination = { sheetId: prop.sheetId, startRowIndex: dest.f0, endRowIndex: dest.f0 + altF, startColumnIndex: dest.c0, endColumnIndex: dest.c0 + ampC };
  for (const pasteType of ['PASTE_FORMAT', 'PASTE_CONDITIONAL_FORMATTING']) reqs.push({ copyPaste: { source, destination, pasteType } });
  return reqs;
}
const aplicaFormat = (doc, reqs) => reqs.length
  ? gApi(`https://sheets.googleapis.com/v4/spreadsheets/${doc}:batchUpdate`, { method: 'POST', body: JSON.stringify({ requests: reqs }) })
  : null;

// Passa la llista d'un assaig al full de la temporada actual (amb el compte de Google de qui la passa).
// Si encara no hi ha columna per a aquest dia, s'aprofita la primera columna buida o “Per concretar”.
async function escriuLlistaAlFull(a) {
  const font = FONTS[0], full = temporadaActual();
  const f = await gLlegeix(font.doc, full);
  const cap = f[0] || [];
  const cn = Math.max(0, cap.findIndex(h => /^PASTORETS$/i.test(String(h).trim())));
  const dataA = a.data.slice(0, 10);
  let col = cap.findIndex((h, j) => j > cn && llegeixData(h)?.slice(0, 10) === dataA);
  const ranges = [];
  if (col < 0) {
    col = cap.findIndex((h, j) => j > cn && (!String(h).trim() || /per concretar/i.test(h)));
    if (col < 0) {
      // No queda cap columna preparada: se n'agafa una de nova a la dreta i s'hi copia el format de l'últim assaig.
      col = Math.max(cap.length, 1);
      let orig = -1;
      cap.forEach((h, j) => { if (j > cn && j < col && llegeixData(h)) orig = j; });
      if (orig >= 0) {
        const prop = await propietatsFull(font.doc, full);
        await aplicaFormat(font.doc, copiaFormat(prop, { f0: 0, f1: Math.max(f.length, 1), c0: orig, c1: orig + 1 }, { f0: 0, c0: col }));
      }
    }
    const [Y, M, D] = dataA.split('-');
    ranges.push({ range: `'${full}'!${lletraCol(col)}1`, values: [[`${+D}/${+M}/${Y}`]] });
  }
  const net = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  for (let i = 1; i < f.length; i++) {
    const n = (f[i]?.[cn] || '').trim();
    if (!n || /^(ASSIST|PERCENT|PASTORETS)/i.test(n)) break;
    const p = E.persones.find(x => net(x.nom) === net(n));
    if (!p) continue;
    const v = a.llista[p.id], actual = f[i][col] || '';
    // Les caselles del full només admeten SÍ, SÍ (TARD), NO, Lesió, ERASMUS i NO FET.
    const nou = v === true ? (/^SÍ/i.test(actual) ? actual : 'SÍ') : v === 'just' ? (/^(Lesió|ERASMUS)$/i.test(actual) ? actual : opcioJust(a.llistaText?.[p.id])) : 'NO';
    if (nou !== actual) ranges.push({ range: `'${full}'!${lletraCol(col)}${i + 1}`, values: [[nou]] });
  }
  if (ranges.length) await gApi(`https://sheets.googleapis.com/v4/spreadsheets/${font.doc}/values:batchUpdate`,
    { method: 'POST', body: JSON.stringify({ valueInputOption: 'USER_ENTERED', data: ranges }) });
}
const temporadaActual = () => E.temporada || FONTS[0]?.fulls?.[0];

// Errors de Google amb el motiu exacte (per poder-los arreglar), i un consell si és l'app instal·lada.
function errorGoogle(e, text) {
  const tipus = e?.type || e?.error || e?.status || e?.message || 'desconegut';
  if (tipus === 'popup_closed') return toast('Inici de sessió cancel·lat');
  if (tipus === 'popup_failed_to_open') return toast('El mòbil ha bloquejat la finestra de Google. Permet les finestres emergents i torna-ho a provar.');
  console.warn('Google:', e);
  toast(`${text} (motiu: ${String(tipus).slice(0, 60)}).${INSTAL·LADA ? " Prova-ho des d'un ordinador." : ''}`);
}
const opcioJust = motiu => /erasmus/i.test(motiu || '') ? 'ERASMUS' : 'Lesió';

// ---------- Persones al full d'assistència ----------
// La pestanya de la temporada té dues taules amb els noms (assistència a dalt i percentatges a sota).
// Afegir, canviar el nom o treure algú es fa a totes dues, amb el compte de Google del cap.
const MARCA_ASSIST = /^(SÍ|SI|NO|LESIÓ|LESIO|ERASMUS|SÍ \(TARD\))$/i;
async function escriuPersonaAlFull(accio, nomVell, nomNou) {
  const font = FONTS[0], full = temporadaActual();
  const info = await gApi(`https://sheets.googleapis.com/v4/spreadsheets/${font.doc}?fields=sheets.properties(sheetId,title)`);
  const sheetId = info.sheets.map(x => x.properties).find(x => x.title === full)?.sheetId;
  if (sheetId === undefined) throw new Error('No trobo la pestanya');
  const f = await gLlegeix(font.doc, full);
  const taules = [];
  f.forEach((fila, i) => fila.forEach((c, j) => { if (/^PASTORETS$/i.test(String(c).trim())) taules.push({ cap: i, col: j }); }));
  for (const t of taules) {
    t.files = [];
    for (let i = t.cap + 1; i < f.length; i++) {
      const n = String(f[i]?.[t.col] || '').trim();
      if (!n || /^(ASSIST|PERCENT|PASTORETS)/i.test(n)) break;
      t.files.push({ fila: i, nom: n });
    }
  }
  const ts = taules.filter(t => t.files.length).sort((a, b) => b.cap - a.cap); // de baix a dalt: els índexs no es mouen
  if (!ts.length) throw new Error('No trobo la llista de noms');
  const troba = (t, n) => t.files.find(x => netNom(x.nom) === netNom(n));
  const reqs = [], valors = [];
  const cel = (i, j, v) => valors.push({ range: `'${full}'!${lletraCol(j)}${i + 1}`, values: [[v]] });

  if (accio === 'canvia') {
    ts.forEach(t => { const x = troba(t, nomVell); if (x) cel(x.fila, t.col, nomNou); });
  } else if (accio === 'treu') {
    ts.forEach(t => { const x = troba(t, nomVell); if (x) reqs.push({ deleteDimension: { range: { sheetId, dimension: 'ROWS', startIndex: x.fila, endIndex: x.fila + 1 } } }); });
  } else if (accio === 'afegeix') {
    if (ts.some(t => troba(t, nomNou))) return;
    // De dalt a baix: primer la taula d'assistència i després la de percentatges, perquè les fórmules de sota
    // (que llegeixen la fila de dalt de cada persona) quedin apuntant a la persona correcta.
    let desplaçament = 0;
    [...ts].sort((x, y) => x.cap - y.cap).forEach(t => {
      // Ordre alfabètic. Si va l'última, s'insereix abans de l'última persona i se'n fa una còpia (així els rangs s'amplien).
      const pos = t.files.findIndex(x => nomNou.localeCompare(x.nom, 'ca', { sensitivity: 'base' }) < 0);
      const ultim = pos < 0;
      const original = ultim ? t.files.at(-1).fila : t.files[pos].fila;
      const at = original + desplaçament;
      const rang = i => ({ sheetId, startRowIndex: i, endRowIndex: i + 1 });
      reqs.push({ insertDimension: { range: { sheetId, dimension: 'ROWS', startIndex: at, endIndex: at + 1 }, inheritFromBefore: false } });
      reqs.push({ copyPaste: { source: rang(at + 1), destination: rang(at), pasteType: 'PASTE_NORMAL' } });
      const fila = ultim ? at + 1 : at;
      cel(fila, t.col, nomNou);
      // La fila nova surt copiada d'una persona: se'n treuen les marques (SÍ, NO, Lesió…) i es deixen les fórmules i els “NO FET”.
      (f[original] || []).forEach((v, j) => { if (j !== t.col && MARCA_ASSIST.test(String(v).trim())) cel(fila, j, ''); });
      desplaçament++;
    });
  }
  if (reqs.length) await gApi(`https://sheets.googleapis.com/v4/spreadsheets/${font.doc}:batchUpdate`, { method: 'POST', body: JSON.stringify({ requests: reqs }) });
  if (valors.length) await gApi(`https://sheets.googleapis.com/v4/spreadsheets/${font.doc}/values:batchUpdate`,
    { method: 'POST', body: JSON.stringify({ valueInputOption: 'USER_ENTERED', data: valors }) });
}
// Abans de tocar la colla: amb el núvol, cal el compte de Google (els canvis van primer al full).
async function colla(accio, nomVell, nomNou) {
  if (!nuvolActiu()) return true;
  if (senseFull(FONTS[0]?.doc, 'la colla també es canvia al full')) return false;
  try { await escriuPersonaAlFull(accio, nomVell, nomNou); return true; }
  catch (e) { toast(e.status === 403 ? 'El teu compte no pot editar el full' : "No s'ha pogut canviar al full. Torna-ho a provar."); return false; }
}

// ---------- Pagaments al full d'economia ----------
// Cada concepte és un bloc de columnes: títol a dalt, noms a sota i l'import al costat. Pagat = import més gran que zero.
const netNom = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
function blocsEconomia(f) {
  const blocs = [];
  (f[0] || []).forEach((t, j) => {
    t = String(t || '').trim();
    if (!t || (/^[\d\s€$.,-]+$/.test(t))) return;
    const files = [];
    for (let i = 1; i < f.length; i++) {
      const n = String(f[i]?.[j] || '').trim();
      if (!n || /^TOTAL/i.test(n)) break;
      files.push({ fila: i, nom: n });
    }
    blocs.push({ titol: t, col: j, files });
  });
  return blocs;
}
async function escriuPagamentAlFull(q, pid, pagat) {
  const font = FONTS.find(x => x.id === 'economia'); if (!font) return;
  const full = font.fulls[0];
  const f = await gLlegeix(font.doc, full);
  const blocs = blocsEconomia(f);
  let b = blocs.find(x => netNom(x.titol) === netNom(q.titol));
  const ranges = [];
  const formats = [];
  let prop = null;
  const props = async () => prop || (prop = await propietatsFull(font.doc, full));
  if (!b) {
    if (!pagat) return;
    let col = blocs.length ? Math.max(...blocs.map(x => x.col)) + 3 : 0;
    while (String(f[0]?.[col] || '').trim()) col += 3;
    // Concepte nou: el bloc (títol, noms i imports) agafa el format de l'últim concepte del full.
    const model = blocs.reduce((m, x) => (!m || x.col > m.col ? x : m), null);
    if (model) formats.push(...copiaFormat(await props(), { f0: 0, f1: Math.max(f.length, 2), c0: model.col, c1: model.col + 2 }, { f0: 0, c0: col }));
    b = { titol: q.titol, col, files: [], nou: true };
    ranges.push({ range: `'${full}'!${lletraCol(col)}1`, values: [[q.titol]] });
  }
  const fila = b.files.find(x => netNom(x.nom) === netNom(nom(pid)));
  let i = fila?.fila;
  if (i === undefined) {
    if (!pagat) return;
    i = (b.files.at(-1)?.fila ?? 0) + 1;
    if (String(f[i]?.[b.col] || '').trim()) { const e = new Error('ple'); e.ple = true; throw e; }
    // Persona nova al final d'un concepte: la fila agafa el format de la persona de sobre.
    if (!b.nou && b.files.length) formats.push(...copiaFormat(await props(), { f0: i - 1, f1: i, c0: b.col, c1: b.col + 2 }, { f0: i, c0: b.col }));
    ranges.push({ range: `'${full}'!${lletraCol(b.col)}${i + 1}`, values: [[nom(pid)]] });
  }
  await aplicaFormat(font.doc, formats);
  ranges.push({ range: `'${full}'!${lletraCol(b.col + 1)}${i + 1}`, values: [[pagat ? q.import : 0]] });
  await gApi(`https://sheets.googleapis.com/v4/spreadsheets/${font.doc}/values:batchUpdate`,
    { method: 'POST', body: JSON.stringify({ valueInputOption: 'USER_ENTERED', data: ranges }) });
}
async function canviaPagament(qid, pid, pagat) {
  const q = E.quotes.find(x => x.id === qid);
  const eco = FONTS.find(x => x.id === 'economia');
  if (nuvolActiu() && eco) {
    if (senseFull(eco.doc, "tria el full d'economia: els pagaments es desen al full")) return false;
    try { await escriuPagamentAlFull(q, pid, pagat); }
    catch (e) { toast(e.ple ? "Al bloc d'aquest concepte del full no hi cap ningú més: afegeix-hi una fila" : e.status === 403 ? "El teu compte no pot editar el full d'economia" : "No s'ha pogut desar al full. Torna-ho a provar."); return true; }
  }
  if (pagat) q.estat[pid] = 'confirmat'; else delete q.estat[pid];
  toast(pagat ? `Pagament de ${nom(pid)} confirmat` : `Pagament de ${nom(pid)} tret`);
  if (pagat && pid !== E.jo) avisa('pagat-ok', { concepte: q.titol, import: euros(q.import) }, [pid], 'pagament');
  return true;
}

// ---------- Justificacions ----------
// Una justificació és un període: del dia de l'assaig on es demana fins al dia “fins”.
// Cobreix tots els assajos d'aquells dies, també els que es creïn més tard.
// La resposta pròpia d'un assaig (per exemple, “hi seré”) mana sobre el període.
function periodeJust(aid, pid) {
  const a = E.actes.find(x => x.id === aid); if (!a) return null;
  const propia = a.resposta[pid];
  if (propia && !propia.justifica) return null;
  const d = a.data.slice(0, 10);
  const fonts = propia?.justifica ? [a] : E.actes;
  for (const y of fonts) {
    const r = y.resposta?.[pid];
    if (!r?.justifica) continue;
    const ini = y.data.slice(0, 10), fi = r.fins && r.fins > ini ? r.fins : ini;
    if (d >= ini && d <= fi) return { clau: `${y.id}|${pid}`, motiu: r.motiu, ini, fi, estat: E.justificacions[`${y.id}|${pid}`] || 'pendent' };
  }
  return null;
}
const diaCurt = d => { const [, m, dd] = d.split('-'); return `${+dd}/${+m}`; };
const textPeriode = pj => pj.fi > pj.ini ? `del ${diaCurt(pj.ini)} al ${diaCurt(pj.fi)}` : dia(pj.ini + 'T12:00');

function estatJustificacio(aid, pid) {
  const pj = periodeJust(aid, pid);
  if (!pj) return '';
  const quan = pj.fi > pj.ini ? ` (fins al ${diaCurt(pj.fi)})` : '';
  return pj.estat === 'aprovada' ? `<span class="xip verd">${ic('ok')} Justificació aprovada${quan}</span>`
    : pj.estat === 'rebutjada' ? `<span class="xip vermell">Un cap no l'ha aprovada</span>`
    : `<span class="xip or">${ic('rellotge')} Justificació per aprovar${quan}</span>`;
}
// Assajos amb la llista ja passada on una justificació aprovada encara surt com a falta (al full i a l'app).
function actesJustSenseFull(k) {
  const p = k.split('|')[1];
  return E.actes.filter(x => x.llista && periodeJust(x.id, p)?.clau === k && x.llista[p] === false);
}
async function aplicaJustAlFull(k, estat) {
  const p = k.split('|')[1], motiu = periodeJust(k.split('|')[0], p)?.motiu;
  for (const a of E.actes.filter(x => x.llista && periodeJust(x.id, p)?.clau === k && x.llista[p] !== true)) {
    a.llista[p] = estat === 'aprovada' ? 'just' : false;
    if (estat === 'aprovada') (a.llistaText ||= {})[p] = motiu; else delete a.llistaText?.[p];
    if (nuvolActiu() && potEscriureFull(FONTS[0]?.doc)) await escriuLlistaAlFull(a).catch(() => toast("No s'ha pogut desar al full"));
  }
}
function cartaPendentsFull() {
  const pendents = Object.entries(E.justificacions).filter(([k, e]) => e === 'aprovada' && persona(k.split('|')[1]) && actesJustSenseFull(k).length);
  if (!pendents.length) return '';
  return `<section class="carta"><h3 style="margin:0 0 4px">Justificacions pendents al full</h3>
    <p class="minuscul" style="margin:0 0 10px">Estan aprovades, però aquests assajos ja tenien la llista passada i al full encara surten com a falta. Cal un compte de Google que pugui editar el full.</p>
    ${pendents.map(([k]) => {
      const p = k.split('|')[1], pj = periodeJust(k.split('|')[0], p), n = actesJustSenseFull(k).length;
      return `<div class="fila-l" style="padding:10px 0;align-items:flex-start">${av(p)}<span class="cos"><strong>${esc(nom(p))}: ${esc(pj?.motiu || '')}</strong>
        <span class="minuscul">${n} ${n === 1 ? 'assaig' : 'assajos'} per desar al full</span>
        <span class="fila" style="gap:8px;margin-top:8px"><button class="boto petit" data-act="just-al-full" data-k="${k}">${ic('ok')} Desa-ho al full</button></span></span></div>`;
    }).join('')}</section>`;
}

function cartaJustificacions() {
  const peticions = [];
  E.actes.forEach(a => Object.entries(a.resposta).forEach(([pid, r]) => {
    if (!r?.justifica || E.justificacions[`${a.id}|${pid}`] || !persona(pid)) return;
    peticions.push({ pid, motiu: r.motiu, clau: `${a.id}|${pid}`, pj: periodeJust(a.id, pid) });
  }));
  if (!peticions.length) return '';
  return `<section class="carta destacada"><h3 style="margin:0 0 4px">Justificacions per aprovar</h3>
    <p class="minuscul" style="margin:0 0 10px">Si l'aproves, aquells dies sortirà com a justificat a la llista i al full, també als assajos que es creïn més endavant.</p>
    ${peticions.map(g => {
      const n = E.actes.filter(a => periodeJust(a.id, g.pid)?.clau === g.clau).length;
      return `<div class="fila-l" style="padding:10px 0;align-items:flex-start">${av(g.pid)}<span class="cos"><strong>${esc(nom(g.pid))}: ${esc(g.motiu)}</strong>
        <span class="minuscul">${esc(maj(textPeriode(g.pj)))}${n > 1 ? ` · ${n} assajos de moment` : ''}</span>
        <span class="fila" style="gap:8px;margin-top:8px"><button class="boto petit" data-act="justifica" data-k="${g.clau}" data-e="aprovada">${ic('ok')} Aprova</button>
        <button class="boto petit fantasma" data-act="justifica" data-k="${g.clau}" data-e="rebutjada">Rebutja</button></span></span></div>`;
    }).join('')}</section>`;
}

// ---------- Faltes (gomets) ----------
// 4 lleus = 1 greu; 4 greus = no surt per la festa major (igual que les fórmules del full de faltes).
// L'app proposa faltes soles i un cap les confirma (lleu o greu) o les descarta:
//  · qui no va venir a un assaig sense haver dit «no hi seré» (ni tenir-ho justificat);
//  · qui no va votar una enquesta abans del termini.
// Només compta el que passa des que hi ha l'app (FALTES_DES).
const FALTES_DES = '2026-12-11';
const LLEUS_PER_GREU = 4, GREUS_FORA = 4;
const faltesDe = pid => (E.faltes || []).filter(f => f.persona === pid && f.estat === 'confirmada');
function resumFaltes(pid) {
  const fs = faltesDe(pid), lleus = fs.filter(f => f.tipus === 'lleu').length, greus = fs.filter(f => f.tipus === 'greu').length;
  const total = greus + Math.floor(lleus / LLEUS_PER_GREU);
  return { lleus, greus, total, fora: total >= GREUS_FORA };
}
const textFaltes = r => `${r.lleus} ${r.lleus === 1 ? 'lleu' : 'lleus'} · ${r.greus} ${r.greus === 1 ? 'greu' : 'greus'}${r.lleus >= LLEUS_PER_GREU ? ` (comptant les lleus, ${r.total} ${r.total === 1 ? 'greu' : 'greus'})` : ''}`;
function faltesProposades(pid = null) {
  if (!fun('faltes')) return [];
  const ja = new Set((E.faltes || []).map(f => f.clau).filter(Boolean));
  const qui = pid ? E.persones.filter(x => x.id === pid) : E.persones;
  const out = [];
  passats().filter(a => a.data.slice(0, 10) >= FALTES_DES).forEach(a => qui.forEach(x => {
    if (a.llista[x.id] !== false || a.resposta[x.id]?.v === 'no' || periodeJust(a.id, x.id)) return;
    const clau = `abs|${a.id}|${x.id}`;
    if (!ja.has(clau)) out.push({ clau, persona: x.id, tipus: 'lleu', data: a.data.slice(0, 10), motiu: `No va venir a l'assaig del ${diaCurt(a.data.slice(0, 10))} sense avisar` });
  }));
  if (fun('enquestes')) E.enquestes.filter(v => v.temporada === temporadaActual() && v.fins && v.fins.slice(0, 10) >= FALTES_DES && new Date(v.fins) < new Date()).forEach(v => {
    const han = new Set(v.opcions.flatMap(o => o.vots));
    qui.filter(x => !han.has(x.id)).forEach(x => {
      const clau = `vot|${v.id}|${x.id}`;
      if (!ja.has(clau)) out.push({ clau, persona: x.id, tipus: 'lleu', data: v.fins.slice(0, 10), motiu: `No va votar “${v.titol}” abans del termini` });
    });
  });
  return out;
}
// Avís a la persona quan li posen una falta, amb el recompte.
function avisaFalta(pid, tipus, motiu) {
  if (pid === E.jo) return;
  const rf = resumFaltes(pid);
  avisa('falta-posada', { tipus, motiu, recompte: textFaltes(rf) + (rf.fora ? ' (amb aquestes faltes no pots sortir per la festa major)' : '') }, [pid], 'avis');
}
const filaProposta = f => `<div class="fila-l" style="padding:10px 0;align-items:flex-start">${av(f.persona)}<span class="cos"><strong>${esc(nom(f.persona))}</strong>
  <span class="minuscul">${esc(f.motiu)}</span>
  <span class="fila" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="boto petit" data-act="falta-posa" data-k="${esc(f.clau)}" data-t="lleu">Lleu</button>
  <button class="boto petit perill" data-act="falta-posa" data-k="${esc(f.clau)}" data-t="greu">Greu</button>
  <button class="boto petit fantasma" data-act="falta-posa" data-k="${esc(f.clau)}" data-t="descarta">No és falta</button></span></span></div>`;
function cartaFaltesPerRevisar() {
  const ps = faltesProposades();
  if (!ps.length) return '';
  return `<section class="carta destacada"><h3 style="margin:0 0 4px">Faltes per revisar (${ps.length})</h3>
    <p class="minuscul" style="margin:0 0 10px">L'app les ha trobat sola. Tria si és lleu o greu, o si no ho és. ${LLEUS_PER_GREU} lleus fan 1 greu; amb ${GREUS_FORA} greus no es pot sortir per la festa major.</p>
    ${ps.map(filaProposta).join('')}</section>`;
}

// ---------- Faltes al full ----------
// Van en tots dos sentits: aquí, de l'app al full; del full a l'app ho fa la funció “full” cada 5 minuts. Cada falta ocupa una casella (“Falta Lleu” o “Falta Greu”) de la fila
// de la persona. `alFull` diu si la falta ja hi és escrita; el que queda pendent s'hi passa quan obre l'app un cap amb
// el full connectat. Només es toquen les caselles d'aquestes faltes: el que s'hagi escrit a mà al full no es perd.
const TEXT_FALTA = { lleu: 'Falta Lleu', greu: 'Falta Greu' };
const fontFaltes = () => FONTS.find(f => f.id === 'faltes');
const tipusCelFalta = v => /^falta lleu$/i.test(String(v || '').trim()) ? 'lleu' : /^falta greu$/i.test(String(v || '').trim()) ? 'greu' : null;
const faltaPendentFull = f => f.estat === 'confirmada' ? !f.alFull : !!f.alFull;
// Les faltes del full, persona per persona.
function llegeixFaltes(f) {
  const hi = f.findIndex(r => r.some(c => /^PASTORETS$/i.test(String(c || '').trim())));
  if (hi < 0) return null;
  const net = (f[hi] || []).map(c => String(c || '').trim());
  const cn = net.findIndex(c => /^PASTORETS$/i.test(c)), c0 = net.findIndex(c => /^FALTES$/i.test(c));
  if (c0 < 0) return null;
  // Les caselles de faltes van de “FALTES” fins a la columna següent amb títol (els recomptes).
  const seg = net.findIndex((c, j) => j > c0 && c), c1 = seg < 0 ? c0 + 9 : seg;
  const gent = [];
  for (let i = hi + 1; i < f.length; i++) {
    const n = String(f[i]?.[cn] || '').trim();
    if (!n) continue;
    const cels = Array.from({ length: c1 - c0 }, (_, j) => String(f[i][c0 + j] || '').trim()), t = cels.map(tipusCelFalta);
    gent.push({ i, n, cels, lleus: t.filter(x => x === 'lleu').length, greus: t.filter(x => x === 'greu').length, noBalla: f[i].some(c => /^NO BALLA$/i.test(String(c || '').trim())) });
  }
  return { gent, c0 };
}
let faltesEnCurs = false, faltesRepeteix = false;
async function passaFaltesAlFull(avisant = false) {
  const font = fontFaltes();
  if (!font || !nuvolActiu() || !jo()?.cap || !gConnectat(font.doc)) return;
  if (faltesEnCurs) { faltesRepeteix = true; return; }
  if (!(E.faltes || []).some(faltaPendentFull)) return;
  faltesEnCurs = true;
  try {
    const full = font.fulls[0], L = llegeixFaltes(await gLlegeix(font.doc, full));
    if (!L) throw new Error('format');
    const data = [], fetes = new Map(), noHiCap = new Set();
    // Primer les que es treuen, així deixen lloc a les noves.
    const pendents = (E.faltes || []).filter(faltaPendentFull).sort((a, b) => (a.estat === 'confirmada') - (b.estat === 'confirmada'));
    for (const f of pendents) {
      const posar = f.estat === 'confirmada', x = persona(f.persona), fila = x && L.gent.find(g => netNom(g.n) === netNom(x.nom));
      if (!fila) { if (posar) { if (x) noHiCap.add(x.nom); } else fetes.set(f.id, false); continue; }
      const j = posar ? fila.cels.findIndex(c => !c) : fila.cels.map(tipusCelFalta).lastIndexOf(f.tipus);
      if (j < 0) { if (posar) noHiCap.add(x.nom); else fetes.set(f.id, false); continue; }
      fila.cels[j] = posar ? TEXT_FALTA[f.tipus] : '';
      data.push({ range: `'${full}'!${lletraCol(L.c0 + j)}${fila.i + 1}`, values: [[fila.cels[j]]] });
      fetes.set(f.id, posar);
    }
    if (data.length) await gApi(`https://sheets.googleapis.com/v4/spreadsheets/${font.doc}/values:batchUpdate`,
      { method: 'POST', body: JSON.stringify({ valueInputOption: 'USER_ENTERED', data }) });
    // Mentre s'escrivia, les dades poden haver canviat: es marquen sobre les d'ara.
    E.faltes = (E.faltes || []).flatMap(f => {
      if (!fetes.has(f.id)) return [f];
      const { alFull, ...d } = f;
      // Les tretes es queden com a descartades: així el servidor sap que són recents i no les torna a agafar del full.
      return [fetes.get(f.id) ? { ...d, alFull: true } : d];
    });
    desa();
    if (data.length) { delete dadesFull[`${font.id}|${full}`]; if (ui.vista === 'full' && ui.font === font.id) pinta(false); }
    if (avisant && noHiCap.size) toast(`Desada a l'app, però no hi ha lloc al full de faltes per a: ${[...noHiCap].join(', ')}`);
  } catch (e) {
    if (avisant) toast(e.status === 403 ? "Desada a l'app, però el teu compte no pot editar el full de faltes" : "Desada a l'app. No s'ha pogut escriure al full de faltes: es tornarà a provar");
  } finally {
    faltesEnCurs = false;
    if (faltesRepeteix) { faltesRepeteix = false; passaFaltesAlFull(avisant); }
  }
}
function panellFaltes(f) {
  const L = llegeixFaltes(f), cap = jo().cap;
  if (!L) return `<section class="carta"><p class="buit">No he trobat les faltes en aquest full.</p></section>`;
  const amb = L.gent.filter(g => g.lleus || g.greus).sort((a, b) => b.greus - a.greus || b.lleus - a.lleus || a.n.localeCompare(b.n));
  const suma = k => L.gent.reduce((s, g) => s + g[k], 0), n = cap ? (E.faltes || []).filter(faltaPendentFull).length : 0;
  return `<div class="kpis">${kpi(suma('lleus'), 'faltes lleus')}${kpi(suma('greus'), 'faltes greus')}</div>
    ${n ? `<section class="carta destacada"><strong>${n === 1 ? '1 canvi pendent' : `${n} canvis pendents`} de passar al full</strong>
      <p class="minuscul" style="margin:4px 0 0">${gConnectat(fontFaltes().doc) ? "Es passaran sols quan es torni a obrir l'app." : "Es passaran sols quan obri l'app un cap que hi tingui connectat el full de faltes."}</p>
      ${gConnectat(fontFaltes().doc) ? '' : '<button class="boto petit sec" style="margin-top:10px" data-act="ves-connecta">Connecta el full</button>'}</section>` : ''}
    <section class="carta"><h3>Qui té faltes</h3>
      ${cap ? '<div class="minuscul" style="margin-bottom:6px">Es posen i es treuen des de la fitxa de cada persona.</div>' : ''}
      ${amb.map(g => { const p = persona(E.persones.find(x => netNom(x.nom) === netNom(g.n))?.id), obre = cap && p;
        return `<${obre ? `button data-act="fitxa" data-p="${p.id}"` : 'div'} class="fila-l" style="padding:12px 0"><span class="cos"><strong>${esc(g.n)}</strong>${g.noBalla ? '<span class="minuscul text-vermell">No balla</span>' : ''}</span>
        ${g.lleus ? `<span class="xip or">${g.lleus} ${g.lleus === 1 ? 'lleu' : 'lleus'}</span>` : ''}${g.greus ? `<span class="xip vermell">${g.greus} ${g.greus === 1 ? 'greu' : 'greus'}</span>` : ''}${obre ? ic('chev', 'chev') : ''}</${obre ? 'button' : 'div'}>`; }).join('') || '<p class="buit">Ningú no té cap falta.</p>'}
    </section>`;
}

// ---------- Fitxa d'un membre (només caps) ----------
function vistaFitxa() {
  const x = persona(ui.fitxa);
  if (!x) { ui.vista = ui.fitxaDe || 'mes'; return ui.vista === 'assistencia' ? vistaAssistencia() : vistaMes(); }
  const ps = comptats(x.id), pct = percentatge(x.id), rf = resumFaltes(x.id);
  const temporades = Array.isArray(x.temporades) ? x.temporades : [];
  const llistaAssajos = passats().slice().reverse().map(a => {
    const v = a.llista[x.id], pj = periodeJust(a.id, x.id);
    const [cls, txt] = v === true ? ['verd', 'Hi va ser'] : v === false ? ['vermell', a.resposta[x.id]?.v === 'no' ? 'No hi va ser (ho va avisar)' : 'No hi va ser'] : v === 'just' ? ['or', `Justificat${a.llistaText?.[x.id] ? `: ${a.llistaText[x.id]}` : ''}`] : ['', pj ? 'Justificat' : 'Sense dada'];
    return `<div class="fila-l" style="padding:8px 0"><span class="cos"><strong>${esc(diaHora(a.data))}</strong></span><span class="xip ${cls}">${esc(txt)}</span></div>`;
  }).join('');
  const futurs = propers().map(a => { const r = a.resposta[x.id] || (periodeJust(a.id, x.id) ? { v: 'no', motiu: 'Justificat' } : null);
    return `<div class="fila-l" style="padding:8px 0"><span class="cos"><strong>${esc(diaHora(a.data))}</strong>${r?.motiu ? `<span class="minuscul">${esc(r.motiu)}</span>` : ''}</span>
      <span class="xip ${r ? (r.v === 'si' ? 'verd' : 'vermell') : 'or'}">${r ? (r.v === 'si' ? 'Hi serà' : 'No hi serà') : 'No ha respost'}</span></div>`; }).join('');
  const justs = E.actes.filter(a => a.resposta[x.id]?.justifica).map(a => {
    const rr = a.resposta[x.id], ini = a.data.slice(0, 10), fi = rr.fins && rr.fins > ini ? rr.fins : ini, estat = E.justificacions[`${a.id}|${x.id}`] || 'pendent';
    return `<div class="fila-l" style="padding:8px 0"><span class="cos"><strong>${esc(rr.motiu || 'Sense motiu')}</strong><span class="minuscul">${esc(maj(textPeriode({ ini, fi })))}</span></span>
      <span class="xip ${estat === 'aprovada' ? 'verd' : estat === 'rebutjada' ? 'vermell' : 'or'}">${estat === 'aprovada' ? 'Aprovada' : estat === 'rebutjada' ? 'Rebutjada' : 'Per aprovar'}</span></div>`; }).join('');
  const quotes = fun('quotes') ? E.quotes.filter(q => temporadaQuota(q) === temporadaActual() && obligats(q).includes(x.id)).map(q => { const e = q.estat[x.id];
    return `<div class="fila-l" style="padding:8px 0"><span class="cos"><strong>${esc(q.titol)}</strong><span class="minuscul">${euros(q.import)}</span></span>
      <span class="xip ${e === 'confirmat' ? 'verd' : e ? 'or' : 'vermell'}">${e === 'confirmat' ? 'Pagat' : e ? 'Diu que ha pagat' : 'Pendent'}</span></div>`; }).join('') : '';
  const deutes = fun('quotes') ? E.quotes.filter(q => temporadaQuota(q) !== temporadaActual() && !completa(q) && obligats(q).includes(x.id) && q.estat[x.id] !== 'confirmat') : [];
  const enqObertes = fun('enquestes') ? E.enquestes.filter(v => !v.tancada) : [];
  const confirmades = (E.faltes || []).filter(f => f.persona === x.id && f.estat === 'confirmada').sort((a, b) => (b.data || '').localeCompare(a.data || ''));
  const proposades = faltesProposades(x.id);
  const nf = ui.novaFalta || { tipus: 'lleu', motiu: '' };
  const seccio = (t, cos, extra = '') => `<div class="seccio"><h2>${t}</h2>${extra}</div>${cos}`;
  return `<div class="cap-full"><button class="boto petit fantasma" data-act="tanca-fitxa">${ic('chev', 'gira')} Tornar</button></div>
    <section class="carta fitxa-cap">${av(x.id, 'g')}<div class="cos">${ui.editaPersona === x.id ? `<div class="motiu" style="margin:0 0 6px"><input type="text" data-pnom value="${esc(x.nom)}" aria-label="Nom"><button class="boto petit" data-act="persona-desa" data-p="${x.id}">Desa</button></div>`
      : `<h1>${esc(x.nom)} ${rol(x) ? `<span class="xip or">${rol(x)}</span>` : ''}</h1>`}
      ${temporades.length ? `<p class="minuscul">Temporades: ${esc(temporades.join(', '))}</p>` : ''}${estatMobil(x.id)}</div></section>

    ${seccio('Assistència', `<section class="carta resum-assist">${anell(pct)}<div><h3>${ps.filter(a => a.llista[x.id]).length} de ${ps.length} assajos</h3>
      <div class="sub">${pct === null ? 'Encara no hi ha cap assaig comptat.' : pct < MINIM ? `Per sota del ${MINIM} %: ara no podria sortir per la festa major.` : `Per sobre del ${MINIM} %.`}</div></div></section>
      ${llistaAssajos ? `<details class="historial" data-qdet="fa${x.id}" ${ui.qObertes.has('fa' + x.id) ? 'open' : ''}><summary><span>Assaig per assaig (${passats().length})</span>${ic('avall')}</summary><section class="carta">${llistaAssajos}</section></details>` : ''}`)}

    ${futurs ? seccio('Propers assajos', `<section class="carta">${futurs}</section>`) : ''}

    ${fun('faltes') ? seccio('Faltes', `<section class="carta">
      <div class="fila" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><strong>${textFaltes(rf)}</strong>
        ${rf.fora ? '<span class="xip vermell">No pot sortir per la festa major</span>' : rf.total ? `<span class="xip or">Li ${GREUS_FORA - rf.total === 1 ? 'queda 1 greu' : `queden ${GREUS_FORA - rf.total} greus`} de marge</span>` : '<span class="xip verd">Cap falta</span>'}</div>
      ${confirmades.map(f => `<div class="fila-l" style="padding:8px 0"><span class="xip ${f.tipus === 'greu' ? 'vermell' : 'or'}">${f.tipus === 'greu' ? 'Greu' : 'Lleu'}</span>
        <span class="cos"><strong>${esc(f.motiu)}</strong><span class="minuscul">${f.data ? esc(diaCurt(f.data)) : ''}${f.de ? ` · posada per ${esc(nom(f.de))}` : ''}</span></span>
        ${ui.confirma === 'falta:' + f.id ? `<span class="confirma-elim"><button class="boto petit perill segur" data-act="falta-treu" data-id="${f.id}">Treu-la</button><button class="boto petit fantasma" data-act="no-eliminis">No</button></span>`
          : `<button class="treu" data-act="falta-treu" data-id="${f.id}" aria-label="Treu aquesta falta">${ic('paperera')}</button>`}</div>`).join('')}
      ${proposades.length ? `<p class="minuscul" style="margin:12px 0 0"><strong>Per revisar</strong></p>${proposades.map(filaProposta).join('')}` : ''}
      <div class="nova-falta"><div class="xips-tria" role="group" aria-label="Tipus de falta">
        <button class="xip-tria ${nf.tipus === 'lleu' ? 'on' : ''}" data-act="falta-tipus" data-t="lleu">Lleu</button><button class="xip-tria ${nf.tipus === 'greu' ? 'on' : ''}" data-act="falta-tipus" data-t="greu">Greu</button></div>
        <div class="motiu"><input type="text" placeholder="Motiu: no va avisar, va marxar abans…" value="${esc(nf.motiu)}" data-nova-falta aria-label="Motiu de la falta">
        <button class="boto petit" data-act="falta-afegeix" data-p="${x.id}">${ic('mes1')} Posa-la</button></div></div>
    </section>`) : ''}

    ${justs ? seccio('Justificacions', `<section class="carta">${justs}</section>`) : ''}

    ${fun('pals') ? seccio('Pals', `<section class="carta fila" style="justify-content:space-between">
      <span>${palsDe(x.id)}</span><span class="fila" style="gap:6px"><button class="boto petit fantasma" data-act="pals-de" data-p="${x.id}" data-d="-1" aria-label="Un pal menys">−</button>
      <strong style="min-width:1.5em;text-align:center">${E.pals[x.id] ?? '?'}</strong><button class="boto petit fantasma" data-act="pals-de" data-p="${x.id}" data-d="1" aria-label="Un pal més">+</button></span></section>`) : ''}

    ${quotes || deutes.length ? seccio('Quotes', `<section class="carta">${quotes || '<p class="buit">Aquesta temporada no li toca cap quota.</p>'}
      ${deutes.length ? `<p class="minuscul" style="margin:10px 0 0">Pendent d'altres temporades: ${deutes.map(q => esc(q.titol)).join(', ')}</p>` : ''}</section>`) : ''}

    ${enqObertes.length ? seccio('Enquestes obertes', `<section class="carta">${enqObertes.map(v => { const ha = v.opcions.some(o => o.vots.includes(x.id));
      return `<div class="fila-l" style="padding:8px 0"><span class="cos"><strong>${esc(v.titol)}</strong></span><span class="xip ${ha ? 'verd' : 'or'}">${ha ? 'Ha votat' : 'No ha votat'}</span></div>`; }).join('')}</section>`) : ''}

    ${seccio('Accions', `<section class="carta fila" style="gap:8px;flex-wrap:wrap">
      ${nuvolActiu() ? `<button class="boto petit sec" data-act="convida" data-p="${x.id}">${ic('envia')} Envia-li la invitació</button>` : ''}
      ${!esDev(x) ? `<button class="boto petit sec" data-act="persona-cap" data-p="${x.id}">${x.cap ? 'Treu-li el càrrec de cap' : 'Fes-lo cap de colla'}</button>` : ''}
      <button class="boto petit fantasma" data-act="persona-edita" data-p="${x.id}">${ic('llapis')} Canvia el nom</button>
      ${ui.confirma === 'persona:' + x.id ? `<button class="boto petit perill segur" data-act="elimina" data-t="persona" data-id="${x.id}">Sí, treu de la colla</button><button class="boto petit fantasma" data-act="no-eliminis">No</button>`
        : `<button class="boto petit perill" data-act="elimina" data-t="persona" data-id="${x.id}">${ic('paperera')} Treu de la colla</button>`}
    </section>${ui.invitacio?.pid === x.id ? cartaInvitacio() : ''}`)}`;
}

// ---------- Temporades (pestanyes del full d'assistència) ----------
function cartaTemporades() {
  const ara = temporadaActual();
  return `<div class="seccio"><h2>Temporada</h2><span class="xip verd">${esc(ara || '–')}</span></div>
    <section class="carta"><p class="minuscul" style="margin:0 0 10px">Cada temporada és una pestanya del full d'assistència. Si en creeu una al full, apareixerà aquí sola.</p>
    <div class="xips-tria">${(FONTS[0]?.fulls || []).map(t => `<button class="xip ${t === ara ? 'verd' : ''}" data-act="temporada" data-t="${esc(t)}">${t === ara ? ic('ok') + ' ' : ''}${esc(t)}</button>`).join('')}</div>
    <div class="motiu" style="margin-top:12px"><input type="text" placeholder="Nova temporada: Sant Pere 2027" value="${esc(ui.novaTemp || '')}" data-nova-temp aria-label="Nom de la nova temporada">
    <button class="boto petit" data-act="nova-temporada">${ic('mes1')} Crea-la</button></div>
    <p class="minuscul" style="margin:8px 0 0">Es crea al full a partir de la plantilla, amb tota la colla, i passa a ser l'actual.</p></section>`;
}

// Agafa la colla i l'assistència reals del full de la temporada actual.
function importaColla() {
  const font = FONTS[0]; if (!font) return toast("No hi ha cap full de la colla connectat");
  const full = font.fulls[0];
  const d = carregaFull(font, full);
  if (d.estat !== 'ok') { ui.esperaImport = d.estat === 'carregant'; toast(d.estat === 'carregant' ? 'Llegint el full… torna-hi en un moment' : "No s'ha pogut llegir el full"); return; }
  const f = d.files, cap = f[0];
  const noms = [];
  for (let i = 1; i < f.length; i++) { const n = f[i][0].trim(); if (!n || /^(ASSIST|PERCENT|PASTORETS)/i.test(n)) break; noms.push({ fila: i, nom: n }); }
  if (!noms.length) return toast('No he trobat cap nom al full');
  const net = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const persones = noms.map((n, i) => {
    // Amb dades compartides, qui ja hi és conserva el seu identificador (i el seu codi).
    const ja = E.origen === 'nuvol' && E.persones.find(p => net(p.nom) === net(n.nom));
    return ja || { id: E.origen === 'nuvol' ? uid() : 'r' + i, nom: n.nom, cap: /^(Àneu|Josep Xavier)$/i.test(n.nom) };
  });
  const actes = [];
  cap.forEach((h, j) => {
    const data = j > 0 && llegeixData(h);
    if (!data) return;
    const vals = noms.map(n => (f[n.fila][j] || '').trim().toUpperCase());
    if (vals.every(v => !v || v === 'NO FET')) return;
    const llista = Object.fromEntries(persones.map((p, i) => [p.id, /^SÍ|^SI\b/.test(vals[i]) ? true : vals[i] === 'NO' ? false : null]));
    actes.push({ id: uid(), data, lloc: 'Local de la colla', resposta: {}, llista });
  });
  if (E.origen === 'nuvol') {
    // No esborra res: afegeix les persones i els assajos que encara no hi són.
    const noves = persones.filter(p => !E.persones.includes(p));
    E.persones.push(...noves);
    const dates = new Set(E.actes.map(a => a.data));
    const nousActes = actes.filter(a => !dates.has(a.data));
    E.actes.push(...nousActes);
    ui.dia = null; ui.marques = null;
    return toast(`Afegides ${noves.length} persones i ${nousActes.length} assajos del full`);
  }
  const capId = (persones.find(p => p.cap) || persones[0]).id;
  E = {
    ...E, persones, jo: persones[0].id, pals: {}, origen: 'full',
    actes: [...actes, ...E.actes.filter(a => !a.llista && new Date(a.data) >= avui0()).map(a => ({ ...a, resposta: {} }))],
    enquestes: E.enquestes.map(v => ({ ...v, de: capId, opcions: v.opcions.map(o => ({ ...o, vots: [] })) })),
    quotes: E.quotes.map(q => ({ ...q, qui: null, estat: {} })),
    avisos: E.avisos.map(a => ({ ...a, de: capId }))
  };
  ui.dia = null; ui.marques = null;
  toast(`Importades ${persones.length} persones i ${actes.length} assajos del full`);
}

function cartaInvitacio() {
  const { pid, codi } = ui.invitacio, n = nom(pid), url = enllaçInvitacio(codi);
  const text = `Hola, ${n}! Aquí tens l'app dels Pastorets de Ribes:\n${url}\nObre l'enllaç i segueix els passos per instal·lar-la al mòbil. Després obre-la des de la icona nova: entraràs directament i podràs activar els avisos.`;
  return `<section class="carta invitacio">
    <div class="seccio" style="margin:0 0 6px"><h2>Invitació per a ${esc(n)}</h2><button class="treu" data-act="tanca-invitacio" aria-label="Tanca">${ic('no')}</button></div>
    <div class="codi-gran">${codi}</div>
    <p class="minuscul" style="margin:0 0 12px">El codi serveix per entrar des de qualsevol mòbil. Tornar-lo a enviar no treu ningú de l'app.</p>
    <a class="boto" style="width:100%" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${ic('envia')} Envia-la per WhatsApp</a>
    <button class="boto sec" style="width:100%;margin-top:8px" data-act="copia-invitacio" data-t="${esc(text)}">${ic('copia')} Copia el missatge</button>
    ${ui.confirma === 'codi-nou:' + pid
      ? `<p class="minuscul" style="margin:12px 0 6px">${esc(n)} haurà de tornar a entrar amb el codi nou als mòbils on tingui l'app. Segur?</p>
         <span class="confirma-elim"><button class="boto petit perill segur" data-act="codi-nou" data-p="${pid}">Sí, fes un codi nou</button><button class="boto petit fantasma" data-act="no-eliminis">No</button></span>`
      : `<button class="boto petit fantasma" style="width:100%;margin-top:8px" data-act="demana-codi-nou" data-p="${pid}">Codi nou (tanca la sessió)</button>
         <p class="minuscul" style="margin:4px 0 0">Només si ha perdut el mòbil o el codi l'ha vist qui no toca.</p>`}
  </section>`;
}

// Qui té l'app instal·lada i els avisos activats (ho veuen els caps); l'última connexió, només el dev.
function carregaDispositius() {
  if (ui.dispositius || ui.carregantDisp || !nuvolActiu() || !jo()?.cap) return;
  ui.carregantDisp = true;
  NUVOL.db.rpc('estat_dispositius').then(({ data }) => {
    ui.dispositius = Object.fromEntries((data || []).map(d => [d.persona, d]));
    ui.carregantDisp = false;
    if (ui.vista === 'mes') repinta();
  }, () => { ui.carregantDisp = false; });
}
// El mòbil no avisa quan es desinstal·la l'app: es dedueix pel navegador (Android) o perquè fa dies que no s'obre.
// L'estat el calcula el servidor; les dates de l'última connexió només les envia al dev.
function quanVist(d) {
  const dia = x => new Date(new Date(x).toDateString()), fa = Math.round((dia(Date.now()) - dia(d)) / 864e5);
  return fa <= 0 ? 'avui' : fa === 1 ? 'ahir' : `fa ${fa} dies`;
}
const estatApp = d => ({
  si: ['si', "📱 Té l'app"], no: ['no', '📱 Sense instal·lar'], treta: ['no', "📱 Ja no té l'app"],
  potser: ['no', `📱 Potser ja no té l'app${d.vist_app ? ` (no l'obre des de ${quanVist(d.vist_app)})` : ''}`],
}[d.app || (d.instal_lada ? 'si' : 'no')]);
function estatMobil(pid) {
  const d = ui.dispositius?.[pid];
  if (!ui.dispositius) return '';
  if (!d) return '<span class="minuscul disp no">Encara no ha entrat a l\'app</span>';
  return `<span class="minuscul disp"><span class="${estatApp(d)[0]}">${estatApp(d)[1]}</span> · <span class="${d.avisos ? 'si' : 'no'}">${d.avisos ? '🔔 Avisos activats' : '🔕 Sense avisos'}</span>${d.vist ? ` · Últim cop: ${quanVist(d.vist)}` : ''}</span>`;
}
function resumDispositius() {
  if (!ui.dispositius) return '';
  const ds = E.persones.map(x => ui.dispositius[x.id]);
  const app = ds.filter(d => d?.instal_lada).length, avisos = ds.filter(d => d?.avisos).length, fora = ds.filter(d => !d).length;
  const t = n => n === 1 ? 'té' : 'tenen';
  return `<p class="minuscul" style="margin:-4px 2px 10px">📱 ${app} ${t(app)} l'app instal·lada · 🔔 ${avisos} ${t(avisos)} els avisos activats${fora ? ` · ${fora} encara no ${fora === 1 ? 'ha entrat' : 'han entrat'}` : ''}</p>`;
}

const palsDe = pid => { const n = E.pals[pid]; return n === undefined ? 'Pals: no ho ha dit' : n === 0 ? 'Cap pal' : n === 1 ? '1 pal' : `${n} pals`; };
// Les faltes a la llista de la colla: un punt per falta, taronja si és lleu i vermell si és greu.
const faltesCurt = pid => {
  const r = resumFaltes(pid), t = [r.lleus && `${r.lleus} ${r.lleus === 1 ? 'lleu' : 'lleus'}`, r.greus && `${r.greus} ${r.greus === 1 ? 'greu' : 'greus'}`].filter(Boolean).join(' i ');
  if (!t) return '<span class="minuscul faltes-punts">Cap falta</span>';
  return `<span class="minuscul faltes-punts ${r.fora ? 'text-vermell' : ''}">Faltes: <span class="punts" role="img" aria-label="${t}" title="${t}">${'<i class="lleu"></i>'.repeat(r.lleus)}${'<i class="greu"></i>'.repeat(r.greus)}</span>${r.fora ? ' No pot sortir' : ''}</span>`;
};
// Filtres de la llista de la colla (només caps): a cada tema es pot triar Sí, No o res, i es poden combinar.
// Si encara no se sap l'estat dels mòbils, els de l'app i els avisos surten desactivats.
const filtresColla = () => [
  ...(fun('faltes') ? [['faltes', 'Té faltes', x => { const r = resumFaltes(x.id); return r.lleus + r.greus > 0; }, true]] : []),
  ...(fun('pals') ? [['pals', 'Té pals', x => E.pals[x.id] > 0, true]] : []),
  ['app', "Té l'app", x => !!ui.dispositius?.[x.id]?.instal_lada, !!ui.dispositius],
  ['avisos', 'Té avisos', x => !!ui.dispositius?.[x.id]?.avisos, !!ui.dispositius],
];
function cartaFiltres(filtres, mostrats) {
  const tria = ui.filtresColla || {}, n = filtres.filter(f => f[3] && tria[f[0]]).length;
  return `<section class="carta filtres-colla" role="group" aria-label="Filtra la colla"><div class="filtres-graella">${filtres.map(([k, t, te, sap]) => {
    const si = E.persones.filter(te).length;
    return `<div class="filtre"><span class="filtre-nom">${t}</span><div class="filtre-tria">${[['si', 'Sí', si], ['no', 'No', E.persones.length - si]].map(([v, l, q]) =>
      `<button class="${sap && tria[k] === v ? 'on' : ''}" data-act="filtra-colla" data-f="${k}" data-v="${v}" aria-pressed="${sap && tria[k] === v}" aria-label="${t}: ${l}" ${sap ? '' : 'disabled'}>${l} <span>${sap ? q : '–'}</span></button>`).join('')}</div></div>`; }).join('')}</div>
    ${n ? `<div class="filtres-peu"><span class="minuscul">Es mostren ${mostrats} de ${E.persones.length}</span><button class="enllac" data-act="filtra-colla" data-f="">Treu els filtres</button></div>` : ''}</section>`;
}

function seccioColla() {
  const cap = jo().cap;
  if (cap) carregaDispositius();
  const filtres = cap ? filtresColla() : [], tria = ui.filtresColla || {};
  const gent = [...E.persones].sort(ordreColla).filter(x => filtres.every(([k, , te, sap]) => !sap || !tria[k] || te(x) === (tria[k] === 'si')));
  return `<div class="seccio"><h2>La colla (${E.persones.length})</h2>${cap ? `<button class="enllac" data-act="importa-colla">Importa-la del full</button>` : ''}</div>
    ${cap ? resumDispositius() : ''}
    ${ui.invitacio ? cartaInvitacio() : ''}
    ${cap ? cartaFiltres(filtres, gent.length) : ''}
    <div class="files">${cap && !gent.length ? '<p class="buit">No hi ha ningú amb aquests filtres.</p>' : ''}${gent.map(x => ui.confirma === 'persona:' + x.id ? `<div class="fila-l fila-confirma">${av(x.id)}
        <span class="cos"><strong>Vols treure ${esc(x.nom)} de la colla?</strong><span class="minuscul">Se li tancarà la sessió a l'app.</span></span>
        <span class="confirma-elim"><button class="boto petit perill segur" data-act="elimina" data-t="persona" data-id="${x.id}">Treu-lo</button><button class="boto petit fantasma" data-act="no-eliminis">No</button></span></div>`
      : ui.editaPersona === x.id ? `<div class="fila-l">${av(x.id)}
        <input class="entrada" style="flex:1;min-height:40px;padding:8px 12px" data-pnom value="${esc(x.nom)}" aria-label="Nom">
        <button class="boto petit" data-act="persona-desa" data-p="${x.id}">Desa</button></div>`
      : `<div class="fila-l fila-membre">${cap ? `<button class="obre-fitxa" data-act="fitxa" data-p="${x.id}" aria-label="Fitxa de ${esc(x.nom)}">` : ''}${av(x.id)}<span class="cos"><strong>${esc(x.nom)}${x.id === E.jo ? ' <span class="minuscul">(tu)</span>' : ''}</strong>${cap && fun('pals') ? `<span class="minuscul">${palsDe(x.id)}</span>` : ''}${cap && fun('faltes') ? faltesCurt(x.id) : ''}${cap ? estatMobil(x.id) : ''}</span>${cap ? '</button>' : ''}
        <span class="accions-p">${cap && nuvolActiu() ? `<button class="treu" data-act="convida" data-p="${x.id}" aria-label="Envia la invitació a ${esc(x.nom)}">${ic('envia')}</button>` : ''}
        ${cap && esDev(x) ? `<span class="xip or">${ETIQUETA_ADMIN}</span>` : ''}${cap && !esDev(x) ? `<button class="xip ${x.cap ? 'or' : ''} xip-boto" data-act="persona-cap" data-p="${x.id}" aria-label="${x.cap ? 'Treu-li el càrrec de cap' : 'Fes-lo cap de colla'}">${x.cap ? 'Cap' : 'Fes-lo cap'}</button>
` : ''}${cap ? `<button class="treu" data-act="persona-edita" data-p="${x.id}" aria-label="Canvia el nom">${ic('llapis')}</button>
          <button class="treu" data-act="elimina" data-t="persona" data-id="${x.id}" aria-label="Treu ${esc(x.nom)} de la colla">${ic('paperera')}</button>`
        : rol(x) ? `<span class="xip or">${rol(x)}</span>` : ''}</span></div>`).join('')}
      ${cap ? `<div class="fila-l"><span class="icona-q">${ic('mes1')}</span><input class="entrada" style="flex:1;min-height:40px;padding:8px 12px" data-nou-membre value="${esc(ui.nouMembre || '')}" placeholder="Nom de la persona nova" aria-label="Nom de la persona nova">
        <button class="boto petit" data-act="persona-afegeix">Afegeix</button></div>` : ''}
    </div>`;
}

// Cada persona connecta el seu propi compte de Google (OAuth). Els canvis es fan amb els seus permisos:
// si pot editar el full a Google, també el pot editar des de l'app.
// Al prototip, l'inici de sessió és simulat.
const compte = (pid = E.jo) => E.comptes?.[pid];

// El que es desa als fulls demana un compte de Google que els pugui editar (ser cap de l'app no n'hi ha prou).
const potEscriureFull = doc => gConnectat(doc) && compte()?.editor !== false;
function senseFull(doc, text) {
  if (!gConnectat(doc)) { toast(`Connecta el teu compte de Google: ${text}`); accions['ves-connecta'](); return true; }
  if (compte()?.editor === false) { toast(`El teu compte de Google (${compte().correu}) només pot veure el full. Per a això cal un compte que el pugui editar.`); return true; }
  return false;
}

function seccioConnecta() {
  const p = jo(), c = compte();
  const cos = `<section class="carta">
      ${c ? `<div class="compte-g"><span class="g-logo">G</span><div style="flex:1;min-width:0"><strong>Connectat amb Google</strong>
          <span class="minuscul" style="display:block">${esc(c.correu)}</span></div>
          <button class="boto petit fantasma" data-act="desconnecta-google">Desconnecta</button></div>
        ${G.actiu ? `<div style="margin-top:12px">${FONTS.map(f => `<div class="fila-l" style="padding:10px 0"><span class="icona-q ${gConnectat(f.doc) ? 'verd' : 'or'}">${ic(gConnectat(f.doc) ? 'ok' : f.icona)}</span>
          <span class="cos"><strong>${esc(f.titol)}</strong><span class="minuscul">${!gConnectat(f.doc) ? 'Encara no l’has triat' : c.editor === false && f.doc === FONTS[0]?.doc ? 'Només de lectura: aquest compte no el pot editar' : 'Connectat: els canvis es desen al full amb el teu compte'}</span></span></div>`).join('')}</div>
          ${ui.enllacGoogle && nuvolActiu() ? `<a class="boto sec" style="width:100%;margin-top:10px;display:block;text-align:center;box-sizing:border-box" href="${esc(ui.enllacGoogle.obre)}" target="_blank" rel="noopener">Obre el navegador per triar els fulls</a>`
            : `<button class="boto sec" style="width:100%;margin-top:10px" data-act="tria-fulls">${ic('arxiu')} Tria els fulls de la colla</button>`}
          <p class="minuscul" style="margin:8px 0 0">Si el teu compte només pot veure un full, Google no et deixarà desar-hi canvis i t'ho direm.</p>`
        : `<div style="margin-top:12px">${FONTS.map(f => `<div class="fila-l" style="padding:10px 0"><span class="icona-q ${p.cap ? 'verd' : ''}">${ic(p.cap ? 'llapis' : f.icona)}</span>
          <span class="cos"><strong>${esc(f.titol)}</strong><span class="minuscul">${p.cap ? 'Pots editar-lo: els canvis es desen amb el teu compte' : 'Només lectura: el teu compte no hi té permís d’edició'}</span></span></div>`).join('')}</div>
        <p class="minuscul" style="margin:8px 0 0">L'app comprova a Google quins fulls pots editar. Al prototip ho simulem: els caps sí, la resta no.</p>`}`
      : ui.enllacGoogle ? `<p class="sub" style="margin:0 0 14px">Google es connecta <strong>des del navegador</strong>, una sola vegada. Quan acabis, torna aquí: l'app ja hi quedarà connectada.</p>
        <a class="boto-google" href="${esc(ui.enllacGoogle.obre)}" target="_blank" rel="noopener"><span class="g-logo">G</span> Obre el navegador per connectar</a>
        <button class="boto sec petit" style="width:100%;margin-top:10px" data-act="copia-enllac-google">Copia l'enllaç (si no s'obre)</button>
        <p class="minuscul" style="margin:10px 2px 0">L'enllaç és personal i caduca d'aquí a 15 minuts.</p>`
      : `<p class="sub" style="margin:0 0 14px">Connecta el teu compte de Google i els canvis que facis a l'app es desaran directament als fulls, <strong>amb el teu nom i els teus permisos</strong>. Si pots editar el full a Google, aquí també podràs.</p>
        <button class="boto-google" data-act="connecta-google"><span class="g-logo">G</span> Inicia la sessió amb Google</button>
        <p class="minuscul" style="margin:10px 2px 0">L'app només podrà tocar els fulls de la colla que triïs. Ni veu ni toca res més del teu Drive ni del teu correu.${G.actiu ? '' : ' Al prototip, l\'inici de sessió és simulat.'}</p>`}
    </section>`;
  if (!p.cap) return `<details class="historial" id="connecta" ${ui.connectaObert || c ? 'open' : ''} data-connecta><summary><span>Pots editar el full d'assistència?</span>${ic('avall')}</summary>
    <p class="minuscul" style="margin:-4px 2px 10px">Els permisos de l'app són els del full: si el teu compte de Google pot editar el full d'assistència, en connectar-lo tindràs permisos de cap de colla.</p>${cos}</details>`;
  return `<div class="seccio" id="connecta"><h2>El teu compte de Google</h2><span class="xip ${c ? 'verd' : 'or'}">${c ? 'Connectat' : 'Sense connectar'}</span></div>${cos}`;
}

const FUNCIONS = [['enquestes', 'Enquestes', 'vot'], ['quotes', 'Quotes i pagaments', 'euro'], ['pals', 'Pals', 'pal'], ['avisos', 'Avisos', 'campana'], ['faltes', 'Faltes (gomets)', 'justifica']];

const MAX_PALS = 5;
const PALS_PER_DEFECTE = 8; // pals que calen per assajar (p. ex. la bota caminada), si el cap no diu el contrari
const palsNum = v => { const n = parseInt(v, 10); return isNaN(n) ? PALS_PER_DEFECTE : Math.max(0, Math.min(40, n)); };
const palsQueArriben = a => Object.entries(a.resposta).filter(([, r]) => r.v === 'si').reduce((t, [id]) => t + (E.pals[id] || 0), 0);

// ---------- Textos dels avisos (només caps) ----------
// Com sortiria al mòbil: el logo, «Pastorets · ara», el títol en negreta i el text.
const previAvis = (titol, text) => `<div class="avis-previ"><div class="ap-cap"><img src="icona-180.png" alt=""> Pastorets <span>· ara</span></div>
  <strong>${esc(titol) || '<em>(sense títol)</em>'}</strong><p>${esc(text) || '<em>(sense text)</em>'}</p></div>`;
const canviat = k => !!E.textos?.[k];
function avisosText(k, t) {
  const d = TEXT_AVIS[k], tot = `${t.titol} ${t.text}`, n = [];
  const usa = new Set([...tot.matchAll(/\[(\w+)\]/g)].map(m => m[1]));
  const abans = new Set([...`${d.titol} ${d.text}`.matchAll(/\[(\w+)\]/g)].map(m => m[1]));
  abans.forEach(v => { if (!usa.has(v)) n.push(`Normalment porta <strong>[${v}]</strong> (${etiquetaVar[v] || v}) i l'has tret.`); });
  usa.forEach(v => { if (!(v in d.ex)) n.push(`<strong>[${esc(v)}]</strong> no és cap paraula que l'app sàpiga omplir: sortirà tal qual.`); });
  if (!t.titol.trim()) n.push('El títol no pot quedar buit.');
  return n;
}
function vistaTextos() {
  if (!jo().cap) { ui.vista = 'mes'; return vistaMes(); }
  const ed = ui.textEd;
  if (ed) {
    const d = TEXT_AVIS[ed.k], [tt, tx] = ompleText(ed.k, d.ex, ed), alertes = avisosText(ed.k, ed);
    return `<div class="cap-full"><button class="boto petit fantasma" data-act="tanca-text">${ic('chev', 'gira')} Tots els avisos</button></div>
      <div class="salutacio"><h1>${esc(d.nom)}</h1><p>${d.nota ? esc(d.nota) + ' ' : ''}El text és el mateix per a tota la colla.</p></div>
      <section class="carta">
        <label class="camp"><span>Títol (surt en negreta)</span><input class="entrada" data-te="titol" value="${esc(ed.titol)}" maxlength="80"></label>
        <label class="camp"><span>Text</span><textarea class="entrada" data-te="text" rows="3" maxlength="240">${esc(ed.text)}</textarea></label>
        <p class="minuscul" style="margin:10px 0 6px">Toca per afegir-ho on tens el cursor. L'app ho omplirà sola:</p>
        <div class="xips-tria">${Object.keys(d.ex).map(v => `<button class="xip-tria" data-act="insereix-var" data-v="${v}">[${v}] <span class="minuscul">${etiquetaVar[v] || v}</span></button>`).join('')}</div>
      </section>
      <div class="seccio"><h2>Així es veurà al mòbil</h2></div>
      <div id="previ-text">${previAvis(tt, tx)}</div>
      <div id="alertes-text">${alertes.map(a => `<p class="alerta-text">⚠️ ${a}</p>`).join('')}</div>
      <div class="fila" style="gap:10px;margin-top:16px;flex-wrap:wrap">
        <button class="boto" data-act="desa-text" ${ed.titol.trim() ? '' : 'disabled'}>${ic('ok')} Desa</button>
        <button class="boto sec" data-act="original-text">Torna al text original</button>
      </div>`;
  }
  let html = `<div class="cap-full"><button class="boto petit fantasma" data-act="vista" data-v="mes">${ic('chev', 'gira')} Més</button></div>
    <div class="salutacio"><h1>Textos dels avisos</h1><p>Canvia com diuen les coses els avisos que envia l'app. Els canvis valen per a tota la colla.</p></div>`;
  TEXTOS_AVISOS.forEach(t => {
    if (t.grup) { html += `<div class="seccio"><h2>${t.grup}</h2></div>`; return; }
    const [tt, tx] = ompleText(t.k, t.ex);
    html += `<button class="fila-l text-avis" data-act="edita-text" data-k="${t.k}"><span class="cos"><span class="fila" style="gap:8px"><strong>${esc(t.nom)}</strong>${canviat(t.k) ? '<span class="xip or">Canviat</span>' : ''}</span>
      ${previAvis(tt, tx)}</span>${ic('chev', 'chev')}</button>`;
  });
  return html;
}
function refrescaPreviText() {
  const ed = ui.textEd; if (!ed) return;
  const [tt, tx] = ompleText(ed.k, TEXT_AVIS[ed.k].ex, ed);
  const p = document.getElementById('previ-text'); if (p) p.innerHTML = previAvis(tt, tx);
  const a = document.getElementById('alertes-text'); if (a) a.innerHTML = avisosText(ed.k, ed).map(x => `<p class="alerta-text">⚠️ ${x}</p>`).join('');
  const b = document.querySelector('[data-act="desa-text"]'); if (b) b.disabled = !ed.titol.trim();
}

function vistaMes() {
  const p = jo();
  const meus = E.pals[p.id];
  const total = Object.entries(E.pals).filter(([id]) => persona(id)).reduce((s, [, n]) => s + n, 0);
  const sense = E.persones.filter(x => E.pals[x.id] === undefined).length;
  const perm = 'Notification' in window ? Notification.permission : 'cap';
  return `<div class="salutacio"><h1>Més</h1><p>Fulls, colla, pals i configuració.</p></div>
    ${esDev(joReal()) ? `<section class="carta">
      <label class="interruptor"><span class="fila" style="gap:10px">${ic('llapis')} Mode ${ETIQUETA_ADMIN.toLowerCase()}</span><input type="checkbox" data-mode-dev ${modePastoret() ? '' : 'checked'}></label>
      <p class="minuscul" style="margin:6px 0 0">${modePastoret() ? 'Ara fas servir l\'app com un pastoret més: sense permisos de cap ni avisos de caps.' : 'Tens tots els permisos dels caps. Desactiva-ho per fer servir l\'app com un pastoret més.'}</p>
    </section>` : ''}
    <div class="seccio"><h2>Fulls de la colla</h2><span class="xip verd">${ic('directe')} En directe</span></div>
    <div class="files">${FONTS.map(f => `<button class="fila-l" data-act="obre-full" data-f="${f.id}"><span class="icona-q">${ic(f.icona)}</span>
      <span class="cos"><strong>${esc(f.titol)}</strong><span class="minuscul">${esc(f.sub)} · ${p.cap ? 'pots editar' : 'només lectura'}</span></span>${ic('chev', 'chev')}</button>`).join('')}</div>

    <div class="seccio"><h2>Documents</h2></div>
    <div class="files">${DOCS.map(d => `<a class="fila-l" href="${d.url}" target="_blank" rel="noopener"><span class="icona-q">${ic(d.icona)}</span>
      <span class="cos"><strong>${esc(d.titol)}</strong><span class="minuscul">${esc(d.sub)}</span></span>${ic('obre', 'chev')}</a>`).join('')}</div>

    ${fun('pals') ? `<div class="seccio"><h2>Els meus pals</h2></div>
    <section class="carta">
      <div class="pals">
        <span class="icona-q or">${ic('pal')}</span>
        <div style="flex:1;min-width:0"><h3>${meus === undefined ? 'Quants pals tens?' : meus === 0 ? 'No en tens cap' : meus === 1 ? 'Tens 1 pal' : `Tens ${meus} pals`}</h3>
        <div class="minuscul">Així sabrem si n'hi ha prou per assajar.</div></div>
        <div class="comptador"><button data-act="pals" data-d="-1" aria-label="Un pal menys" ${!meus ? 'disabled' : ''}>−</button>
        <span>${meus ?? '–'}</span><button data-act="pals" data-d="1" aria-label="Un pal més" ${meus >= MAX_PALS ? 'disabled' : ''}>+</button></div>
      </div>
      <div class="minuscul" style="margin-top:12px">Entre tota la colla: <strong>${total === 1 ? '1 pal' : `${total} pals`}</strong>${sense ? ` · ${sense === 1 ? '1 persona encara no ho ha dit' : `${sense} persones encara no ho han dit`}` : ''}</div>
    </section>` : ''}

    ${seccioColla()}

    ${seccioConnecta()}
    ${p.cap ? cartaTemporades() : ''}

    ${p.cap ? `<div class="seccio"><h2>Textos dels avisos</h2></div>
    <div class="files"><button class="fila-l" data-act="vista" data-v="textos"><span class="icona-q">${ic('campana')}</span>
      <span class="cos"><strong>Canvia el que diuen els avisos</strong><span class="minuscul">Amb la vista prèvia de com sortiran al mòbil${Object.keys(E.textos || {}).length ? ` · ${Object.keys(E.textos).length} canviats` : ''}</span></span>${ic('chev', 'chev')}</button></div>` : ''}

    ${p.cap ? `<div class="seccio"><h2>Funcions de l'app</h2></div>
    <section class="carta"><p class="minuscul" style="margin:0 0 10px">Activa o amaga parts de l'app per a tota la colla.</p>
      ${FUNCIONS.map(([k, t, i]) => `<label class="interruptor"><span class="fila" style="gap:10px">${ic(i)} ${t}</span><input type="checkbox" data-funcio="${k}" ${fun(k) ? 'checked' : ''}></label>`).join('')}
    </section>` : ''}

    <div class="seccio"><h2>Notificacions</h2></div>
    <section class="carta" style="display:flex;gap:14px;align-items:center">
      <span class="icona-q ${perm === 'granted' ? 'verd' : ''}">${ic('campana')}</span>
      <div style="flex:1"><h3>${perm === 'granted' ? 'Activades' : 'Rep els avisos al mòbil'}</h3>
      <div class="minuscul">${perm === 'granted' ? 'Et sortiran els avisos i els assajos nous.' : perm === 'denied' ? 'Les has bloquejades. Activa-les a la configuració del navegador.' : perm === 'cap' ? "A l'iPhone, primer afegeix l'app a la pantalla d'inici." : 'Assajos nous, avisos i enquestes.'}</div></div>
      ${perm === 'default' ? `<button class="boto petit" data-act="activa-notif">Activa</button>` : perm === 'granted' ? `<button class="boto petit sec" data-act="prova-notif">Prova</button>` : ''}
    </section>
    ${p.cap && nuvolActiu() ? `<section class="carta"><h3>Quines vols rebre?</h3>
      <p class="minuscul" style="margin:0 0 10px">Només per als caps de colla. La resta de la colla les rep totes.</p>
      ${TIPUS_NOTIF.map(([k, t]) => `<label class="interruptor">${t}<input type="checkbox" data-pref="${k}" ${prefActiva(E.prefs?.[E.jo], k) ? 'checked' : ''}></label>`).join('')}
    </section>` : ''}

    <div class="seccio"><h2>Instal·la-la al mòbil</h2></div>
    <section class="carta" style="display:flex;gap:14px">
      <span class="icona-q">${ic('mobil')}</span>
      <div class="sub"><strong>Android:</strong> menú del Chrome (⋮) → “Afegeix a la pantalla d'inici”.<br><strong>iPhone:</strong> al Safari, botó de compartir → “Afegeix a la pantalla d'inici”.</div>
    </section>`;
}


// ---------- Pintar ----------
const MENU = [['inici', 'Inici'], ['assajos', 'Assajos'], ['assistencia', 'Assistència'], ['quotes', 'Quotes'], ['mes', 'Més']];

// Sense zoom: a l'iPhone el Safari no fa cas del user-scalable=no, i el zoom amb dos dits es para aquí.
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
// Amb el teclat obert, el menú de baix i el toast s'amaguen (si no, el mòbil els mou amunt i avall) i tornen al seu lloc en tancar-lo.
if (window.visualViewport) {
  const teclat = () => document.body.classList.toggle('teclat',
    innerHeight - visualViewport.height > 120 && !!document.activeElement?.matches('input:not([type=checkbox]):not([type=radio]), textarea, select'));
  visualViewport.addEventListener('resize', teclat);
  document.addEventListener('focusin', () => setTimeout(teclat, 300));
  document.addEventListener('focusout', () => setTimeout(teclat, 60));
}

// Mentre el dit és a la pantalla no es redibuixa res (si no, el toc es perdria i caldria tocar dues vegades).
let DIT = false, ULTIM_TOC = 0;
addEventListener('pointerdown', () => { DIT = true; }, true);
addEventListener('pointerup', () => { DIT = false; ULTIM_TOC = Date.now(); }, true);
addEventListener('pointercancel', () => { DIT = false; ULTIM_TOC = Date.now(); }, true);
function repinta() {
  if (DIT || Date.now() - ULTIM_TOC < 350 || document.activeElement?.matches('input, textarea')) return void setTimeout(repinta, 300);
  const y = scrollY; pinta(false); scrollTo({ top: y });
}

// Animació d'arrencada:
//  · el primer cop que s'obre l'app: sencera (uns 3 s, amb «Pastorets de Ribes · Bon cop de bastó!»);
//  · si feia més de 2 hores que no s'obria: curta (uns 2 s, el logo gairebé muntat);
//  · si s'ha obert fa menys de 2 hores: entra tan ràpid com pot.
const ARRENCADA_PRIMER = 3000, ARRENCADA_CURTA = 2000, ARRENCADA_RECENT = 2 * 60 * 60 * 1000;
const arrencadaMin = (() => {
  if (CAL_INSTAL·LAR) return 0; // la sencera es guarda per a l'app instal·lada
  try {
    const abans = +localStorage.getItem('pastorets-ultima-obertura') || 0;
    const marca = () => localStorage.setItem('pastorets-ultima-obertura', Date.now());
    marca(); setInterval(marca, 60 * 1000); // mentre és oberta, compta com a «fa poc»
    document.addEventListener('visibilitychange', marca);
    return !abans ? ARRENCADA_PRIMER : Date.now() - abans > ARRENCADA_RECENT ? ARRENCADA_CURTA : 0;
  } catch { return ARRENCADA_CURTA; }
})();
function amagaArrencada() {
  const falta = arrencadaMin - performance.now();
  if (falta > 0) setTimeout(() => document.body.classList.add('llesta'), falta);
  else document.body.classList.add('llesta');
}

function pinta(anima = true) {
  // Amb el núvol actiu, no es dibuixa res fins que hi ha les dades de la colla (mai les del prototip).
  if (window.SUPABASE_CONFIG?.url && E.origen !== 'nuvol') return;
  if (CAL_INSTAL·LAR) return jo() ? pantallaInstalla() : undefined;
  const p = jo();
  amagaArrencada();
  $('#qui').innerHTML = (nuvolActiu() ? [p] : E.persones).map(x => `<option value="${x.id}" ${x.id === E.jo ? 'selected' : ''}>${esc(x.nom)}${x.cap ? ` · ${x.admin ? ETIQUETA_ADMIN.toLowerCase() : 'cap de colla'}` : ''}</option>`).join('');
  $('#xip-contingut').innerHTML = `${av(p.id, 'p')}<span class="nom">${esc(p.nom)}</span>${ic('avall')}`;
  const pend = pendents();
  $('.marca span').textContent = E.origen === 'nuvol' ? 'La colla' : E.origen === 'full' ? 'Prototip · colla real del full' : 'Prototip · dades inventades';
  $('#menu').innerHTML = MENU.filter(([k]) => k !== 'quotes' || fun('quotes')).map(([k, t]) => {
    const punt = (k === 'assajos' && pend.some(x => x.vista === 'assajos')) || (k === 'quotes' && pend.some(x => x.vista === 'quotes'));
    return `<button class="${ui.vista === k || (k === 'mes' && ui.vista === 'full') ? 'actiu' : ''}" data-act="vista" data-v="${k}" aria-label="${t}">${ic(k)}${t}${punt ? '<span class="punt"></span>' : ''}</button>`;
  }).join('');
  if (ui.vista === 'quotes' && !fun('quotes')) ui.vista = 'inici';
  const vistes = { inici: vistaInici, assajos: vistaAssajos, assistencia: vistaAssistencia, quotes: vistaQuotes, mes: vistaMes, full: vistaFull, fitxa: vistaFitxa, textos: vistaTextos };
  const tw = $('.taula-wrap'), sx = tw?.scrollLeft, sy = tw?.scrollTop;
  $('#vista').innerHTML = `<div class="${anima ? 'vista' : ''}">${vistes[ui.vista]()}</div>`;
  const tw2 = $('.taula-wrap');
  if (tw2 && !anima) { tw2.scrollLeft = sx || 0; tw2.scrollTop = sy || 0; }
  const ci = $('.cel-in');
  if (ci) { ci.focus(); ci.select(); }
  const c = $('#vista [data-cerca]');
  if (c) { c.value = ui.cerca || ''; filtra(); }
}

// ---------- Accions ----------
// Les accions que tornen true no tornen a animar la vista (canvis petits).
const accions = {
  vista: d => { ui.vista = d.v; ui.cerca = ''; if (d.v === 'mes') ui.dispositius = null; scrollTo({ top: 0 }); return false; },
  resposta: d => {
    const a = E.actes.find(x => x.id === d.a);
    const abans = a.resposta[E.jo]?.v;
    a.resposta[E.jo] = { v: d.r, motiu: a.resposta[E.jo]?.motiu || '' };
    if (abans !== d.r) avisaCapsT('resposta', d.r === 'si' ? 'hi-sera' : 'no-hi-sera', { nom: nom(E.jo), dia: diaHora(a.data).toLowerCase() });
    toast(d.r === 'si' ? 'Perfecte, t’hi esperem!' : 'Apuntat. Si vols, digues el motiu.');
    return true;
  },
  motiu: d => {
    const a = E.actes.find(x => x.id === d.a), m = $('#motiu').value.trim();
    const demana = $('#just-check')?.checked;
    if (demana) {
      if (!m) return toast('Escriu el motiu: lesió, Erasmus…'), true;
      const ini = a.data.slice(0, 10);
      const fins = ($('#just-fins')?.value || '') > ini ? $('#just-fins').value : ini;
      a.resposta[E.jo] = { v: 'no', motiu: m, justifica: true, ...(fins > ini ? { fins } : {}) };
      // Les respostes pròpies dels altres assajos del període deixen pas al període.
      E.actes.forEach(x => { const d = x.data.slice(0, 10); if (x !== a && !x.llista && d > ini && d <= fins && x.resposta[E.jo] && !x.resposta[E.jo].justifica) delete x.resposta[E.jo]; });
      ui.justFins = undefined; ui.motiuTemp = undefined;
      const quan = fins > ini ? `del ${diaCurt(ini)} al ${diaCurt(fins)}` : diaHora(a.data).toLowerCase();
      toast(`Demanat ${fins > ini ? quan : ''}. Un cap ho ha d'aprovar.`.replace('  ', ' ').replace(' .', '.'));
      avisaCapsT('justificacio', 'just-nova', { nom: nom(E.jo), motiu: m, quan });
      return true;
    }
    a.resposta[E.jo].motiu = m; ui.motiuTemp = undefined; toast('Motiu desat');
    if (m) avisaCapsT('resposta', 'no-hi-sera-motiu', { nom: nom(E.jo), dia: diaHora(a.data).toLowerCase(), motiu: m });
    return true;
  },
  'just-toggle': () => { ui.justFins = ui.justFins === undefined ? '' : undefined; return true; },
  justifica: async d => {
    const claus = d.k.split(','), estat = d.e;
    let pid, motiu;
    let senseFullN = 0;
    for (const k of claus) {
      const [aid, p] = k.split('|'); pid = p;
      E.justificacions[k] = estat;
      motiu = E.actes.find(x => x.id === aid)?.resposta[p]?.motiu || motiu;
      // Els assajos del període on ja s'havia passat llista passen a justificat (o tornen a falta), també al full.
      // El full mana: si aquest compte no el pot editar, no es toca la llista (la sincronització la desfaria)
      // i queda «pendent al full» perquè ho desi un cap que el pugui editar.
      if (nuvolActiu() && !potEscriureFull(FONTS[0]?.doc)) { senseFullN += actesJustSenseFull(k).length; continue; }
      await aplicaJustAlFull(k, estat);
    }
    toast(estat === 'aprovada' ? 'Justificació aprovada' : 'Justificació rebutjada');
    avisa(estat === 'aprovada' ? 'just-ok' : 'just-no', { motiu }, [pid], 'avis');
    // Després de l'avís al membre, perquè no el tapi.
    if (senseFullN) toast(`Aprovada, però ${senseFullN === 1 ? "aquell assaig ja tenia" : `${senseFullN} assajos ja tenien`} la llista passada: perquè surti justificat al full, ho ha de desar algú amb un compte que el pugui editar.`);
    return true;
  },
  'just-al-full': async d => {
    if (senseFull(FONTS[0]?.doc, 'la justificació es desa al full')) return false;
    await aplicaJustAlFull(d.k, 'aprovada');
    toast('Desat al full: ara surt com a justificat');
    return true;
  },
  temporada: d => {
    E.temporada = d.t; ui.marques = null; repartirColla();
    toast(`Temporada actual: ${d.t}`); sincronitzaFull(2500);
    return true;
  },
  'nova-temporada': async () => {
    const n = (ui.novaTemp || '').trim();
    if (!n) return toast('Posa el nom de la temporada, per exemple “Sant Pere 2027”'), true;
    if (FONTS[0].fulls.includes(n)) return toast('Aquesta temporada ja existeix'), true;
    if (senseFull(FONTS[0]?.doc, 'la temporada es crea al full')) return false;
    try {
      const info = await gApi(`https://sheets.googleapis.com/v4/spreadsheets/${FONTS[0].doc}?fields=sheets.properties(sheetId,title)`);
      const fulls = info.sheets.map(x => x.properties);
      const pl = fulls.find(x => /PLANTILLA 2/i.test(x.title)) || fulls.find(x => /PLANTILLA/i.test(x.title));
      if (!pl) return toast('No trobo la plantilla al full'), true;
      await gApi(`https://sheets.googleapis.com/v4/spreadsheets/${FONTS[0].doc}:batchUpdate`, { method: 'POST',
        body: JSON.stringify({ requests: [{ duplicateSheet: { sourceSheetId: pl.sheetId, insertSheetIndex: 0, newSheetName: n } }] }) });
      FONTS[0].fulls.unshift(n); E.temporada = n; ui.novaTemp = ''; ui.marques = null; repartirColla();
      toast(`Temporada “${n}” creada al full`); sincronitzaFull(2500);
    } catch (e) { toast(e.status === 403 ? 'El teu compte no pot editar el full' : "No s'ha pogut crear la temporada"); }
    return true;
  },
  vota: d => {
    const v = E.enquestes.find(x => x.id === d.v);
    const o = v.opcions.find(x => x.id === d.o);
    const ja = o.vots.includes(E.jo);
    if (!v.multi) v.opcions.forEach(x => x.vots = x.vots.filter(i => i !== E.jo));
    o.vots = ja ? o.vots.filter(x => x !== E.jo) : [...o.vots.filter(x => x !== E.jo), E.jo];
    if (!ja) {
      const colla = new Set(E.persones.map(x => x.id)), han = new Set(v.opcions.flatMap(x => x.vots).filter(id => colla.has(id)));
      avisaCapsT('vot', 'vot-nou', { nom: nom(E.jo), opcio: o.text || (o.data ? diaHora(o.data) : ''), enquesta: v.titol, votats: han.size, total: colla.size });
    }
    return true;
  },
  tria: d => {
    const v = E.enquestes.find(x => x.id === d.v);
    const o = v.opcions.find(x => x.id === d.o);
    v.tancada = true; v.guanyadora = o.id;
    let text;
    if (o.data) {
      const acte = { id: uid(), data: o.data, lloc: v.lloc || 'Local de la colla', pals: PALS_PER_DEFECTE, temporada: temporadaActual(), resposta: {}, llista: null };
      o.vots.forEach(pid => acte.resposta[pid] = { v: 'si', motiu: '' });
      // Qui va votar «No puc» (i no l'opció guanyadora) queda apuntat amb «No hi seré».
      v.opcions.filter(x => x.text && /^\s*no\s+(puc|podr)/i.test(x.text)).forEach(x => x.vots.forEach(pid => {
        if (!acte.resposta[pid]) acte.resposta[pid] = { v: 'no', motiu: 'Ho va dir a l’enquesta' };
      }));
      E.actes.push(acte);
      text = `Assaig: ${diaHora(o.data)}, ${acte.lloc}.`;
      avisa('assaig-fixat', { dia: diaHora(o.data), lloc: acte.lloc }, null, 'assaig');
    } else {
      text = `${v.titol} → ${o.text}`;
      avisa('resultat', { enquesta: v.titol, resultat: o.text }, null, 'enquesta');
    }
    E.avisos.push({ id: uid(), de: E.jo, data: new Date().toISOString(), text });
  },
  tanca: d => { E.enquestes.find(x => x.id === d.v).tancada = true; toast('Enquesta tancada'); },
  'obre-form': () => { ui.formObert = true; return true; },
  'tanca-form': () => { ui.formObert = false; ui.form = formBuit(); return true; },
  'afegeix-opcio': d => { ui.form.opcions.push({ t: d.t, v: '' }); return true; },
  'treu-opcio': d => { ui.form.opcions.splice(+d.i, 1); return true; },
  fitxa: d => { if (!jo().cap) return false; if (ui.vista !== 'fitxa') ui.fitxaY = scrollY; ui.fitxaDe = ui.vista === 'fitxa' ? ui.fitxaDe : ui.vista; ui.fitxa = d.p; ui.vista = 'fitxa'; ui.confirma = null; ui.editaPersona = null; ui.novaFalta = null; scrollTo({ top: 0 }); return true; },
  'filtra-colla': d => {
    const t = ui.filtresColla || {};
    ui.filtresColla = d.f ? { ...t, [d.f]: t[d.f] === d.v ? null : d.v } : {};
    return true;
  },
  'tanca-fitxa': () => { ui.vista = ui.fitxaDe || 'mes'; ui.fitxa = null; ui.editaPersona = null; scrollTo({ top: 0 }); return true; },
  'falta-posa': d => {
    const pr = faltesProposades().find(f => f.clau === d.k);
    if (!pr) return true;
    (E.faltes ||= []).push({ id: uid(), clau: pr.clau, persona: pr.persona, data: pr.data, motiu: pr.motiu, tipus: d.t === 'greu' ? 'greu' : 'lleu', estat: d.t === 'descarta' ? 'descartada' : 'confirmada', de: E.jo });
    toast(d.t === 'descarta' ? 'Descartada' : `Falta ${d.t} posada a ${nom(pr.persona)}`);
    if (d.t !== 'descarta') { avisaFalta(pr.persona, d.t, pr.motiu); passaFaltesAlFull(true); }
    return true;
  },
  'falta-tipus': d => { ui.novaFalta = { ...(ui.novaFalta || { motiu: '' }), tipus: d.t }; return true; },
  'falta-afegeix': d => {
    const nf = ui.novaFalta || { tipus: 'lleu', motiu: '' };
    if (!nf.motiu.trim()) return toast('Escriu el motiu de la falta'), true;
    (E.faltes ||= []).push({ id: uid(), persona: d.p, data: new Date().toISOString().slice(0, 10), motiu: nf.motiu.trim(), tipus: nf.tipus, estat: 'confirmada', de: E.jo });
    ui.novaFalta = null;
    toast(`Falta ${nf.tipus} posada a ${nom(d.p)}`);
    avisaFalta(d.p, nf.tipus, nf.motiu.trim());
    passaFaltesAlFull(true);
    return true;
  },
  'falta-treu': d => {
    if (ui.confirma !== 'falta:' + d.id) { ui.confirma = 'falta:' + d.id; return true; }
    ui.confirma = null;
    // Si era una falta proposada per l'app, queda descartada perquè no torni a sortir.
    // Si ja és al full, també es guarda (descartada) fins que se n'hagi esborrat la casella.
    E.faltes = (E.faltes || []).flatMap(f => f.id !== d.id ? [f] : f.clau || f.alFull || faltesEnCurs ? [{ ...f, estat: 'descartada' }] : []);
    toast('Falta treta'); passaFaltesAlFull(true); return true;
  },
  'pals-de': d => { const v = E.pals[d.p]; E.pals[d.p] = Math.max(0, Math.min(MAX_PALS, (v ?? 0) + (v === undefined && +d.d < 0 ? 0 : +d.d))); return true; },
  'edita-text': d => { const t = E.textos?.[d.k] || {}, def = TEXT_AVIS[d.k]; ui.textEd = { k: d.k, titol: t.titol ?? def.titol, text: t.text ?? def.text }; ui.textCamp = 'text'; ui.textCaret = null; scrollTo({ top: 0 }); return true; },
  'tanca-text': () => { ui.textEd = null; scrollTo({ top: 0 }); return true; },
  'insereix-var': d => {
    const ed = ui.textEd, camp = ui.textCamp || 'text', v = ed[camp], pos = ui.textCaret ?? v.length;
    const afegit = `[${d.v}]`, abans = v.slice(0, pos), despres = v.slice(pos);
    const sep = abans && !/\s$/.test(abans) ? ' ' : '';
    ed[camp] = abans + sep + afegit + (despres && !/^[\s.,:;!?)]/.test(despres) ? ' ' : '') + despres;
    ui.textCaret = pos + sep.length + afegit.length;
    setTimeout(() => { const el = document.querySelector(`[data-te="${camp}"]`); if (el) { el.focus(); el.setSelectionRange(ui.textCaret, ui.textCaret); } }, 0);
    return true;
  },
  'desa-text': () => {
    const ed = ui.textEd, def = TEXT_AVIS[ed.k];
    E.textos ||= {};
    if (ed.titol === def.titol && ed.text === def.text) delete E.textos[ed.k];
    else E.textos[ed.k] = { titol: ed.titol.trim(), text: ed.text.trim() };
    ui.textEd = null; toast('Text desat per a tota la colla'); scrollTo({ top: 0 }); return true;
  },
  'original-text': () => {
    const def = TEXT_AVIS[ui.textEd.k];
    ui.textEd = { ...ui.textEd, titol: def.titol, text: def.text }; ui.textCaret = null;
    toast("Text original recuperat: toca Desa perquè quedi així"); return true;
  },
  'tria-avis-vot': d => {
    const m = ((ui.noAvisar ||= {})[d.v] ||= new Set());
    m.has(d.p) ? m.delete(d.p) : m.add(d.p);
    return true;
  },
  'avisa-enquesta': d => {
    const v = E.enquestes.find(x => x.id === d.v);
    const han = new Set(v.opcions.flatMap(o => o.vots));
    const fora = ui.noAvisar?.[v.id] || new Set();
    const falten = E.persones.filter(x => !han.has(x.id) && !fora.has(x.id)).map(x => x.id);
    if (!falten.length) return toast('No hi ha ningú marcat per avisar'), true;
    avisa('falta-vot', { enquesta: v.titol, termini: quanCurt(v.fins) }, falten, 'enquesta');
    toast(`Avís enviat a ${falten.length} ${falten.length === 1 ? 'persona' : 'persones'}`);
    return true;
  },
  'obre-assaig': () => { ui.nouAssaig = { data: '', lloc: 'Local de la colla', pals: PALS_PER_DEFECTE, avisa: true }; return true; },
  'tanca-assaig': () => { ui.nouAssaig = null; return true; },
  'crea-assaig': () => {
    const f = ui.nouAssaig;
    if (!f.data) return toast("Tria el dia i l'hora"), true;
    if (new Date(f.data) < new Date()) return toast("Aquest dia ja ha passat. Els assajos passats s'afegeixen des d'Assistència."), true;
    if (E.actes.some(a => a.data.slice(0, 10) === f.data.slice(0, 10))) return toast('Aquest dia ja hi ha un assaig'), true;
    const acte = { id: uid(), data: f.data, lloc: f.lloc.trim() || 'Local de la colla', pals: palsNum(f.pals), temporada: temporadaActual(), resposta: {}, llista: null };
    E.actes.push(acte);
    if (f.avisa) avisa('assaig-nou', { dia: diaHora(acte.data), lloc: acte.lloc }, null, 'assaig');
    ui.nouAssaig = null;
    toast(f.avisa ? 'Assaig fixat i colla avisada' : 'Assaig fixat');
    return true;
  },
  'crea-enquesta': () => {
    const f = ui.form;
    const opcions = f.opcions.filter(o => o.v.trim()).map(o => o.t === 'hora' ? { id: uid(), data: o.v, vots: [] } : { id: uid(), text: o.v.trim(), vots: [] });
    if (!f.titol.trim()) return toast('Escriu la pregunta'), true;
    if (opcions.length < 2) return toast('Posa-hi almenys dues opcions'), true;
    const hores = opcions.filter(o => o.data).map(o => o.data).sort();
    if (f.fins && new Date(f.fins) <= new Date()) return toast('El termini per votar ja ha passat'), true;
    const fins = f.fins || finsPerDefecte(hores[0]);
    opcions.sort((a, b) => (a.data ? 0 : 1) - (b.data ? 0 : 1) || (a.data || '').localeCompare(b.data || ''));
    E.enquestes.unshift({ id: uid(), titol: f.titol.trim(), lloc: hores.length ? (f.lloc.trim() || 'Local de la colla') : '', multi: f.multi, fins, tancada: false, de: E.jo, temporada: temporadaActual(), opcions });
    avisa('enquesta-nova', { enquesta: f.titol.trim() }, null, 'enquesta');
    ui.form = formBuit(); ui.formObert = false;
  },
  avis: () => {
    const text = ui.avis.trim();
    if (!text) return toast("Escriu l'avís primer"), true;
    const per = ui.avisTots === false ? [...(ui.avisPer || [])] : null;
    if (per && !per.length) return toast("Tria a qui va l'avís"), true;
    E.avisos.push({ id: uid(), de: E.jo, data: new Date().toISOString(), text, ...(per ? { per } : {}) });
    ui.avis = ''; ui.avisTots = true; ui.avisPer = [];
    avisa(per ? 'avis-persona' : 'avis-colla', { missatge: text }, per, 'avis');
  },
  pestanya: d => { ui.pestanya = d.p; return true; },
  'tria-acte': d => { ui.acte = d.a; return true; },
  marca: d => { const v = ui.marques.v[d.p]; ui.marques.v[d.p] = v === true ? 'just' : v === 'just' ? false : true; return true; },
  'desa-llista': async () => {
    const a = E.actes.find(x => x.id === ui.acte);
    if (nuvolActiu() && senseFull(FONTS[0]?.doc, 'la llista es desa al full')) return false;
    const abans = { ...(a.llista || {}) };
    a.llista = { ...ui.marques.v };
    Object.entries(a.llista).forEach(([pid, v]) => { if (v === 'just' && !a.llistaText?.[pid] && a.resposta[pid]?.motiu) (a.llistaText ||= {})[pid] = a.resposta[pid].motiu; });
    Object.keys(a.llistaText || {}).forEach(pid => { if (a.llista[pid] !== 'just') delete a.llistaText[pid]; });
    try {
      if (nuvolActiu()) await escriuLlistaAlFull(a);
      toast(`Llista desada al full: ${Object.values(a.llista).filter(v => v === true).length} hi han estat`);
    } catch (e) {
      a.llista = abans;
      toast(e.status === 403 ? 'El teu compte no pot editar el full' : "No s'ha pogut desar al full. Torna-ho a provar.");
    }
    return true;
  },
  'avisa-sota': () => {
    const per = E.persones.filter(x => { const p = percentatge(x.id); return p !== null && p < MINIM; }).map(x => x.id);
    if (!per.length) return toast('Ningú no va per sota'), true;
    const [titol, text] = ompleText('sota-minim', { minim: MINIM });
    E.avisos.push({ id: uid(), de: E.jo, data: new Date().toISOString(), text, per });
    notifica(titol, text, per, 'avis');
  },
  pagat: d => {
    const q = E.quotes.find(x => x.id === d.q);
    q.estat[E.jo] = 'pendent'; toast('Fet! Ho hem dit als caps de colla.');
    avisaCapsT('pagat', 'pagat', { nom: nom(E.jo), concepte: q.titol, import: euros(q.import) });
    return true;
  },
  desfes: d => { delete E.quotes.find(q => q.id === d.q).estat[E.jo]; return true; },
  confirma: d => canviaPagament(d.q, d.p, true),
  'anul-la': d => canviaPagament(d.q, d.p, false),
  'crea-quota': () => {
    const titol = ui.quota.titol.trim(), imp = parseFloat(ui.quota.import);
    if (!titol || !(imp > 0)) return toast("Posa-hi el concepte i l'import"), true;
    if (!ui.quota.tots && !ui.quota.qui.length) return toast('Tria qui ha de pagar'), true;
    E.quotes.unshift({ id: uid(), titol, import: imp, qui: ui.quota.tots ? null : [...ui.quota.qui], estat: {}, temporada: temporadaActual() });
    const qui = ui.quota.tots ? null : [...ui.quota.qui];
    ui.quota = quotaBuida();
    avisa('quota', { concepte: titol, import: euros(imp) }, qui, 'pagament');
  },
  'obre-full': d => { ui.modeTaula = false; ui.font = d.f; ui.fullNom = null; ui.cel = null; ui.cerca = ''; ui.vista = 'full'; scrollTo({ top: 0 }); return false; },
  'tria-full': d => { ui.fullNom = d.f; ui.cel = null; return true; },
  torna: () => { ui.vista = 'mes'; ui.cel = null; return false; },
  recarrega: () => { const f = FONTS.find(x => x.id === ui.font); carregaFull(f, ui.fullNom, true); return true; },
  cel: d => { ui.cel = d.k; return true; },
  'afegeix-fila': () => { const k = `${ui.font}|${ui.fullNom}`; E.filesNoves[k] = (E.filesNoves[k] || 0) + 1; return true; },
  'desfes-edicions': () => { const k = `${ui.font}|${ui.fullNom}`; delete E.edicions[k]; delete E.filesNoves[k]; toast('Canvis desfets'); return true; },
  'importa-colla': () => { importaColla(); },
  elimina: async d => {
    const clau = `${d.t}:${d.id}`;
    if (ui.confirma !== clau) { ui.confirma = clau; return true; }
    ui.confirma = null;
    if (d.t === 'persona' && E.persones.length > 1 && !(await colla('treu', persona(d.id)?.nom))) return true;
    if (d.t === 'avis') E.avisos = E.avisos.filter(x => x.id !== d.id);
    if (d.t === 'enquesta') E.enquestes = E.enquestes.filter(x => x.id !== d.id);
    if (d.t === 'quota') E.quotes = E.quotes.filter(x => x.id !== d.id);
    if (d.t === 'acte') { E.actes = E.actes.filter(x => x.id !== d.id); ui.marques = null; }
    if (d.t === 'persona') {
      if (E.persones.length === 1) return toast('La colla no es pot quedar buida'), true;
      // Surt de la colla d'aquesta temporada; si és d'altres temporades, es queda a l'historial.
      const x = persona(d.id), t = temporadaActual();
      const altres = Array.isArray(x?.temporades) ? x.temporades.filter(y => y !== t) : [];
      E.persones = E.persones.filter(y => y.id !== d.id);
      if (altres.length) { x.temporades = altres; (E.altres ||= []).push(x); }
      if (!E.persones.some(x => x.cap)) E.persones[0].cap = true;
      if (ui.vista === 'fitxa') { ui.vista = ui.fitxaDe || 'mes'; ui.fitxa = null; }
      if (E.jo === d.id) E.jo = (E.persones.find(x => x.cap) || E.persones[0]).id;
      ui.marques = null;
    }
    toast('Eliminat');
    return true;
  },
  'no-eliminis': () => true,
  'persona-cap': d => {
    const x = persona(d.p);
    if (esDev(x)) return true;
    if (x.cap && E.persones.filter(y => y.cap && !esDev(y)).length === 1) return toast('Hi ha d’haver almenys un cap de colla'), true;
    x.cap = !x.cap;
    toast(x.cap ? `${x.nom} ara és cap de colla` : `${x.nom} ja no és cap de colla`);
    return true;
  },
  convida: d => {
    toast('Creant la invitació…');
    convida(d.p).then(codi => { if (codi) { ui.invitacio = { pid: d.p, codi }; pinta(false); document.querySelector('.invitacio')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
    return true;
  },
  'demana-codi-nou': d => { ui.confirma = 'codi-nou:' + d.p; return true; },
  'codi-nou': d => {
    ui.confirma = null;
    toast('Fent un codi nou…');
    convida(d.p, true).then(codi => { if (codi) { ui.invitacio = { pid: d.p, codi }; ui.dispositius = null; pinta(false); toast('Codi nou fet: envia-li el missatge'); } });
    return true;
  },
  'tanca-invitacio': () => { ui.invitacio = null; ui.confirma = null; return true; },
  'copia-invitacio': async d => { try { await navigator.clipboard.writeText(d.t); toast('Missatge copiat'); } catch { toast('No s’ha pogut copiar'); } return true; },
  'persona-edita': d => { ui.editaPersona = d.p; return true; },
  'persona-desa': async d => {
    const v = $('[data-pnom]').value.trim(), x = persona(d.p);
    if (v && v !== x.nom) { if (!(await colla('canvia', x.nom, v))) return true; x.nom = v; toast('Nom canviat, també al full'); }
    ui.editaPersona = null; return true;
  },
  'persona-afegeix': async () => {
    const n = (ui.nouMembre || '').trim();
    if (!n) return toast('Escriu el nom'), true;
    if (E.persones.some(x => netNom(x.nom) === netNom(n))) return toast(`Ja hi ha algú que es diu ${n}`), true;
    if (!(await colla('afegeix', null, n))) return true;
    // Si ja havia estat a la colla en una altra temporada, torna amb el seu historial (i el seu codi).
    const vell = (E.altres || []).find(x => netNom(x.nom) === netNom(n));
    if (vell) {
      vell.temporades = [...new Set([...(vell.temporades || []), temporadaActual()])];
      E.altres = E.altres.filter(x => x !== vell); E.persones.push(vell); ui.nouMembre = ''; ui.marques = null;
      return toast(`${vell.nom} torna a ser de la colla`), true;
    }
    const id = uid();
    E.persones.push({ id, nom: n, cap: false, temporades: [temporadaActual()] }); ui.nouMembre = ''; ui.marques = null;
    toast(`${n} ja és de la colla`);
    if (nuvolActiu()) NUVOL.enviant.then(() => setTimeout(() => accions.convida({ p: id }), 300));
    return true;
  },
  arxiva: d => { const q = E.quotes.find(x => x.id === d.q); q.arxivada = !q.arxivada; toast(q.arxivada ? 'Quota tancada' : 'Quota oberta de nou'); return true; },
  'tria-fulls': () => { gTriaFulls().catch(e => errorGoogle(e, "No s'ha pogut obrir el selector de Google")); return false; },
  'connecta-google': () => {
    if (G.actiu) {
      gConnecta().then(() => pinta(false)).catch(e => errorGoogle(e, "No s'ha pogut connectar amb Google"));
      return false;
    }
    // Simulació: a l'app real s'obre la finestra de Google per triar el compte i donar permís.
    const n = jo().nom.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
    (E.comptes ||= {})[E.jo] = { correu: `${n}@gmail.com (simulat)` };
    toast('Compte de Google connectat (simulat)');
    return true;
  },
  'copia-enllac-google': () => { navigator.clipboard?.writeText(ui.enllacGoogle.url).then(() => toast("Enllaç copiat: enganxa'l al navegador (Chrome o Safari)")); return false; },
  'desconnecta-google': () => {
    if (gNuvol()) NUVOL.db.functions.invoke('google', { body: { desconnecta: true } }).catch(() => {});
    ui.enllacGoogle = null;
    if (G.token && window.google?.accounts) google.accounts.oauth2.revoke(G.token);
    G.token = null; sessionStorage.removeItem('g-token');
    delete E.comptes[E.jo]; toast('Compte desconnectat'); return true; },
  'ves-connecta': () => { ui.vista = 'mes'; setTimeout(() => document.getElementById('connecta')?.scrollIntoView({ behavior: 'smooth' }), 60); return false; },
  info: d => { toast(d.t); return true; },
  'mode-full': d => { ui.modeTaula = d.m === '1'; ui.cel = null; ui.cerca = ''; return true; },
  cicla: d => {
    const k = `${ui.font}|${ui.fullNom}`;
    const seg = { si: 'NO', no: 'Lesió', just: '', '': 'SÍ' }[d.v];
    posaCel(k, +d.r, +d.c, seg);
    return true;
  },
  'paga-full': d => {
    const k = `${ui.font}|${ui.fullNom}`;
    posaCel(k, +d.r, +d.c, +d.v ? euros(+d.v) : euros(0));
    toast(+d.v ? 'Marcat com a pagat' : 'Marcat com a no pagat');
    return true;
  },
  'entra-colla': d => {
    if (ui.confirma !== 'entra:' + d.r) { ui.confirma = 'entra:' + d.r; return true; }
    ui.confirma = null;
    const k = `${ui.font}|${ui.fullNom}`;
    const L = llegeixEspera(fullEditat(k, dadesFull[k]));
    [L.cn, L.ct, L.cd].filter(c => c >= 0).forEach(c => posaCel(k, +d.r, c, ''));
    if (!E.persones.some(x => x.nom === d.n)) E.persones.push({ id: uid(), nom: d.n, cap: false, temporades: [temporadaActual()] });
    toast(`${d.n} ja és de la colla i surt de la llista d'espera`);
    return true;
  },
  'afegeix-espera': () => {
    const k = `${ui.font}|${ui.fullNom}`;
    const n = (ui.esp?.n || '').trim();
    if (!n) return toast('Escriu el nom'), true;
    const L = llegeixEspera(fullEditat(k, dadesFull[k]));
    E.filesNoves[k] = (E.filesNoves[k] || 0) + 1;
    const r = dadesFull[k].files.length + E.filesNoves[k] - 1;
    const t = new Date();
    posaCel(k, r, L.cn, n);
    if (L.ct >= 0) posaCel(k, r, L.ct, (ui.esp?.tel || '').trim());
    if (L.cd >= 0) posaCel(k, r, L.cd, `${t.getDate()}/${t.getMonth() + 1}/${t.getFullYear()}`);
    ui.esp = {};
    toast(`${n} ja és a la llista d'espera`);
    return true;
  },
  pals: d => { E.pals[E.jo] = Math.max(0, Math.min(MAX_PALS, (E.pals[E.jo] ?? 0) + (E.pals[E.jo] === undefined && +d.d < 0 ? 0 : +d.d))); return true; },
  'tria-dia': d => { ui.dia = d.d; ui.cerca = ''; return true; },
  mes: d => { const [a, m] = ui.mes.split('-').map(Number); const n = new Date(a, m - 1 + +d.d, 1); ui.mes = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}`; return true; },
  'nou-acte': () => {
    const c = ui.calAssaig || { hora: '20:00', lloc: 'Local de la colla', pals: PALS_PER_DEFECTE, avisa: true };
    if (!c.hora) return toast("Tria l'hora"), true;
    const acte = { id: uid(), data: `${ui.dia}T${c.hora}`, lloc: c.lloc.trim() || 'Local de la colla', pals: palsNum(c.pals), temporada: temporadaActual(), resposta: {}, llista: null };
    E.actes.push(acte);
    const ambAvis = c.avisa && new Date(acte.data) > new Date();
    if (ambAvis) avisa('assaig-nou', { dia: diaHora(acte.data), lloc: acte.lloc }, null, 'assaig');
    ui.calAssaig = null;
    toast(ambAvis ? 'Assaig afegit i colla avisada' : 'Assaig afegit'); return true;
  },
  tots: d => { Object.keys(ui.marques.v).forEach(k => ui.marques.v[k] = d.v === '1'); return true; },
  'avis-persona': d => { const q = ui.avisPer || []; ui.avisPer = q.includes(d.p) ? q.filter(x => x !== d.p) : [...q, d.p]; return true; },
  'quota-persona': d => { const q = ui.quota.qui; ui.quota.qui = q.includes(d.p) ? q.filter(x => x !== d.p) : [...q, d.p]; return true; },
  'activa-notif': async () => {
    const r = await Notification.requestPermission();
    if (r === 'granted' && nuvolActiu()) {
      try { await subscriuPush(); } catch { toast("No s'han pogut activar en aquest mòbil"); return true; }
    }
    toast(r === 'granted' ? 'Notificacions activades' : "No s'han activat"); return true;
  },
  'prova-notif': () => { notificaLocal('Pastorets de Ribes', 'Això és una notificació de prova. Bon cop de bastó!'); return true; },
  installa: async () => {
    if (!PROMPTE_INSTAL·LA) return true;
    PROMPTE_INSTAL·LA.prompt();
    const { outcome } = await PROMPTE_INSTAL·LA.userChoice;
    PROMPTE_INSTAL·LA = null;
    if (outcome === 'accepted') ACABADA_INSTAL·LAR = true;
    if (CAL_INSTAL·LAR) return pinta(false), true;
    if (outcome === 'accepted') toast("Instal·lada! Ja la tens a la pantalla d'inici.");
    return true;
  }
};

document.addEventListener('click', async e => {
  if (e.target.closest('.cel-in')) return;
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const fn = accions[b.dataset.act];
  if (!fn) return;
  if (b.dataset.act !== 'elimina' && b.dataset.act !== 'entra-colla') ui.confirma = null;
  const y = scrollY;
  const quiet = await fn(b.dataset);
  desa();
  pinta(!quiet);
  // La fitxa s'obre per dalt; en tancar-la, es torna on s'era.
  if (b.dataset.act === 'fitxa') scrollTo({ top: 0 });
  else if (b.dataset.act === 'tanca-fitxa') scrollTo({ top: ui.fitxaY || 0 });
  else if (quiet || b.dataset.act !== 'vista') scrollTo({ top: y });
});

// Els camps de text es guarden a mesura que s'escriu, perquè no es perdin en repintar.
document.addEventListener('input', e => {
  const t = e.target;
  if (t.hasAttribute('data-nova-falta')) ui.novaFalta = { ...(ui.novaFalta || { tipus: 'lleu' }), motiu: t.value };
  else if (t.dataset.ca) ui.calAssaig[t.dataset.ca] = t.type === 'checkbox' ? t.checked : t.value;
  else if (t.dataset.na) ui.nouAssaig[t.dataset.na] = t.type === 'checkbox' ? t.checked : t.value;
  else if (t.dataset.f === 'avis') ui.avis = t.value;
  else if (t.dataset.f === 'multi') ui.form.multi = t.checked;
  else if (t.dataset.f) ui.form[t.dataset.f] = t.value;
  else if (t.dataset.oi !== undefined) ui.form.opcions[+t.dataset.oi].v = t.value;
  else if (t.dataset.esp) (ui.esp ||= {})[t.dataset.esp] = t.value;
  else if (t.dataset.te && ui.textEd) { ui.textEd[t.dataset.te] = t.value; ui.textCamp = t.dataset.te; ui.textCaret = t.selectionStart; refrescaPreviText(); }
  else if (t.hasAttribute('data-nou-membre')) ui.nouMembre = t.value;
  else if (t.hasAttribute('data-nova-temp')) ui.novaTemp = t.value;
  else if (t.id === 'motiu') ui.motiuTemp = t.value;
  else if (t.id === 'just-fins') ui.justFins = t.value;
  else if (t.dataset.funcio) { E.funcions[t.dataset.funcio] = t.checked; desa(); pinta(false); }
  else if (t.hasAttribute('data-mode-dev')) {
    E.prefs ||= {}; E.prefs[E.jo] = { ...(E.prefs[E.jo] || {}), modePastoret: !t.checked };
    ui.marques = null; desa(); pinta();
    toast(t.checked ? `Mode ${ETIQUETA_ADMIN.toLowerCase()} activat` : 'Mode pastoret: ara veus l’app com la resta de la colla');
  }
  else if (t.dataset.pref) { E.prefs ||= {}; E.prefs[E.jo] = { ...(E.prefs[E.jo] || {}), [t.dataset.pref]: t.checked }; desa(); }
  else if (t.dataset.aF === 'tots') { ui.avisTots = t.checked; pinta(false); }
  else if (t.dataset.qF === 'tots') { ui.quota.tots = t.checked; pinta(false); }
  else if (t.dataset.qF) ui.quota[t.dataset.qF] = t.value;
  else if (t.hasAttribute('data-cerca')) {
    ui.cerca = t.value;
    filtra();
  }
});

// On és el cursor als camps dels textos dels avisos (per afegir-hi [nom], [dia]…).
['focusout', 'keyup', 'click'].forEach(ev => document.addEventListener(ev, e => {
  const t = e.target;
  if (t?.dataset?.te && ui.textEd) { ui.textCamp = t.dataset.te; ui.textCaret = t.selectionStart; }
}));

function filtra() {
  const q = (ui.cerca || '').trim().toLowerCase();
  document.querySelectorAll('#vista [data-nom]').forEach(r => r.hidden = !!q && !r.dataset.nom.includes(q));
}

// Edició de caselles dels fulls (només caps de colla).
function desaCel(inp) {
  const k = `${ui.font}|${ui.fullNom}`, kk = inp.dataset.cel;
  const [r, c] = kk.split(',').map(Number);
  const orig = dadesFull[k]?.files?.[r]?.[c] ?? '';
  const ed = (E.edicions[k] ||= {});
  if (inp.value === orig) delete ed[kk]; else ed[kk] = inp.value;
  if (!Object.keys(ed).length) delete E.edicions[k];
  desa();
}
document.addEventListener('change', e => { if (e.target.matches('.cel-in')) desaCel(e.target); });
document.addEventListener('keydown', e => {
  if (!e.target.matches('.cel-in')) return;
  if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
  if (e.key === 'Escape') { ui.cel = null; pinta(false); }
});
document.addEventListener('focusout', e => {
  if (!e.target.matches('.cel-in')) return;
  const kk = e.target.dataset.cel;
  desaCel(e.target);
  setTimeout(() => { if (ui.cel === kk) { ui.cel = null; const y = scrollY; pinta(false); scrollTo({ top: y }); } }, 120);
});

// Recorda quines llistes de pagaments estan obertes perquè no es tanquin en repintar.
document.addEventListener('toggle', e => {
  const q = e.target.dataset?.qdet;
  if (q) e.target.open ? ui.qObertes.add(q) : ui.qObertes.delete(q);
  if (e.target.hasAttribute?.('data-hist')) ui.histQ = e.target.open;
  const tq = e.target.dataset?.tempQ;
  if (tq) { ui.tempQ ||= new Set(); e.target.open ? ui.tempQ.add(tq) : ui.tempQ.delete(tq); }
  if (e.target.hasAttribute?.('data-connecta')) ui.connectaObert = e.target.open;
}, true);

document.addEventListener('change', e => {
  if (e.target.id === 'qui') {
    E.jo = e.target.value; ui.marques = null; desa(); pinta();
    toast(`Ara veus l'app com ${nom(E.jo)}${jo().cap ? ` (${jo().admin ? ETIQUETA_ADMIN.toLowerCase() : 'cap de colla'})` : ''}`);
  }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
// L'arrencada és a nuvol.js (amb dades compartides) o allà mateix fa pinta() (prototip).

// Versió nova publicada: si fa poc que s'ha obert l'app, es recarrega sola; si no, es veurà la propera vegada.
navigator.serviceWorker?.addEventListener('message', m => {
  if (m.data?.tipus !== 'nova-versio') return;
  if (performance.now() < 8000 && !sessionStorage.getItem('recarregada')) { sessionStorage.setItem('recarregada', '1'); location.reload(); }
});
