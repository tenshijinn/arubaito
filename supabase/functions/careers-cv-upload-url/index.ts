import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

// Issues a one-time upload link for a careers CV, so visitors never need
// direct write access to the private bucket.
const Body = z.object({
  job_id: z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/),
  filename: z.string().min(1).max(200),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);

    const safe = parsed.data.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${parsed.data.job_id}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safe}`;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data, error } = await supabase.storage
      .from("rei-contributor-files")
      .createSignedUploadUrl(path);
    if (error || !data) {
      console.error("createSignedUploadUrl failed:", error);
      return json({ error: "Could not prepare upload" }, 500);
    }
    return json({ path: data.path, token: data.token });
  } catch (err) {
    console.error("careers-cv-upload-url error:", err);
    return json({ error: "Could not prepare upload" }, 500);
  }
});
