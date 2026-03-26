export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { question, system } = req.body;
  if (!question) return res.status(400).json({ error: "Missing question" });

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",   // free tier, fast & capable
        max_tokens: 1000,
        temperature: 0.2,
        messages: [
          { role: "system", content: system },
          { role: "user",   content: question },
        ],
      }),
    });

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || "";
    res.status(200).json({ raw });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}