// Notificacions de la colla (Web Push).
// GET  → torna la clau pública VAPID (la crea la primera vegada; la privada no surt mai del servidor).
// POST → {titol, text}: només un cap la pot cridar; s'envia a tots els mòbils subscrits menys el de qui l'envia.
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const claus = await clausVapid();
    if (req.method === "GET") return json({ publica: claus.publica });

    // Qui l'envia ha de ser cap de colla.
    const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    const { data: u } = await admin.auth.getUser(token);
    if (!u?.user) return json({ error: "Sense sessió" }, 401);
    const { data: usuari } = await admin.from("usuaris").select("persona").eq("uid", u.user.id).maybeSingle();
    if (!usuari) return json({ error: "No ets de la colla" }, 403);
    const { data: p } = await admin.from("registres").select("dades").eq("col", "persona").eq("id", usuari.persona).maybeSingle();
    if (!p?.dades?.cap) return json({ error: "Només els caps" }, 403);

    const { titol, text } = await req.json();
    if (!titol || typeof titol !== "string") return json({ error: "Falta el títol" }, 400);

    webpush.setVapidDetails("https://kitus1309.github.io/pastorets-ribes/", claus.publica, claus.privada);
    const { data: subs } = await admin.from("subscripcions").select("endpoint, dades, persona");
    let enviades = 0;
    await Promise.all((subs || []).filter((s) => s.persona !== usuari.persona).map(async (s) => {
      try {
        await webpush.sendNotification(s.dades, JSON.stringify({ title: titol.slice(0, 80), body: String(text || "").slice(0, 240) }), { TTL: 60 * 60 * 24 });
        enviades++;
      } catch (e) {
        const codi = (e as { statusCode?: number }).statusCode;
        if (codi === 404 || codi === 410) await admin.from("subscripcions").delete().eq("endpoint", s.endpoint);
      }
    }));
    return json({ enviades });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
