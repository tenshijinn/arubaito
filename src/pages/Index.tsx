import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useBlockClock } from "@/hooks/useBlockClock";

const tabs = new Set(["jobs", "about", "features", "members", "ikigai", "events"]);
const inputFields = ["name", "whatYouLove", "whatWorldNeeds", "whatPaidFor", "whatGoodAt"];

// The supplied document is intentionally isolated from the site's global CSS.
const Index = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const frame = useRef<HTMLIFrameElement>(null);
  const initialSrc = useRef(`/homepage/index.html${location.search}${location.hash}`);
  const [ready, setReady] = useState(false);
  const clock = useBlockClock();
  const { mutateAsync: generate } = useMutation({
    mutationFn: async (body: Record<string, string>) => {
      const { data, error } = await supabase.functions.invoke("generate-ikigai", { body });
      if (error || !data?.statement) throw new Error("Unable to generate Ikigai");
      return data;
    },
  });

  useEffect(() => {
    const receive = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const message = event.data;
      if (!message || typeof message !== "object") return;
      if (message.type === "arubaito:ready") setReady(true);
      if (message.type === "arubaito:navigate" && message.path === "/arubaito") navigate("/arubaito");
      if (message.type === "arubaito:tab" && tabs.has(message.tab)) {
        const hash = message.tab === "jobs" ? "" : `#${message.tab}`;
        if (hash !== location.hash) navigate(`${location.pathname}${location.search}${hash}`, { replace: true });
      }
      if (message.type === "arubaito:ikigai" && typeof message.id === "string") {
        const target = frame.current?.contentWindow;
        const body = message.body;
        if (!body || inputFields.some(key => typeof body[key] !== "string" || !body[key].trim() || body[key].length > 25)) {
          target?.postMessage({ type: "arubaito:ikigai-result", id: message.id, error: "Invalid input" }, window.location.origin);
          return;
        }
        try {
          const result = await generate(Object.fromEntries(inputFields.map(key => [key, body[key]])));
          target?.postMessage({ type: "arubaito:ikigai-result", id: message.id, result }, window.location.origin);
        } catch {
          target?.postMessage({ type: "arubaito:ikigai-result", id: message.id, error: "Please try again" }, window.location.origin);
        }
      }
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [generate, location.hash, location.pathname, location.search, navigate]);

  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: "arubaito:clock", clock }, window.location.origin);
  }, [clock, ready]);

  useEffect(() => {
    if (!ready) return;
    const tab = location.hash.slice(1) || "jobs";
    if (tabs.has(tab)) frame.current?.contentWindow?.postMessage({ type: "arubaito:select-tab", tab }, window.location.origin);
  }, [location.hash, ready]);

  return (
    <iframe
      ref={frame}
      src={initialSrc.current}
      title="Arubaito — Jobs, Club and Ikigai"
      style={{ display: "block", width: "100%", height: "100dvh", border: 0, background: "#f3ead9" }}
    />
  );
};

export default Index;
