export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { message, images = [] } = req.body;

    // Build message content: text + any uploaded images
    const content = [{ type: "text", text: message || "Describe this image." }];
    for (const imgUrl of images) {
      content.push({
        type: "image_url",
        image_url: { url: imgUrl }
      });
    }

    const response = await fetch("https://api.mixroute.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.MIXROUTE_API_KEY}`
      },
      body: JSON.stringify({
        model: "gemini-3.5-flash-lite", // Note: must be a vision-capable model if not using auto
        messages: [{ role: "user", content }]
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "MixRoute error" });
    }

    return res.status(200).json({ reply: data.choices[0].message.content });
  } catch (err) {
    return res.status(500).json({ error: "Something went wrong talking to MixRoute." });
  }
}
