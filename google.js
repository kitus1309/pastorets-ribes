// Connexió real amb Google: cada persona inicia la sessió amb el seu compte (OAuth, abast drive.file),
// tria una vegada els fulls de la colla amb el selector de Google, i els canvis s'escriuen
// directament al full amb la Sheets API, amb els seus permisos.
const G = {
  token: null, caduca: 0, client: null, pendent: null,
  get config() { return window.GOOGLE_CONFIG || {}; },
  get actiu() { return !!this.config.clientId; },
};

function carregaScript(src) {
  return new Promise((ok, ko) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = ko;
    document.head.appendChild(s);
  });
}

// Recupera el permís de la sessió (dura una hora).
try { const t = JSON.parse(sessionStorage.getItem('g-token') || 'null'); if (t && t.caduca > Date.now()) Object.assign(G, t); } catch {}

const gTeToken = () => G.token && G.caduca > Date.now() + 60000;

// Amb el núvol, el permís de Google el guarda el servidor (la connexió es fa una sola vegada des del
// navegador, a connecta.html): l'app, també la instal·lada, en demana un d'una hora sense cap finestra.
const gNuvol = () => typeof nuvolActiu === 'function' && nuvolActiu() && !!NUVOL.persona;

async function gDelServidor() {
  const { data, error } = await NUVOL.db.functions.invoke('google', { body: { token: true } });
  if (error || !data) throw { type: 'servidor' };
  const abans = JSON.stringify(compte() || null);
  if (!data.connectat) {
    G.token = null; sessionStorage.removeItem('g-token');
    if (E.comptes?.[E.jo]) delete E.comptes[E.jo];
  } else {
    G.token = data.accessToken; G.caduca = Date.now() + (data.expiresIn || 3600) * 1000;
    sessionStorage.setItem('g-token', JSON.stringify({ token: G.token, caduca: G.caduca }));
    const vell = compte();
    (E.comptes ||= {})[E.jo] = { correu: data.correu, fulls: data.fulls || [], ...(vell?.correu === data.correu && 'editor' in vell ? { editor: vell.editor } : {}) };
  }
  if (JSON.stringify(compte() || null) !== abans) {
    desa(); Object.keys(dadesFull).forEach(k => delete dadesFull[k]);
    if (data.connectat && typeof verificaCap === 'function') verificaCap();
    pinta(false);
  }
  // El que havia quedat pendent d'escriure al full de faltes.
  if (data.connectat && typeof passaFaltesAlFull === 'function') setTimeout(passaFaltesAlFull);
  return !!data.connectat;
}

// Quan es torna a l'app (per exemple, després de connectar Google al navegador), es recull el permís.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && G.actiu && gNuvol()) gDelServidor().catch(() => {});
});

async function gDemanaToken(silenciós = false) {
  if (gNuvol()) { if (!(await gDelServidor())) throw { type: 'no_connectat' }; return; }
  await carregaScript('https://accounts.google.com/gsi/client');
  return new Promise((ok, ko) => {
    G.client = google.accounts.oauth2.initTokenClient({
      client_id: G.config.clientId,
      scope: `${G.config.abast} openid email`,
      callback: r => {
        if (r.error) return ko(r);
        G.token = r.access_token; G.caduca = Date.now() + (r.expires_in || 3600) * 1000;
        sessionStorage.setItem('g-token', JSON.stringify({ token: G.token, caduca: G.caduca }));
        ok();
      },
      error_callback: ko,
    });
    G.client.requestAccessToken({ prompt: silenciós ? '' : 'select_account', hint: compte()?.correu });
  });
}

async function gApi(url, opcions = {}) {
  if (!gTeToken()) await gDemanaToken(true);
  const r = await fetch(url, { ...opcions, headers: { Authorization: `Bearer ${G.token}`, 'Content-Type': 'application/json', ...(opcions.headers || {}) } });
  if (!r.ok) { const e = new Error(`Google ${r.status}`); e.status = r.status; e.cos = await r.text(); throw e; }
  return r.json();
}

// Enllaç d'un sol ús (15 minuts) per connectar Google des del navegador.
async function gEnllac() {
  const { data, error } = await NUVOL.db.functions.invoke('google', { body: { enllac: true } });
  if (error || !data?.codi) throw { type: 'servidor' };
  const url = new URL('connecta.html', location.href); url.search = `?e=${data.codi}`; url.hash = '';
  const android = /Android/i.test(navigator.userAgent);
  // A l'app instal·lada d'Android, l'enllaç s'obre a Chrome (dins l'app, Google no veu els comptes del mòbil).
  const obre = INSTAL·LADA && android
    ? `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url.href)};end`
    : url.href;
  return { url: url.href, obre };
}

async function gConnecta() {
  if (gNuvol()) { ui.enllacGoogle = await gEnllac(); return; }
  await gDemanaToken(false);
  const u = await gApi('https://openidconnect.googleapis.com/v1/userinfo');
  (E.comptes ||= {})[E.jo] = { correu: u.email, fulls: compte()?.fulls || [] };
  desa();
  await gTriaFulls();
}

// Selector de Google: la persona marca els fulls de la colla; només a aquests l'app hi tindrà accés.
async function gTriaFulls() {
  if (gNuvol()) return gConnecta().then(() => pinta(false));
  if (!gTeToken()) await gDemanaToken(true);
  await carregaScript('https://apis.google.com/js/api.js');
  await new Promise(ok => gapi.load('picker', ok));
  const vista = new google.picker.DocsView(google.picker.ViewId.SPREADSHEETS).setIncludeFolders(false).setMode(google.picker.DocsViewMode.LIST);
  const b = new google.picker.PickerBuilder()
    .addView(vista)
    .enableFeature(google.picker.Feature.MULTISELECT_ENABLED)
    .setOAuthToken(G.token)
    .setAppId(G.config.numeroProjecte)
    .setLocale('ca')
    .setTitle('Tria els fulls de la colla')
    .setCallback(d => {
      if (d.action !== google.picker.Action.PICKED) return;
      const ids = d.docs.map(x => x.id);
      const c = compte(); c.fulls = [...new Set([...(c.fulls || []), ...ids])];
      const n = FONTS.filter(f => c.fulls.includes(f.doc)).length;
      desa(); toast(`${n} de ${FONTS.length} fulls connectats`);
      if (typeof verificaCap === 'function') verificaCap();
      Object.keys(dadesFull).forEach(k => delete dadesFull[k]);
      pinta(false);
    });
  if (G.config.clauApi) b.setDeveloperKey(G.config.clauApi);
  // Mostra primer els fulls de la colla.
  vista.setFileIds?.(FONTS.map(f => f.doc).join(','));
  b.build().setVisible(true);
}

const gConnectat = doc => G.actiu && !!compte()?.fulls?.includes(doc);

// Lectura exacta amb la Sheets API (les files i columnes coincideixen amb les del full: A1 = [0][0]).
async function gLlegeix(doc, full) {
  const r = await gApi(`https://sheets.googleapis.com/v4/spreadsheets/${doc}/values/${encodeURIComponent(`'${full}'`)}?valueRenderOption=FORMATTED_VALUE`);
  return (r.values || []).map(f => f.map(String));
}

const lletraCol = c => { let s = ''; c++; while (c) { const m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; };

async function gEscriu(doc, full, r, c, v) {
  const rang = encodeURIComponent(`'${full}'!${lletraCol(c)}${r + 1}`);
  await gApi(`https://sheets.googleapis.com/v4/spreadsheets/${doc}/values/${rang}?valueInputOption=USER_ENTERED`,
    { method: 'PUT', body: JSON.stringify({ values: [[v]] }) });
}
