import { getStore } from "@netlify/blobs";

export default async (req) => {
  const url = new URL(req.url);
  const mode = url.searchParams.get("mode") || "get"; // get | inc

  const store = getStore({ name: "site-metrics", consistency: "strong" });
  const key = "doorbellCount";

  // Read current
  const currentRaw = await store.get(key);
  let count = Number(currentRaw || 0);

  if (mode === "inc") {
    // Simple increment (good for portfolio traffic)
    count = count + 1;
    await store.set(key, String(count));
  }

  return new Response(JSON.stringify({ count }), {
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store"
    }
  });
};
