// Notificacions de la colla (Web Push).
// GET  → torna la clau pública VAPID (la crea la primera vegada; la privada no surt mai del servidor).
// POST {titol, text, tipus, per?}       → només un cap: a tota la colla o, si hi ha "per", només a aquestes persones.
// POST {titol, text, tipus, aCaps: true} → qualsevol membre: només als caps (p. ex. "he pagat", vots, respostes).
// POST {recordatori: true}               → el crida el cron cada 5 minuts: avisa una hora abans de cada assaig.
//                                          No envia res que no toqui i cada assaig s'avisa una sola vegada.
// Cada cap pot desactivar tipus de notificacions (registre "prefs" amb {tipus: false}). La resta les rep totes.
// Es desplega amb --no-verify-jwt: per enviar, la funció comprova ella mateixa la sessió.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (d: unknown, status = 200) =>
  new Response(JSON.stringify(d), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Clau de servidor: la clàssica o, als projectes nous, la primera de SUPABASE_SECRET_KEYS.
function clauServidor(): string {
  const v = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (v) return v;
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); return Object.values(k)[0] as string; } catch { return ""; }
}
const admin = createClient(Deno.env.get("SUPABASE_URL")!, clauServidor(), { auth: { persistSession: false } });

async function clausVapid() {
  const { data } = await admin.from("vapid").select("publica, privada").eq("id", 1).maybeSingle();
  if (data) return data;
  const k = webpush.generateVAPIDKeys();
  const nova = { id: 1, publica: k.publicKey, privada: k.privateKey };
  const { error } = await admin.from("vapid").insert(nova);
  if (error) { // una altra crida l'ha creada alhora
    const { data: d2 } = await admin.from("vapid").select("publica, privada").eq("id", 1).single();
    return d2!;
  }
  return nova;
}

type Persona = { cap: boolean; prefs: Record<string, boolean> };
async function persones(): Promise<Map<string, Persona>> {
  const { data } = await admin.from("registres").select("col, id, dades").in("col", ["persona", "prefs"]);
  const m = new Map<string, Persona>();
  (data || []).filter((r) => r.col === "persona").forEach((r) => m.set(r.id, { cap: !!r.dades?.cap, prefs: {} }));
  (data || []).filter((r) => r.col === "prefs").forEach((r) => { const p = m.get(r.id); if (p) p.prefs = r.dades || {}; });
  return m;
}

// Envia a les persones que passen el filtre. Els caps que han desactivat aquest tipus no el reben.
async function envia(titol: string, text: string, tipus: string, filtre: (persona: string, p: Persona) => boolean) {
  const claus = await clausVapid();
  webpush.setVapidDetails("https://kitus1309.github.io/pastorets-ribes/", claus.publica, claus.privada);
  const ps = await persones();
  const { data: subs } = await admin.from("subscripcions").select("endpoint, dades, persona");
  let enviades = 0;
  await Promise.all((subs || []).filter((s) => {
    const p = ps.get(s.persona);
    if (!p || !filtre(s.persona, p)) return false;
    return !(p.cap && p.prefs[tipus] === false);
  }).map(async (s) => {
    try {
      await webpush.sendNotification(s.dades, JSON.stringify({ title: titol.slice(0, 80), body: String(text || "").slice(0, 240) }), { TTL: 60 * 60 * 24 });
      enviades++;
    } catch (e) {
      const codi = (e as { statusCode?: number }).statusCode;
      if (codi === 404 || codi === 410) await admin.from("subscripcions").delete().eq("endpoint", s.endpoint);
    }
  }));
  return enviades;
}

// Les hores dels assajos són hora de Catalunya ("2026-12-07T20:00"). Es passen a UTC.
function horaCatalunyaAUtc(s: string): number {
  const [d, h] = s.split("T");
  const [Y, M, D] = d.split("-").map(Number);
  const [hh, mm] = (h || "00:00").split(":").map(Number);
  const comSiFosUtc = Date.UTC(Y, M - 1, D, hh, mm);
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(comSiFosUtc)).map((p) => [p.type, p.value]));
  const vist = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return comSiFosUtc - (vist - comSiFosUtc);
}

// Textos per defecte dels avisos automàtics (els mateixos que a l'app). Els caps els poden canviar
// a Més → Textos dels avisos; aquí es llegeixen de config/textos.
const TEXTOS: Record<string, { titol: string; text: string; vars: string[] }> = {
  "recordatori-pals": { titol: "⏰ Assaig d'aquí a una hora", text: "A les [hora] · [lloc]. Porta els pals!", vars: ["hora", "lloc"] },
  "recordatori": { titol: "⏰ Assaig d'aquí a una hora", text: "A les [hora] · [lloc]. Fins ara!", vars: ["hora", "lloc"] },
  "falten-pals": { titol: "🪵 Falten [falten] pals per a demà", text: "Assaig de [dia]: n'arriben [arriben] de [calen]. [qui]", vars: ["falten", "dia", "arriben", "calen", "qui"] },
  "falta-vot": { titol: "🗳️ Falta el teu vot", text: "“[enquesta]”: vota abans de [termini].", vars: ["enquesta", "termini"] },
};
async function texte(k: string, vals: Record<string, string | number>): Promise<[string, string]> {
  const { data } = await admin.from("registres").select("dades").eq("col", "config").eq("id", "textos").maybeSingle();
  const d = TEXTOS[k], t = (data?.dades || {})[k] || {};
  const f = (x: string) => String(x).replace(/\[(\w+)\]/g, (m, v) => d.vars.includes(v) ? String(vals[v] ?? "") : m).replace(/ {2,}/g, " ").trim();
  return [f(t.titol ?? d.titol), f(t.text ?? d.text)];
}

async function recordatoris() {
  const ara = Date.now();
  const { data: actes } = await admin.from("registres").select("id, dades").eq("col", "acte");
  let enviades = 0;
  for (const a of actes || []) {
    const data = a.dades?.data as string | undefined;
    if (!data || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(data)) continue;
    const falta = horaCatalunyaAUtc(data) - ara;
    if (falta <= 0 || falta > 60 * 60 * 1000) continue;
    // Una sola vegada per assaig i hora (si es canvia l'hora, es torna a avisar).
    const { error } = await admin.from("recordatoris").insert({ acte: a.id, data });
    if (error) continue;
    const { data: resp } = await admin.from("registres").select("persona, dades").eq("col", "resposta").like("id", `${a.id}|%`);
    const noHiSeran = new Set((resp || []).filter((r) => r.dades?.v?.v === "no").map((r) => r.persona));
    // També qui té un període justificat (lesió, Erasmus…) que cobreix aquest dia, si no ha dit res d'aquest assaig.
    const dia = data.slice(0, 10);
    const { data: periodes } = await admin.from("registres").select("persona, dades").eq("col", "resposta").not("dades->v->>fins", "is", null);
    const actesPerId = new Map((actes || []).map((x) => [x.id, String(x.dades?.data || "").slice(0, 10)]));
    for (const r of periodes || []) {
      const ini = actesPerId.get(r.dades?.acte), fi = r.dades?.v?.fins;
      if (r.dades?.v?.justifica && ini && dia >= ini && dia <= fi && !(resp || []).some((x) => x.persona === r.persona)) noHiSeran.add(r.persona);
    }
    const lloc = String(a.dades?.lloc || "Local de la colla");
    // «Porta els pals!» només a qui en té.
    const { data: palsRegs } = await admin.from("registres").select("persona, dades").eq("col", "pal");
    const ambPals = new Set((palsRegs || []).filter((r) => Number(r.dades?.v) > 0).map((r) => r.persona));
    const vals = { hora: data.slice(11, 16), lloc };
    enviades += await envia(...await texte("recordatori-pals", vals), "recordatori", (persona) => !noHiSeran.has(persona) && ambPals.has(persona));
    enviades += await envia(...await texte("recordatori", vals), "recordatori", (persona) => !noHiSeran.has(persona) && !ambPals.has(persona));
  }
  return enviades + await avisPals(actes || [], ara) + await avisVots(ara);
}

const DIES = ["diumenge", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte"];
const quanEs = (d: string) => `${DIES[new Date(d.slice(0, 10) + "T12:00Z").getUTCDay()]} ${+d.slice(8, 10)}/${+d.slice(5, 7)} a les ${d.slice(11, 16)}`;

// Colla de la temporada actual (qui surt a la pestanya de la temporada triada).
async function collaActual(): Promise<Set<string>> {
  const { data } = await admin.from("registres").select("col, id, dades").in("col", ["persona", "config"]);
  const t = (data || []).find((r) => r.col === "config" && r.id === "temporada")?.dades?.full;
  return new Set((data || []).filter((r) => r.col === "persona" && (!t || !Array.isArray(r.dades?.temporades) || r.dades.temporades.includes(t))).map((r) => r.id));
}

// El dia abans de cada assaig (24 hores abans), si no arriben prou pals, avisa només els caps.
async function avisPals(actes: { id: string; dades: Record<string, unknown> }[], ara: number) {
  let enviades = 0;
  for (const a of actes) {
    const data = a.dades?.data as string | undefined;
    if (!data || a.dades?.teLlista || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(data)) continue;
    const falta = horaCatalunyaAUtc(data) - ara;
    if (falta <= 0 || falta > 24 * 60 * 60 * 1000) continue;
    const { error } = await admin.from("recordatoris").insert({ acte: `pals:${a.id}`, data });
    if (error) continue;
    const cal = typeof a.dades?.pals === "number" ? a.dades.pals as number : 8;
    const { data: regs } = await admin.from("registres").select("col, id, persona, dades").in("col", ["pal", "persona"]);
    const { data: resps } = await admin.from("registres").select("persona, dades").eq("col", "resposta").like("id", `${a.id}|%`);
    const pals = new Map((regs || []).filter((r) => r.col === "pal").map((r) => [r.persona, Number(r.dades?.v) || 0]));
    const noms = new Map((regs || []).filter((r) => r.col === "persona").map((r) => [r.id, String(r.dades?.nom || "")]));
    const resp = resps || [];
    const hi = resp.filter((r) => r.dades?.v?.v === "si").reduce((t, r) => t + (pals.get(r.persona) || 0), 0);
    if (hi >= cal) continue;
    const noAmbPals = resp.filter((r) => r.dades?.v?.v === "no" && (pals.get(r.persona) || 0) > 0).map((r) => `${noms.get(r.persona)} (${pals.get(r.persona)})`);
    const [titol, text] = await texte("falten-pals", { falten: cal - hi, dia: quanEs(data), arriben: hi, calen: cal, qui: noAmbPals.length ? `No hi seran i en tenen: ${noAmbPals.join(", ")}.` : "" });
    enviades += await envia(titol, text, "pals", (_persona, p) => p.cap && !p.prefs.modePastoret);
  }
  return enviades;
}

// El dia abans que s'acabi el termini d'una enquesta oberta, avisa qui de la colla encara no ha votat.
async function avisVots(ara: number) {
  const { data: enqs } = await admin.from("registres").select("id, dades").eq("col", "enquesta");
  let enviades = 0;
  for (const e of enqs || []) {
    const fins = e.dades?.fins as string | undefined;
    if (e.dades?.tancada || !fins || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(fins)) continue;
    const falta = horaCatalunyaAUtc(fins) - ara;
    if (falta <= 0 || falta > 24 * 60 * 60 * 1000) continue;
    const { error } = await admin.from("recordatoris").insert({ acte: `vot:${e.id}`, data: fins });
    if (error) continue;
    const { data: vots } = await admin.from("registres").select("persona").eq("col", "vot").like("id", `${e.id}|%`);
    const han = new Set((vots || []).map((v) => v.persona));
    const colla = await collaActual();
    enviades += await envia(...await texte("falta-vot", { enquesta: String(e.dades?.titol || ""), termini: quanEs(fins) }), "enquesta", (persona) => colla.has(persona) && !han.has(persona));
  }
  return enviades;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    if (req.method === "GET") return json({ publica: (await clausVapid()).publica });
    const cos = await req.json().catch(() => ({}));
    if (cos.recordatori) return json({ enviades: await recordatoris() });

    // Qui l'envia ha de ser de la colla.
    const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    const { data: u } = await admin.auth.getUser(token);
    if (!u?.user) return json({ error: "Sense sessió" }, 401);
    const { data: usuari } = await admin.from("usuaris").select("persona").eq("uid", u.user.id).maybeSingle();
    if (!usuari) return json({ error: "No ets de la colla" }, 403);

    const { titol, text, per, aCaps } = cos;
    const tipus = typeof cos.tipus === "string" ? cos.tipus : "avis";
    if (!titol || typeof titol !== "string") return json({ error: "Falta el títol" }, 400);
    const jo = usuari.persona;

    // Avisos per als caps: els pot enviar qualsevol membre.
    if (aCaps) return json({ enviades: await envia(titol, text, tipus, (persona, p) => p.cap && !p.prefs.modePastoret && persona !== jo) });

    const { data: p } = await admin.from("registres").select("dades").eq("col", "persona").eq("id", jo).maybeSingle();
    if (!p?.dades?.cap) return json({ error: "Només els caps" }, 403);
    const destinataris = Array.isArray(per) && per.length ? new Set(per.map(String)) : null;
    return json({ enviades: await envia(titol, text, tipus, (persona) => persona !== jo && (!destinataris || destinataris.has(persona))) });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
