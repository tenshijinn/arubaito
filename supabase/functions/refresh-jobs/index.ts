// refresh-jobs: daily Arubaito jobs refresh.
// Called by pg_cron with ?part=boards-0 … boards-3, feeds, then merge.
// Each part saves to Storage jobs/parts/<part>.json; merge writes the public jobs/jobs.json.
import { createClient } from "npm:@supabase/supabase-js@2";
import { collect, merge, PARTS } from "./core.js";
import { LOGOS, TOKEN_ICONS } from "./logos.js";

const BUCKET = "jobs";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function put(path: string, body: unknown, cache = "300") {
  const { error } = await sb.storage.from(BUCKET).upload(path, new Blob([JSON.stringify(body)], { type: "application/json" }), { upsert: true, contentType: "application/json", cacheControl: cache });
  if (error) throw error;
}

Deno.serve(async (req) => {
  const secret = Deno.env.get("CRON_SECRET");
  if (!secret || req.headers.get("x-cron-secret") !== secret) return new Response("forbidden", { status: 403 });
  const part = new URL(req.url).searchParams.get("part") || "";
  try {
    if (part === "merge") {
      const parts = [];
      for (const p of PARTS) {
        const { data, error } = await sb.storage.from(BUCKET).download(`parts/${p}.json`);
        if (error) throw new Error(`missing part ${p}: ${error.message}`);
        parts.push(JSON.parse(await data.text()));
      }
      const payload = await merge(parts, { logos: LOGOS, tokenIcons: TOKEN_ICONS });
      if (payload.counts.jobs < 200) throw new Error(`only ${payload.counts.jobs} jobs, keeping yesterday's file`);
      await put("jobs.json", payload);
      return Response.json({ ok: true, ...payload.counts, generatedAt: payload.generatedAt });
    }
    if (!PARTS.includes(part)) return new Response(`part must be one of ${PARTS.join(", ")}, merge`, { status: 400 });
    const r = await collect(part);
    await put(`parts/${part}.json`, r, "0");
    return Response.json({ ok: true, part, jobs: r.jobs.length, failed: r.sources.filter((s: { ok: boolean }) => !s.ok).length });
  } catch (e) {
    console.error(part, e);
    return Response.json({ ok: false, part, error: String((e as Error).message || e) }, { status: 500 });
  }
});
