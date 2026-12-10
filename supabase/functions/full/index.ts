// Sincronització amb el full d'assistència de Google (el full és qui mana).
// POST {sincronitza: true}            → el crida el cron cada 5 minuts. Llegeix la pestanya de la temporada actual
//                                       (el full és compartit per enllaç) i posa a l'app l'assistència que hi ha al full.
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

async function configuracio() {
  const { data } = await admin.from("registres").select("id, dades").eq("col", "config").in("id", ["fonts", "temporada"]);
  const fonts = data?.find((r) => r.id === "fonts")?.dades;
  const llista = (fonts?.llista || fonts || []) as { id: string; doc: string; fulls: string[] }[];
  const assist = llista.find((f) => f.id === "assist") || llista[0];
  const temporada = (data?.find((r) => r.id === "temporada")?.dades?.full as string) || assist?.fulls?.[0];
  return { doc: assist?.doc as string, full: temporada as string };
}

async function llegeixFull(doc: string, full: string): Promise<string[][]> {
  const url = `https://docs.google.com/spreadsheets/d/${doc}/gviz/tq?tqx=out:json&headers=0&sheet=${encodeURIComponent(full)}`;
  const t = await (await fetch(url)).text();
  const j = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
  if (j.status !== "ok") throw new Error("No s'ha pogut llegir el full");
  return j.table.rows.map((r: { c: ({ v?: unknown; f?: string } | null)[] }) => (r.c || []).map((c) => (c ? String(c.f ?? c.v ?? "") : "").trim()));
}

async function sincronitza() {
  const { doc, full } = await configuracio();
  if (!doc || !full) return { error: "Sense full configurat" };
  const f = await llegeixFull(doc, full);
  const cap = f[0] || [];
  const noms: { fila: number; nom: string }[] = [];
  for (let i = 1; i < f.length; i++) {
    const n = (f[i][0] || "").trim();
    if (!n || /^(ASSIST|PERCENT|PASTORETS)/i.test(n)) break;
    noms.push({ fila: i, nom: n });
  }
  const { data: regs } = await admin.from("registres").select("col, id, dades").in("col", ["persona", "acte", "llista"]);
  const persones = (regs || []).filter((r) => r.col === "persona");
  const perNom = new Map(persones.map((p) => [net(p.dades?.nom || ""), p.id]));
  const actes = (regs || []).filter((r) => r.col === "acte");
  const llista = new Map((regs || []).filter((r) => r.col === "llista").map((r) => [r.id, r.dades]));
  const canvis: { col: string; id: string; persona?: string | null; dades: unknown }[] = [];
  const esborra: string[] = [];

  // Persones noves del full → noves a l'app.
  for (const n of noms) {
    if (!perNom.has(net(n.nom))) {
      const id = uid();
      perNom.set(net(n.nom), id);
      canvis.push({ col: "persona", id, dades: { nom: n.nom, cap: false } });
    }
  }

  cap.forEach((h, j) => {
    const data = j > 0 && llegeixData(h);
    if (!data) return;
    const vals = noms.map((n) => valorCel(f[n.fila][j] || ""));
    // Una columna buida del tot (o que el full no deixa llegir) no esborra res.
    if (vals.every((v) => v === null)) return;
    let acte = actes.find((a) => String(a.dades?.data || "").slice(0, 10) === data);
    if (!acte) {
      acte = { col: "acte", id: uid(), dades: { data: `${data}T20:00`, lloc: "Local de la colla", teLlista: true } };
      actes.push(acte);
      canvis.push(acte);
    } else if (!acte.dades?.teLlista) {
      canvis.push({ col: "acte", id: acte.id, dades: { ...acte.dades, teLlista: true } });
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
  return { full, canvis: canvis.length, esborrats: esborra.length };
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
  const { data: p } = await admin.from("registres").select("dades").eq("col", "persona").eq("id", usuari.persona).maybeSingle();
  if (p && !!p.dades?.cap !== pot) {
    await admin.from("registres").update({ dades: { ...p.dades, cap: pot } }).eq("col", "persona").eq("id", usuari.persona);
  }
  return json({ cap: pot });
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
