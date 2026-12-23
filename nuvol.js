// Dades compartides de la colla a Supabase.
// L'app treballa amb l'objecte E com sempre; aquí es parteix en registres petits (un per element i,
// per a les coses de cada persona, un per persona), es comparen amb els del servidor i només
// s'envien els que han canviat. Els canvis dels altres arriben en directe.
const NUVOL = {
  db: null, base: new Map(), persona: null, canal: null, enviant: Promise.resolve(),
  get actiu() { return !!window.SUPABASE_CONFIG?.url; },
};
const LOCAL = 'pastorets-local-v1'; // el que és només d'aquest mòbil (comptes de Google, edicions dels fulls…)
const CAMPS_LOCALS = ['edicions', 'filesNoves', 'comptes', 'connectats'];

const clau = (col, id) => `${col}/${id}`;
// Comparació estable: el servidor torna les claus del JSON en un altre ordre.
const canon = v => Array.isArray(v) ? `[${v.map(canon).join(',')}]`
  : v && typeof v === 'object' ? `{${Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}`
  : JSON.stringify(v ?? null);

function esclata(E) {
  const r = new Map();
  const posa = (col, id, dades, persona = null) => r.set(clau(col, id), { col, id, persona, dades });
  [...E.persones, ...(E.altres || [])].forEach(p => { const { id, ...d } = p; posa('persona', id, d); });
  E.actes.forEach(a => {
    const { id, resposta, llista, llistaText, ...d } = a;
    posa('acte', id, { ...d, teLlista: !!llista });
    Object.entries(resposta || {}).forEach(([pid, v]) => posa('resposta', `${id}|${pid}`, { acte: id, v }, pid));
    Object.entries(llista || {}).forEach(([pid, v]) => {
      if (v === null || v === undefined) return;
      const text = v === 'just' ? llistaText?.[pid] : undefined;
      posa('llista', `${id}|${pid}`, { acte: id, v, ...(text ? { text } : {}) });
    });
  });
  E.enquestes.forEach(e => {
    const { id, opcions, ...d } = e;
    posa('enquesta', id, { ...d, opcions: opcions.map(({ vots, ...o }) => o) });
    opcions.forEach(o => o.vots.forEach(pid => posa('vot', `${id}|${o.id}|${pid}`, { enquesta: id, opcio: o.id }, pid)));
  });
  E.avisos.forEach(a => { const { id, ...d } = a; posa('avis', id, d); });
  E.quotes.forEach(q => {
    const { id, estat, ...d } = q;
    posa('quota', id, d);
    Object.entries(estat || {}).forEach(([pid, v]) => posa('pagament', `${id}|${pid}`, { quota: id, v }, pid));
  });
  Object.entries(E.pals || {}).forEach(([pid, n]) => { if (n) posa('pal', pid, { v: n }, pid); });
  Object.entries(E.prefs || {}).forEach(([pid, v]) => posa('prefs', pid, v, pid));
  Object.entries(E.justificacions || {}).forEach(([k, estat]) => posa('justificacio', k, { estat }));
  (E.faltes || []).forEach(f => { const { id, ...d } = f; posa('falta', id, d); });
  posa('config', 'funcions', E.funcions);
  posa('config', 'textos', E.textos || {});
  posa('config', 'fonts', FONTS);
  posa('config', 'docs', DOCS);
  if (E.temporada) posa('config', 'temporada', { full: E.temporada });
  return r;
}

function ajunta(regs, local) {
  const de = col => [...regs.values()].filter(r => r.col === col);
  const persones = de('persona').map(r => ({ id: r.id, ...r.dades })).sort(ordreColla);
  const actes = de('acte').map(r => { const { teLlista, ...d } = r.dades; return { id: r.id, ...d, resposta: {}, ...(teLlista ? { llista: {} } : {}) }; });
  const acte = Object.fromEntries(actes.map(a => [a.id, a]));
  de('resposta').forEach(r => { if (acte[r.dades.acte]) acte[r.dades.acte].resposta[r.persona] = r.dades.v; });
  de('llista').forEach(r => {
    const a = acte[r.dades.acte], pid = r.id.split('|')[1];
    if (!a) return;
    (a.llista ||= {})[pid] = r.dades.v;
    if (r.dades.text) (a.llistaText ||= {})[pid] = r.dades.text;
  });
  const enquestes = de('enquesta').map(r => ({ id: r.id, ...r.dades, opcions: r.dades.opcions.map(o => ({ ...o, vots: [] })) }));
  const enq = Object.fromEntries(enquestes.map(e => [e.id, e]));
  de('vot').forEach(r => enq[r.dades.enquesta]?.opcions.find(o => o.id === r.dades.opcio)?.vots.push(r.persona));
  const quotes = de('quota').map(r => ({ id: r.id, ...r.dades, estat: {} }));
  const quo = Object.fromEntries(quotes.map(q => [q.id, q]));
  de('pagament').forEach(r => { if (quo[r.dades.quota]) quo[r.dades.quota].estat[r.persona] = r.dades.v; });
  const pals = Object.fromEntries(de('pal').map(r => [r.persona, r.dades.v]));
  const prefs = Object.fromEntries(de('prefs').map(r => [r.id, r.dades]));
  const justificacions = Object.fromEntries(de('justificacio').map(r => [r.id, r.dades.estat]));
  const cfg = id => regs.get(clau('config', id))?.dades;
  const fonts = cfg('fonts'), docs = cfg('docs');
  if (fonts) FONTS.splice(0, FONTS.length, ...(fonts.llista || fonts));
  if (docs) DOCS.splice(0, DOCS.length, ...(docs.llista || docs));
  return {
    ...Object.fromEntries(CAMPS_LOCALS.map(k => [k, local[k] || {}])),
    jo: NUVOL.persona, origen: 'nuvol',
    persones, actes, enquestes, quotes, pals, prefs, justificacions,
    faltes: de('falta').map(r => ({ id: r.id, ...r.dades })),
    avisos: de('avis').map(r => ({ id: r.id, ...r.dades })).sort((a, b) => (b.data || '').localeCompare(a.data || '')),
    textos: cfg('textos') || {},
    funcions: cfg('funcions') || { enquestes: true, quotes: true, pals: true, avisos: true },
    temporada: cfg('temporada')?.full,
    ...(() => { // la colla de la temporada actual i, a part, la de les altres temporades
      const t = cfg('temporada')?.full || FONTS[0]?.fulls?.[0];
      return { persones: persones.filter(p => esDeLaTemporada(p, t)), altres: persones.filter(p => !esDeLaTemporada(p, t)) };
    })(),
  };
}

// Envia al servidor el que ha canviat respecte de l'última versió coneguda.
function puja() {
  if (!NUVOL.persona) return;
  const ara = esclata(E), canvis = [], esborrats = [];
  ara.forEach((r, k) => { const b = NUVOL.base.get(k); if (!b || canon(b.dades) !== canon(r.dades) || (b.persona || null) !== (r.persona || null)) canvis.push(r); });
  NUVOL.base.forEach((r, k) => { if (!ara.has(k)) esborrats.push(r); });
  if (!canvis.length && !esborrats.length) return;
  canvis.forEach(r => NUVOL.base.set(clau(r.col, r.id), r));
  esborrats.forEach(r => NUVOL.base.delete(clau(r.col, r.id)));
  NUVOL.enviant = NUVOL.enviant.then(async () => {
    let error = null;
    if (canvis.length) ({ error } = await NUVOL.db.from('registres').upsert(canvis.map(({ col, id, persona, dades }) => ({ col, id, persona, dades }))));
    for (const col of new Set(esborrats.map(r => r.col))) {
      if (error) break;
      ({ error } = await NUVOL.db.from('registres').delete().eq('col', col).in('id', esborrats.filter(r => r.col === col).map(r => r.id)));
    }
    if (error) { toast(/row-level|permission/i.test(error.message) ? 'Això només ho poden canviar els caps' : 'No s\'ha pogut desar: comprova la connexió'); await baixa(); }
  });
}

async function baixa() {
  const { data, error } = await NUVOL.db.from('registres').select('col,id,persona,dades');
  if (error) throw error;
  NUVOL.base = new Map(data.map(r => [clau(r.col, r.id), r]));
  E = ajunta(NUVOL.base, llegeixLocal());
  desaCopia();
  repinta();
}

// Còpia de les últimes dades al mòbil: en obrir l'app es veuen a l'instant i després s'actualitzen.
const COPIA = 'pastorets-copia-v1';
function desaCopia() {
  try { localStorage.setItem(COPIA, JSON.stringify({ persona: NUVOL.persona, regs: [...NUVOL.base.values()] })); } catch {}
}
function obreCopia() {
  try {
    const c = JSON.parse(localStorage.getItem(COPIA) || 'null');
    if (!c?.persona || !c.regs?.length) return false;
    NUVOL.persona = c.persona;
    NUVOL.base = new Map(c.regs.map(r => [clau(r.col, r.id), r]));
    E = ajunta(NUVOL.base, llegeixLocal());
    if (!totes().some(p => p.id === NUVOL.persona)) return false;
    pinta();
    return true;
  } catch { return false; }
}

function llegeixLocal() { try { return JSON.parse(localStorage.getItem(LOCAL)) || {}; } catch { return {}; } }
function desaLocal() { localStorage.setItem(LOCAL, JSON.stringify(Object.fromEntries(CAMPS_LOCALS.map(k => [k, E[k]])))); }

function escolta() {
  let espera;
  NUVOL.canal = NUVOL.db.channel('registres')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'registres' }, p => {
      const r = p.new?.col ? p.new : p.old;
      if (p.eventType === 'DELETE') NUVOL.base.delete(clau(r.col, r.id)); else NUVOL.base.set(clau(r.col, r.id), r);
      clearTimeout(espera);
      espera = setTimeout(() => {
        E = ajunta(NUVOL.base, llegeixLocal()); desaCopia();
        // No repintem si algú està escrivint o tocant la pantalla.
        if (document.activeElement?.matches('input, textarea')) return;
        repinta();
      }, 250);
    })
    .subscribe();
}

// ---------- Entrar amb el codi ----------
function pantallaEntrada(missatge = '') {
  document.body.classList.add('sense-sessio'); amagaArrencada();
  $('.marca span').textContent = 'Ball de Pastorets';
  $('#vista').innerHTML = `<div class="pantalla-entrada">
      <img src="icona.svg" alt="" width="84" height="84">
      <h1>Pastorets de Ribes</h1>
      <p class="sub">L'app de la colla. Per entrar, escriu el codi que t'ha enviat un cap de colla.</p>
      <input id="codi" class="camp" maxlength="6" autocomplete="one-time-code" autocapitalize="characters" placeholder="Codi de 6 lletres" aria-label="Codi d'invitació">
      <button class="boto" id="entra" style="width:100%">Entra</button>
      ${missatge ? `<p class="error-entrada">${esc(missatge)}</p>` : ''}
      <p class="minuscul">${ES_IOS && INSTAL·LADA ? "Aquesta icona és d'abans. Esborra-la, obre l'enllaç que t'han enviat i torna-la a afegir a la pantalla d'inici: després entrarà sola." : "No tens codi? Demana'l a un cap de colla."}</p>
    </div>`;
  $('#menu').innerHTML = '';
  const camp = $('#codi');
  camp.addEventListener('keydown', e => { if (e.key === 'Enter') $('#entra').click(); });
  $('#entra').onclick = () => entraAmbCodi(camp.value);
}

async function entraAmbCodi(codi) {
  codi = String(codi || '').trim().toUpperCase();
  if (codi.length !== 6) return pantallaEntrada('El codi té 6 lletres o números.');
  try {
    if (!(await NUVOL.db.auth.getSession()).data.session) {
      const { error } = await NUVOL.db.auth.signInAnonymously();
      if (error) throw error;
    }
    const { data, error } = await NUVOL.db.rpc('entra', { p_codi: codi });
    if (error) return pantallaEntrada(/incorrecte/i.test(error.message) ? 'Aquest codi no és correcte o ja no funciona.' : 'No s\'ha pogut entrar. Comprova la connexió.');
    NUVOL.persona = data;
    recordaCodi(codi);
    await comença();
  } catch { pantallaEntrada('No s\'ha pogut entrar. Comprova la connexió.'); }
}

// Diu al servidor com s'obre l'app. El "segur que no la té" s'envia un sol cop.
function marcaApp() {
  if (!NUVOL.db || !NUVOL.persona) return;
  const estat = ESTAT_APP;
  if (estat === false) ESTAT_APP = null;
  const torna = () => { if (estat === false) ESTAT_APP = false; };
  NUVOL.db.rpc('marca_app', { p_estat: estat }).then(({ error }) => { if (error) torna(); }, torna);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) marcaApp(); });

async function comença() {
  document.body.classList.remove('sense-sessio');
  await baixa();
  if (!totes().some(p => p.id === NUVOL.persona)) { NUVOL.persona = null; return pantallaEntrada('El teu codi ja no és vàlid. Demana-ne un de nou.'); }
  escolta();
  if (!NUVOL.deCopia && !CAL_INSTAL·LAR) toast(`Hola, ${jo().nom}!`);
  // El full mana: en obrir l'app es porta al moment el que hi hagi de nou al full (a més del cron de cada 5 minuts).
  sincronitzaFull();
  // El permís de Google el guarda el servidor: es recull en obrir l'app (sense cap finestra de Google).
  if (G.actiu) gDelServidor().then(c => c && verificaCap(true), () => {}); else verificaCap(true);
  // Els caps poden veure qui té l'app instal·lada (i qui té els avisos activats).
  marcaApp();
  // Si ja havia donat permís, es torna a apuntar (per si ha canviat de sessió o de clau).
  if ('Notification' in window && Notification.permission === 'granted') subscriuPush().catch(() => {});
}

// El codi de l'enllaç es guarda perquè ningú l'hagi d'escriure mai: ni a la web ni a l'app instal·lada.
// A l'iPhone, l'app de la pantalla d'inici no comparteix la sessió amb Safari; per això l'adreça que es
// desa a la pantalla d'inici porta el codi. A l'iPhone no hi ha manifest (vegeu index.html), perquè es desi aquesta adreça.
const CODI_LOCAL = 'pastorets-codi';
function recordaCodi(codi) {
  try { localStorage.setItem(CODI_LOCAL, codi); } catch {}
  const amb = `${location.pathname}#entra=${codi}`;
  if (ES_IOS && !INSTAL·LADA) history.replaceState(null, '', amb);
  else history.replaceState(null, '', location.pathname);
}

function sincronitzaFull(espera = 0) {
  setTimeout(() => NUVOL.db?.functions.invoke('full', { body: { sincronitza: true } }).catch(() => {}), espera);
}

// Qui pot editar el full és cap de colla a l'app; qui no, no. Ho comprova el servidor amb el compte de Google.
async function verificaCap(silenciós = false) {
  if (!NUVOL.persona || typeof gTeToken !== 'function' || !gTeToken()) return;
  const abans = !!jo()?.cap;
  const { data } = await NUVOL.db.functions.invoke('full', { body: { verifica: true, googleToken: G.token } }).catch(() => ({}));
  if (!data || (data.editor !== true && data.editor !== false)) return;
  const c = compte(), editorAbans = c?.editor;
  if (c) { c.editor = data.editor; desa(); }
  if (!silenciós || data.editor !== editorAbans) {
    if (data.editor) toast(abans ? "El teu compte de Google pot editar el full" : "Pots editar el full: tens permisos de cap de colla");
    else toast("El teu compte de Google només pot veure el full: el que es desa als fulls no ho podràs fer");
  }
  pinta(false);
}

async function arrencaNuvol() {
  NUVOL.db = supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.clau, { auth: { persistSession: true, autoRefreshToken: true } });
  let desat = null; try { desat = localStorage.getItem(CODI_LOCAL); } catch {}
  const codiEnllaç = ((location.hash.match(/entra=([A-Z0-9]{6})/i) || [])[1] || '').toUpperCase() || null;
  // Si ja s'havia entrat abans, es mostra a l'instant l'última còpia i es comprova la sessió per sota.
  if (!codiEnllaç || codiEnllaç === desat) NUVOL.deCopia = obreCopia();
  const { data: { session } } = await NUVOL.db.auth.getSession();
  const { data } = session ? await NUVOL.db.from('usuaris').select('persona').maybeSingle() : { data: null };
  // Si ja hi ha sessió amb aquest mateix codi, no cal tornar a entrar.
  if (codiEnllaç && !(data && codiEnllaç === desat)) return entraAmbCodi(codiEnllaç);
  if (!data) return desat ? entraAmbCodi(desat) : pantallaEntrada();
  if (codiEnllaç) recordaCodi(codiEnllaç);
  NUVOL.persona = data.persona;
  try { await comença(); } catch {
    if (NUVOL.deCopia) return toast('Sense connexió: veus les últimes dades desades');
    amagaArrencada();
    $('#vista').innerHTML = '<section class="carta"><p class="buit">No s\'han pogut carregar les dades. Comprova la connexió i torna-ho a provar.</p></section>';
  }
}

// Invitacions: un cap genera el codi d'un membre i l'envia per WhatsApp.
// Si el membre ja té codi, es reenvia el mateix (no es tanca cap sessió). Només amb `nou` se'n fa un de nou,
// i aleshores el servidor tanca les sessions obertes d'aquesta persona.
async function convida(pid, nou = false) {
  if (!nou) {
    const { data: ja } = await NUVOL.db.from('codis').select('codi').eq('persona', pid).maybeSingle();
    if (ja?.codi) return ja.codi;
  }
  const { data, error } = await NUVOL.db.rpc('nou_codi', { p_persona: pid });
  if (error) { toast('No s\'ha pogut crear la invitació'); return null; }
  return data;
}
const enllaçInvitacio = codi => `${location.origin}${location.pathname}#entra=${codi}`;

// Arrencada.
if (NUVOL.actiu) arrencaNuvol(); else pinta();

// ---------- Notificacions push ----------
const bytesClau = b64 => {
  const p = '='.repeat((4 - b64.length % 4) % 4), s = atob((b64 + p).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, c => c.charCodeAt(0));
};

async function subscriuPush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('Aquest navegador no admet notificacions');
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    const { data, error } = await NUVOL.db.functions.invoke('notifica', { method: 'GET' });
    if (error || !data?.publica) throw error || new Error('Sense clau');
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytesClau(data.publica) });
  }
  const { data: { session } } = await NUVOL.db.auth.getSession();
  const { error } = await NUVOL.db.from('subscripcions').upsert({ endpoint: sub.endpoint, uid: session.user.id, persona: NUVOL.persona, dades: sub.toJSON() });
  if (error) throw error;
}

async function enviaPushCaps(titol, text, tipus) {
  await NUVOL.enviant;
  NUVOL.db.functions.invoke('notifica', { body: { titol, text, tipus, aCaps: true } }).catch(() => {});
}
async function enviaPush(titol, text, per = null, tipus = 'avis') {
  const { error } = await NUVOL.db.functions.invoke('notifica', { body: { titol, text, tipus, ...(per && per.length ? { per } : {}) } });
  if (error) toast("L'avís s'ha desat, però no s'ha pogut enviar la notificació");
}
