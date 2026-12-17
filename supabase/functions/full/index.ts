// Sincronització amb els fulls de Google (el full és qui mana).
// POST {sincronitza: true}            → el crida el cron cada 5 minuts (i l'app en obrir-se). Llegeix les pestanyes
//                                       del full d'assistència (temporades), l'assistència de la temporada actual i
//                                       els pagaments del full d'economia i les faltes, i ho posa a l'app.
// POST {verifica: true, googleToken}  → un membre connectat amb Google: si el seu compte pot editar el full, és cap
//                                       de colla a l'app; si no, no. Així, qui no pot editar el full no pot editar l'app.
// Es desplega amb --no-verify-jwt: la verificació comprova ella mateixa la sessió de l'app.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (d: unknown, status = 200) =>
  new Response(JSON.stringify(d), { status, headers: { ...cors, "Content-Type": "application/json" } });

function clauServidor(): string {
  const v = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (v) return v;
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); return Object.values(k)[0] as string; } catch { return ""; }
}
const admin = createClient(Deno.env.get("SUPABASE_URL")!, clauServidor(), { auth: { persistSession: false } });

const uid = () => Math.random().toString(36).slice(2, 9);
const net = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

// Valor d'una casella del full → valor de l'app.
export function valorCel(s: string): true | false | "just" | null {
  const t = String(s || "").trim().toUpperCase();
  if (!t) return null;
  if (/^SÍ|^SI\b/.test(t)) return true;
  if (t === "NO") return false;
  if (/LESI|ERASMUS|JUSTIF|MALALT|FEINA/.test(t)) return "just";
  return null;
}
function llegeixData(h: string): string | null {
  const m = String(h || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
}

type Font = { id: string; doc: string; fulls: string[]; [k: string]: unknown };
const esPlantilla = (n: string) => /PLANTILLA/i.test(n);

async function configuracio() {
  const { data } = await admin.from("registres").select("id, dades").eq("col", "config").in("id", ["fonts", "temporada"]);
  const fontsReg = data?.find((r) => r.id === "fonts")?.dades;
  const fonts = (fontsReg?.llista || fontsReg || []) as Font[];
  const assist = fonts.find((f) => f.id === "assist") || fonts[0];
  const economia = fonts.find((f) => f.id === "economia");
  const triada = data?.find((r) => r.id === "temporada")?.dades?.full as string | undefined;
  return { fonts, assist, economia, triada, doc: assist?.doc as string, full: (triada || assist?.fulls?.[0]) as string };
}

// Pestanyes d'un full compartit per enllaç (nom i gid), en l'ordre del full.
async function pestanyes(doc: string): Promise<{ nom: string; gid: string }[]> {
  const t = await (await fetch(`https://docs.google.com/spreadsheets/d/${doc}/htmlview`)).text();
  const r: { nom: string; gid: string }[] = [];
  for (const m of t.matchAll(/items\.push\(\{name: "((?:[^"\\]|\\.)*)", pageUrl: "[^"]*?gid=(-?\d+)/g)) {
    let nom = m[1]; try { nom = JSON.parse(`"${m[1].replace(/\\x([0-9a-f]{2})/gi, "\\u00$1")}"`); } catch { /* es queda tal qual */ }
    r.push({ nom, gid: m[2] });
  }
  return r;
}

// CSV tal com el veu la gent (sense que Google endevini tipus de columna).
function llegeixCsv(t: string): string[][] {
  const files: string[][] = []; let fila: string[] = [], cel = "", cometes = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (cometes) {
      if (c === '"' && t[i + 1] === '"') { cel += '"'; i++; } else if (c === '"') cometes = false; else cel += c;
    } else if (c === '"') cometes = true;
    else if (c === ",") { fila.push(cel); cel = ""; }
    else if (c === "\n") { fila.push(cel); files.push(fila.map((x) => x.trim())); fila = []; cel = ""; }
    else if (c !== "\r") cel += c;
  }
  if (cel || fila.length) { fila.push(cel); files.push(fila.map((x) => x.trim())); }
  return files;
}
async function llegeixFull(doc: string, gid: string): Promise<string[][]> {
  const r = await fetch(`https://docs.google.com/spreadsheets/d/${doc}/export?format=csv&gid=${gid}`);
  if (!r.ok) throw new Error(`No s'ha pogut llegir el full (${r.status})`);
  return llegeixCsv(await r.text());
}
// La columna dels noms és la que diu “PASTORETS” a la capçalera (a la plantilla nova és la B).
const colNoms = (cap: string[]) => Math.max(0, cap.findIndex((h) => /^PASTORETS$/i.test(h.trim())));

// Els noms d'una pestanya: de la fila 2 avall a la columna dels noms, fins a la taula de percentatges.
function filesNoms(f: string[][]) {
  const cn = colNoms(f[0] || []);
  const noms: { fila: number; nom: string }[] = [];
  for (let i = 1; i < f.length; i++) {
    const n = (f[i][cn] || "").trim();
    if (!n || /^(ASSIST|PERCENT|PASTORETS)/i.test(n)) break;
    noms.push({ fila: i, nom: n });
  }
  return noms;
}
const nomsDe = (f: string[][]) => filesNoms(f).map((n) => n.nom);

async function sincronitza() {
  const cfg = await configuracio();
  if (!cfg.doc) return { error: "Sense full configurat" };
  const resultat: Record<string, unknown> = {};

  // 1. Temporades: les pestanyes del full (menys les plantilles). Una pestanya nova al davant passa a ser l'actual.
  const pest = await pestanyes(cfg.doc);
  const temporades = pest.filter((p) => !esPlantilla(p.nom)).map((p) => p.nom);
  let full = cfg.full;
  if (temporades.length && cfg.assist) {
    const noves = temporades.filter((t) => !cfg.assist.fulls.includes(t));
    if (noves.includes(temporades[0])) full = temporades[0];
    if (!temporades.includes(full)) full = temporades[0];
    if (JSON.stringify(temporades) !== JSON.stringify(cfg.assist.fulls)) {
      const fonts = cfg.fonts.map((f) => (f === cfg.assist ? { ...f, fulls: temporades } : f));
      await admin.from("registres").upsert({ col: "config", id: "fonts", persona: null, dades: fonts });
    }
    if (full !== cfg.triada) await admin.from("registres").upsert({ col: "config", id: "temporada", persona: null, dades: { full } });
  }
  resultat.temporada = full;
  const gid = pest.find((p) => p.nom === full)?.gid;
  if (!gid) return { ...resultat, error: "No trobo la pestanya de la temporada" };

  const f = await llegeixFull(cfg.doc, gid);
  const cap = f[0] || [];
  const cn = colNoms(cap);
  const noms = filesNoms(f);
  const { data: regs } = await admin.from("registres").select("col, id, dades").in("col", ["persona", "acte", "llista"]);
  const persones = (regs || []).filter((r) => r.col === "persona");
  const perNom = new Map(persones.map((p) => [net(p.dades?.nom || ""), p.id]));
  const actes = (regs || []).filter((r) => r.col === "acte");
  const llista = new Map((regs || []).filter((r) => r.col === "llista").map((r) => [r.id, r.dades]));
  const canvis: { col: string; id: string; persona?: string | null; dades: unknown }[] = [];
  const esborra: string[] = [];

  // Cada temporada té la seva colla: qui surt a cada pestanya. Es llegeixen totes les temporades.
  const deTemporada = new Map<string, string[]>();
  for (const t of temporades.length ? temporades : [full]) {
    let nomsT: string[];
    if (t === full) nomsT = noms.map((n) => n.nom);
    else {
      const g = pest.find((p) => p.nom === t)?.gid;
      if (!g) continue;
      try { nomsT = nomsDe(await llegeixFull(cfg.doc, g)); } catch { continue; }
    }
    for (const n of nomsT) deTemporada.set(net(n), [...(deTemporada.get(net(n)) || []), t]);
  }

  // Persones noves del full de la temporada actual → noves a l'app.
  for (const n of noms) {
    if (!perNom.has(net(n.nom))) {
      const id = uid();
      perNom.set(net(n.nom), id);
      canvis.push({ col: "persona", id, dades: { nom: n.nom, cap: false, temporades: deTemporada.get(net(n.nom)) || [full] } });
    }
  }
  // I les que ja hi eren: a quines temporades surten (qui no surt a cap pestanya es queda com estava).
  for (const p of persones) {
    const ts = deTemporada.get(net(p.dades?.nom || ""));
    if (ts && JSON.stringify(ts) !== JSON.stringify(p.dades?.temporades)) canvis.push({ col: "persona", id: p.id, dades: { ...p.dades, temporades: ts } });
  }

  cap.forEach((h, j) => {
    const data = j > cn && llegeixData(h);
    if (!data) return;
    const vals = noms.map((n) => valorCel(f[n.fila][j] || ""));
    // Una columna buida del tot (o que el full no deixa llegir) no esborra res.
    if (vals.every((v) => v === null)) return;
    let acte = actes.find((a) => String(a.dades?.data || "").slice(0, 10) === data);
    if (!acte) {
      acte = { col: "acte", id: uid(), dades: { data: `${data}T20:00`, lloc: "Local de la colla", teLlista: true, temporada: full } };
      actes.push(acte);
      canvis.push(acte);
    } else if (!acte.dades?.teLlista || acte.dades?.temporada !== full) {
      acte.dades = { ...acte.dades, teLlista: true, temporada: full };
      canvis.push({ col: "acte", id: acte.id, dades: acte.dades });
    }
    noms.forEach((n, i) => {
      const pid = perNom.get(net(n.nom))!;
      const id = `${acte!.id}|${pid}`;
      const v = vals[i];
      const ara = llista.get(id);
      if (v === null) { if (ara) esborra.push(id); return; }
      const text = v === "just" ? (f[n.fila][j] || "").trim() : undefined;
      if (!ara || ara.v !== v || (text && ara.text !== text)) canvis.push({ col: "llista", id, dades: { acte: acte!.id, v, ...(text ? { text } : {}) } });
    });
  });

  for (let i = 0; i < canvis.length; i += 200) {
    const { error } = await admin.from("registres").upsert(canvis.slice(i, i + 200).map((c) => ({ col: c.col, id: c.id, persona: c.persona ?? null, dades: c.dades })));
    if (error) throw error;
  }
  if (esborra.length) await admin.from("registres").delete().eq("col", "llista").in("id", esborra);
  Object.assign(resultat, { canvis: canvis.length, esborrats: esborra.length });
  if (cfg.economia) {
    try { resultat.pagaments = await sincronitzaPagaments(cfg.economia, perNom, full); } catch (e) { resultat.pagaments = String(e); }
  }
  const fontF = cfg.fonts.find((x) => x.id === "faltes");
  if (fontF) {
    try { resultat.faltes = await sincronitzaFaltes(fontF, perNom); } catch (e) { resultat.faltes = String(e); }
  }
  return resultat;
}

const diners = (s: string) => {
  const t = String(s || "").replace(/[^\d,.-]/g, "");
  if (!t) return null;
  const n = parseFloat(/,\d{1,2}$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, ""));
  return isNaN(n) ? null : n;
};

// Pagaments: al full d'economia cada concepte és un bloc de columnes (títol a dalt, noms a sota i l'import al costat).
// Qui hi surt amb un import més gran que zero ha pagat. Els conceptes nous del full es creen a l'app.
export function blocsEconomia(f: string[][]) {
  const blocs: { titol: string; col: number; files: { fila: number; nom: string; import: number | null }[] }[] = [];
  const cap = f[0] || [];
  cap.forEach((t, j) => {
    if (!t.trim() || diners(t) !== null && !/[a-z]/i.test(t)) return;
    const files = [];
    for (let i = 1; i < f.length; i++) {
      const n = (f[i]?.[j] || "").trim();
      if (!n || /^TOTAL/i.test(n)) break;
      files.push({ fila: i, nom: n, import: diners(f[i]?.[j + 1] || "") });
    }
    blocs.push({ titol: t.trim(), col: j, files });
  });
  return blocs;
}

// Temporada d'un concepte: la que diu el títol (“QUOTA st Pere 2025” → “Sant Pere 2025”) o, si no en diu cap,
// la del concepte següent del full (els blocs van per ordre de temps), o l'anterior, o l'actual.
const temporadaTitol = (t: string) => { const m = t.match(/(PERE|PAU)\s*(\d{4})/i); return m ? `Sant ${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()} ${m[2]}` : null; };
function temporadesBlocs(titols: string[], actual: string) {
  const t = titols.map(temporadaTitol);
  return t.map((x, i) => x || t.slice(i + 1).find(Boolean) || t.slice(0, i).reverse().find(Boolean) || actual);
}

async function sincronitzaPagaments(eco: Font, perNom: Map<string, string>, actual: string) {
  const pest = await pestanyes(eco.doc);
  const gid = pest.find((p) => p.nom === eco.fulls?.[0])?.gid ?? pest[0]?.gid;
  if (!gid) return "sense pestanya";
  const blocs = blocsEconomia(await llegeixFull(eco.doc, gid));
  const temps = temporadesBlocs(blocs.map((b) => b.titol), actual);
  const { data: regs } = await admin.from("registres").select("col, id, persona, dades").in("col", ["quota", "pagament"]);
  const quotes = (regs || []).filter((r) => r.col === "quota");
  const pags = new Map((regs || []).filter((r) => r.col === "pagament").map((r) => [r.id, r]));
  const canvis: { col: string; id: string; persona: string | null; dades: unknown }[] = [];
  const esborra: string[] = [];
  for (const [bi, b] of blocs.entries()) {
    const fets = b.files.map((x) => ({ pid: perNom.get(net(x.nom)), import: x.import })).filter((x) => x.pid) as { pid: string; import: number | null }[];
    // Les despeses i els blocs sense ningú de la colla no són quotes.
    if (/DESPES/i.test(b.titol) || !fets.length) continue;
    let q = quotes.find((x) => net(x.dades?.titol || "") === net(b.titol));
    if (!q) {
      const imports = fets.map((x) => x.import).filter((x): x is number => !!x && x > 0);
      const moda = imports.sort((a, c) => imports.filter((v) => v === c).length - imports.filter((v) => v === a).length)[0] || 0;
      q = { col: "quota", id: uid(), persona: null, dades: { titol: b.titol, import: moda, qui: fets.map((x) => x.pid), delFull: true, temporada: temps[bi] } };
      quotes.push(q);
      canvis.push(q);
    } else if (!q.dades?.temporada) {
      q.dades = { ...q.dades, temporada: temps[bi] };
      canvis.push({ col: "quota", id: q.id, persona: null, dades: q.dades });
    }
    const pagat = new Set(fets.filter((x) => (x.import || 0) > 0).map((x) => x.pid));
    for (const pid of pagat) {
      const id = `${q.id}|${pid}`;
      if (pags.get(id)?.dades?.v !== "confirmat") canvis.push({ col: "pagament", id, persona: pid, dades: { quota: q.id, v: "confirmat" } });
    }
    // Confirmat a l'app però no al full: el full mana.
    for (const [id, r] of pags) if (id.startsWith(`${q.id}|`) && r.dades?.v === "confirmat" && !pagat.has(r.persona)) esborra.push(id);
  }
  if (canvis.length) { const { error } = await admin.from("registres").upsert(canvis); if (error) throw error; }
  if (esborra.length) await admin.from("registres").delete().eq("col", "pagament").in("id", esborra);
  return { canvis: canvis.length, esborrats: esborra.length };
}

// Faltes: al full, cada falta és una casella (“Falta Lleu” o “Falta Greu”) de la fila de la persona, sense data ni motiu.
// Per això es compara quantes n'hi ha de cada tipus amb les que l'app sap que són al full (`alFull`).
type Falta = { id: string; actualitzat?: string; dades: Record<string, unknown> };
const TIPUS = ["lleu", "greu"] as const;
export function recomptesFaltes(f: string[][]) {
  const hi = f.findIndex((r) => r.some((c) => /^PASTORETS$/i.test(c.trim())));
  if (hi < 0 || !f[hi].some((c) => /^FALTES$/i.test(c.trim()))) return null;
  const cn = colNoms(f[hi]);
  return f.slice(hi + 1).filter((r) => (r[cn] || "").trim()).map((r) => ({
    nom: r[cn].trim(),
    lleu: r.filter((c) => /^falta lleu$/i.test(c.trim())).length,
    greu: r.filter((c) => /^falta greu$/i.test(c.trim())).length,
  }));
}
// Què ha de canviar a l'app perquè les faltes d'una persona quadrin amb les del full.
export function quadraFaltes(pid: string, full: { lleu: number; greu: number }, regs: Falta[], avui: string, nouId: () => string) {
  const canvis: Falta[] = [], esborra: string[] = [];
  const sobren: Falta[] = [], falten: string[] = [];
  for (const t of TIPUS) {
    const meves = regs.filter((r) => r.dades.tipus === t);
    const alFull = meves.filter((r) => r.dades.alFull);
    let dif = full[t] - alFull.length;
    // N'hi ha de més al full: primer, les de l'app que esperaven passar-hi; la resta són noves.
    for (const r of meves.filter((r) => r.dades.estat === "confirmada" && !r.dades.alFull)) {
      if (dif <= 0) break;
      canvis.push({ id: r.id, dades: { ...r.dades, alFull: true } }); dif--;
    }
    for (; dif > 0; dif--) falten.push(t);
    // N'hi ha de menys: primer, les que ja s'havien tret a l'app; després, les que venien del full; després, les més noves.
    const ordre = (r: Falta) => r.dades.estat !== "confirmada" ? 0 : !r.dades.de && !r.dades.clau ? 1 : 2;
    const ordenades = alFull.slice().sort((a, b) => ordre(a) - ordre(b) || String(b.dades.data || "").localeCompare(String(a.dades.data || "")));
    for (; dif < 0; dif++) {
      const r = ordenades.shift()!;
      if (r.dades.estat !== "confirmada") { const { alFull: _, ...d } = r.dades; canvis.push({ id: r.id, dades: d }); } else sobren.push(r);
    }
  }
  // Una casella que passa de lleu a greu (o al revés) és la mateixa falta: conserva el motiu i la data.
  for (const t of falten) {
    const r = sobren.shift();
    canvis.push(r ? { id: r.id, dades: { ...r.dades, tipus: t } }
      : { id: nouId(), dades: { persona: pid, tipus: t, estat: "confirmada", motiu: "Posada al full", data: avui, alFull: true } });
  }
  // Les que l'app havia proposat queden descartades, perquè no les torni a proposar.
  for (const r of sobren) {
    const { alFull: _, ...d } = r.dades;
    if (d.clau) canvis.push({ id: r.id, dades: { ...d, estat: "descartada" } }); else esborra.push(r.id);
  }
  return { canvis, esborra };
}
async function sincronitzaFaltes(font: Font, perNom: Map<string, string>) {
  const pest = await pestanyes(font.doc);
  const gid = pest.find((p) => p.nom === font.fulls?.[0])?.gid ?? pest[0]?.gid;
  if (!gid) return "sense pestanya";
  const files = recomptesFaltes(await llegeixFull(font.doc, gid));
  if (!files) return "no trobo les columnes PASTORETS i FALTES";
  const { data, error } = await admin.from("registres").select("id, dades, actualitzat").eq("col", "falta");
  if (error) throw error;
  const avui = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
  const canvis: Falta[] = [], esborra: string[] = [];
  for (const x of files) {
    const pid = perNom.get(net(x.nom));
    if (!pid) continue;
    const regs = ((data || []) as Falta[]).filter((r) => r.dades?.persona === pid);
    // Si s'acaba de canviar a l'app, potser el full llegit encara és el d'abans: es mirarà a la passada següent.
    if (regs.some((r) => Date.now() - Date.parse(r.actualitzat || "") < 3 * 60_000)) continue;
    const q = quadraFaltes(pid, x, regs, avui, uid);
    canvis.push(...q.canvis); esborra.push(...q.esborra);
  }
  if (canvis.length) {
    const { error } = await admin.from("registres").upsert(canvis.map((c) => ({ col: "falta", id: c.id, persona: null, dades: c.dades })));
    if (error) throw error;
  }
  if (esborra.length) {
    const { error } = await admin.from("registres").delete().eq("col", "falta").in("id", esborra);
    if (error) throw error;
  }
  return { canvis: canvis.length, esborrats: esborra.length };
}

async function verifica(req: Request, googleToken: string) {
  const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
  const { data: u } = await admin.auth.getUser(token);
  if (!u?.user) return json({ error: "Sense sessió" }, 401);
  const { data: usuari } = await admin.from("usuaris").select("persona").eq("uid", u.user.id).maybeSingle();
  if (!usuari) return json({ error: "No ets de la colla" }, 403);
  const { doc } = await configuracio();
  const r = await fetch(`https://www.googleapis.com/drive/v3/files/${doc}?fields=capabilities(canEdit)&supportsAllDrives=true`, {
    headers: { Authorization: `Bearer ${googleToken}` },
  });
  // 404: aquest compte encara no ha triat el full al selector de Google; no canviem res.
  if (r.status === 404) return json({ cap: null, motiu: "tria-el-full" });
  if (!r.ok) return json({ error: `Google ${r.status}` }, 400);
  const pot = !!(await r.json())?.capabilities?.canEdit;
  // Poder editar el full fa cap de colla; no poder-lo editar no treu ningú de cap (ser cap és un rol de l'app,
  // que decideixen els caps). Sense permís d'edició, el que es desa als fulls no es pot fer.
  const { data: p } = await admin.from("registres").select("dades").eq("col", "persona").eq("id", usuari.persona).maybeSingle();
  if (p && pot && !p.dades?.cap) {
    await admin.from("registres").update({ dades: { ...p.dades, cap: pot } }).eq("col", "persona").eq("id", usuari.persona);
  }
  return json({ cap: pot, editor: pot });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const cos = await req.json().catch(() => ({}));
    if (cos.sincronitza) return json(await sincronitza());
    if (cos.verifica && typeof cos.googleToken === "string") return await verifica(req, cos.googleToken);
    return json({ error: "Petició desconeguda" }, 400);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
