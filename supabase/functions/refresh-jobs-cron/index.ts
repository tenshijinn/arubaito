// refresh-jobs-cron: scheduled entry point for refresh-jobs.
// The managed scheduler calls this with { part }. It verifies the scheduler, then
// calls refresh-jobs?part=<part> with the x-cron-secret header that function expects.
// refresh-jobs itself is left exactly as supplied.
import { z } from "npm:zod@3";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";

const Body = z.object({
  part: z.enum(["boards-0", "boards-1", "boards-2", "boards-3", "feeds", "merge"]),
});

Deno.serve(async (req) => {
  const denied = authenticateCronRequest(req);
  if (denied) return denied;

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const { part } = parsed.data;
  const secret = Deno.env.get("CRON_SECRET");
  if (!secret) return new Response("Server configuration error", { status: 500 });

  const run = fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/refresh-jobs?part=${part}`, {
    method: "POST",
    headers: { "x-cron-secret": secret },
  })
    .then(async (r) => console.log("refresh-jobs", part, r.status, (await r.text()).slice(0, 500)))
    .catch((e) => console.error("refresh-jobs", part, String(e)));

  // Each part can take a couple of minutes; keep working after answering the scheduler.
  // deno-lint-ignore no-explicit-any
  (globalThis as any).EdgeRuntime?.waitUntil(run);
  return Response.json({ ok: true, part, started: true }, { status: 202 });
});
