export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "No messages provided." });
    }

    // Keep the most recent 12 messages so long chats stay fast
    const recentMessages = messages.slice(-12);

    const response = await fetch("https://api.mixroute.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.MIXROUTE_API_KEY}`
      },
      body: JSON.stringify({
        model: "gemini-3.5-flash-lite",
        messages: recentMessages
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "MixRoute error"
      });
    }

    const reply = data.choices?.[0]?.message?.content;
    if (!reply) {
      return res.status(500).json({ error: "Empty response from MixRoute." });
    }

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: "Something went wrong talking to MixRoute." });
  }
}
