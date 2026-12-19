// jobs-file: public read-only door to the private "jobs" storage bucket.
// Serves only the merged jobs.json and the logo images, e.g.
//   /functions/v1/jobs-file/jobs.json
//   /functions/v1/jobs-file/logos/coinbase.png
// Working files (parts/…) are never served.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

const BUCKET = "jobs";
const PathSchema = z.string().regex(/^(jobs\.json|logos\/[a-z0-9-]{1,80}\.png)$/);
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const reply = (body: BodyInit | null, status: number, headers: Record<string, string> = {}) =>
  new Response(body, { status, headers: { ...corsHeaders, ...headers } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return reply("ok", 200);
  if (req.method !== "GET" && req.method !== "HEAD") return reply("method not allowed", 405);

  const raw = decodeURIComponent(new URL(req.url).pathname).replace(/^.*?\/jobs-file\/?/, "");
  const parsed = PathSchema.safeParse(raw);
  if (!parsed.success) return reply("not found", 404);
  const path = parsed.data;

  const { data, error } = await sb.storage.from(BUCKET).download(path);
  if (error || !data) return reply("not found", 404);

  const isJson = path === "jobs.json";
  return reply(req.method === "HEAD" ? null : data, 200, {
    "Content-Type": isJson ? "application/json; charset=utf-8" : "image/png",
    "Cache-Control": isJson ? "public, max-age=300" : "public, max-age=86400",
  });
});
