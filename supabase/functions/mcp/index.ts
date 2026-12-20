// Arubaito MCP: https://<project>.supabase.co/functions/v1/mcp
import { handle } from "./mcp.js";
Deno.serve(handle);
