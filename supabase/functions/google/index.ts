// Connexió amb Google feta una sola vegada des del navegador; després l'app (també la instal·lada) ja hi queda connectada.
// Cada persona fa servir el seu propi compte: el servidor guarda el seu permís de Google (refresh token) i li
// dona permisos d'una hora quan l'app els necessita. Els canvis als fulls es fan amb el compte de cada persona.
//
// POST {enllac: true}                     (sessió de l'app) → codi d'un sol ús per obrir connecta.html al navegador
// POST {codi, enllac}                     (des de connecta.html) → canvia el codi de Google pel permís i el desa
// POST {fulls, enllac}                    (des de connecta.html) → desa els fulls triats al selector de Google
// POST {token: true}                      (sessió de l'app) → permís d'una hora, el correu i els fulls; o {connectat: false}
// POST {desconnecta: true}                (sessió de l'app) → oblida el compte de Google d'aquesta persona
// Es desplega amb --no-verify-jwt: cada petició comprova ella mateixa la sessió de l'app o el codi d'enllaç.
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
const CLIENT = Deno.env.get("GOOGLE_CLIENT_ID")!;
const SECRET = Deno.env.get("GOOGLE_CLIENT_SECRET")!;

async function personaDeSessio(req: Request): Promise<string | null> {
  const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
  const { data: u } = await admin.auth.getUser(token);
  if (!u?.user) return null;
  const { data } = await admin.from("usuaris").select("persona").eq("uid", u.user.id).maybeSingle();
  return data?.persona ?? null;
}
async function personaDEnllac(codi: string): Promise<string | null> {
  if (typeof codi !== "string" || codi.length < 20) return null;
  const { data } = await admin.from("google_enllacos").select("persona, caduca").eq("codi", codi).maybeSingle();
  return data && new Date(data.caduca).getTime() > Date.now() ? data.persona : null;
}
// Els fulls de la colla (els que s'han de triar al selector de Google).
async function fontsColla(): Promise<{ doc: string; titol: string }[]> {
  const { data } = await admin.from("registres").select("dades").eq("col", "config").eq("id", "fonts").maybeSingle();
  const l = Array.isArray(data?.dades) ? data.dades : data?.dades?.llista || [];
  return l.filter((f: { doc?: string }) => f?.doc).map((f: { doc: string; titol?: string }) => ({ doc: f.doc, titol: f.titol || "Full" }));
}
const aleatori = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");

async function google(params: Record<string, string>) {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: CLIENT, client_secret: SECRET, ...params }),
  });
  const d = await r.json();
  if (!r.ok) throw Object.assign(new Error(d.error_description || d.error || `Google ${r.status}`), { codi: d.error });
  return d;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const cos = await req.json().catch(() => ({}));

    if (cos.enllac === true) {
      const persona = await personaDeSessio(req);
      if (!persona) return json({ error: "Sense sessió" }, 401);
      await admin.from("google_enllacos").delete().lt("caduca", new Date().toISOString());
      const codi = aleatori();
      await admin.from("google_enllacos").insert({ codi, persona, caduca: new Date(Date.now() + 15 * 60_000).toISOString() });
      return json({ codi });
    }

    if (typeof cos.codi === "string" && typeof cos.enllac === "string") {
      const persona = await personaDEnllac(cos.enllac);
      if (!persona) return json({ error: "L'enllaç ha caducat. Torna-ho a provar des de l'app." }, 403);
      const d = await google({ code: cos.codi, grant_type: "authorization_code", redirect_uri: "postmessage" });
      const u = await (await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${d.access_token}` } })).json();
      const { data: abans } = await admin.from("google_comptes").select("refresh, fulls").eq("persona", persona).maybeSingle();
      const refresh = d.refresh_token || abans?.refresh;
      if (!refresh) return json({ error: "Google no ha donat el permís permanent. Torna-ho a provar." }, 400);
      await admin.from("google_comptes").upsert({ persona, correu: u.email, refresh, fulls: abans?.fulls || [], actualitzat: new Date().toISOString() });
      return json({ ok: true, correu: u.email, accessToken: d.access_token, fulls: abans?.fulls || [], fonts: await fontsColla() });
    }

    if (Array.isArray(cos.fulls) && typeof cos.enllac === "string") {
      const persona = await personaDEnllac(cos.enllac);
      if (!persona) return json({ error: "L'enllaç ha caducat. Torna-ho a provar des de l'app." }, 403);
      const { data: c } = await admin.from("google_comptes").select("fulls").eq("persona", persona).maybeSingle();
      if (!c) return json({ error: "Primer cal iniciar la sessió amb Google" }, 400);
      const fulls = [...new Set([...(c.fulls || []), ...cos.fulls.filter((x: unknown) => typeof x === "string")])];
      await admin.from("google_comptes").update({ fulls, actualitzat: new Date().toISOString() }).eq("persona", persona);
      return json({ ok: true, fulls });
    }

    if (cos.token === true || cos.desconnecta === true) {
      const persona = await personaDeSessio(req);
      if (!persona) return json({ error: "Sense sessió" }, 401);
      const { data: c } = await admin.from("google_comptes").select("correu, refresh, fulls").eq("persona", persona).maybeSingle();
      if (cos.desconnecta) {
        if (c) {
          await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(c.refresh)}`, { method: "POST" }).catch(() => {});
          await admin.from("google_comptes").delete().eq("persona", persona);
        }
        return json({ ok: true });
      }
      if (!c) return json({ connectat: false });
      try {
        const d = await google({ refresh_token: c.refresh, grant_type: "refresh_token" });
        return json({ connectat: true, correu: c.correu, fulls: c.fulls || [], accessToken: d.access_token, expiresIn: d.expires_in });
      } catch (e) {
        // El permís s'ha retirat des de Google: cal tornar a connectar.
        if ((e as { codi?: string }).codi === "invalid_grant") { await admin.from("google_comptes").delete().eq("persona", persona); return json({ connectat: false, motiu: "retirat" }); }
        throw e;
      }
    }

    return json({ error: "Petició desconeguda" }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
