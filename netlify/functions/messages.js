const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

exports.handler = async (event) => {
  try {
    // GET: return all messages
    if (event.httpMethod === "GET") {
      const { data, error } = await supabase
        .from("messages")
        .select("id,text,created_at")
        .order("created_at", { ascending: true });

      if (error) throw error;

      return {
        statusCode: 200,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data || []),
      };
    }

    // POST: add a message
    if (event.httpMethod === "POST") {
      const body = JSON.parse(event.body || "{}");
      const text = (body.text || "").trim();

      if (!text) {
        return {
          statusCode: 400,
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ error: "Message text is required" }),
        };
      }

      const { error } = await supabase.from("messages").insert([{ text }]);
      if (error) throw error;

      return {
        statusCode: 200,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: "Message sent!" }),
      };
    }

    return { statusCode: 405, body: "Method Not Allowed" };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ error: String(err.message || err) }),
    };
  }
};
