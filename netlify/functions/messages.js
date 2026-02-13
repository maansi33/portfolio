import { getStore } from "@netlify/blobs";

export default async (req) => {
  const url = new URL(req.url);
  const action = url.searchParams.get("action") || "list";
  const store = getStore({ name: "portfolio-messages", consistency: "strong" });

  try {
    if (req.method === "POST" && action === "add") {
      const body = await req.json();
      const message = body.message?.trim();
      if (!message) {
        return new Response(JSON.stringify({ error: "Empty message" }), {
          status: 400,
          headers: { "content-type": "application/json" }
        });
      }

      let messagesRaw = await store.get("messages");
      let messages = messagesRaw ? JSON.parse(messagesRaw) : [];
      messages.push({ text: message, timestamp: new Date().toISOString() });
      await store.set("messages", JSON.stringify(messages));

      return new Response(JSON.stringify({ success: true, messages }), {
        headers: { "content-type": "application/json" }
      });
    }

    if (action === "list") {
      const messagesRaw = await store.get("messages");
      const messages = messagesRaw ? JSON.parse(messagesRaw) : [];
      return new Response(JSON.stringify({ messages }), {
        headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400,
      headers: { "content-type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "content-type": "application/json" }
    });
  }
};