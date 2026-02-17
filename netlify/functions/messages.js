import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

export async function handler(event) {
  if (event.httpMethod === "GET") {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: true });

    return {
      statusCode: 200,
      body: JSON.stringify(data || [])
    };
  }

  if (event.httpMethod === "POST") {
    const body = JSON.parse(event.body);

    await supabase.from("messages").insert([
      { text: body.text }
    ]);

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true })
    };
  }

  return { statusCode: 405 };
}
