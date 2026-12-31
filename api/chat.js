export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "EcoAI AI is not configured yet. Add OPENAI_API_KEY in the Vercel project environment variables." });
  }

  const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";
  const language = typeof req.body?.language === "string" ? req.body.language.slice(0, 20) : "en-IN";

  if (!question) return res.status(400).json({ error: "Please enter a question." });
  if (question.length > 2000) return res.status(413).json({ error: "Please keep your question under 2,000 characters." });

  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
        instructions: "You are EcoAI, a friendly educational sustainability assistant for a school project. Give accurate, practical, age-appropriate guidance about waste sorting, recycling, reuse, conservation, biodiversity, climate literacy and sustainable development. Avoid unsupported claims; when local rules differ, tell the user to follow their municipality's guidance. Do not present yourself as a certified environmental professional. Reply in the language requested by the user. Be concise and clear.",
        input: `Reply in language/locale ${language}. User question: ${question}`,
        max_output_tokens: 500,
        store: false
      })
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("OpenAI API request failed:", upstream.status, data?.error?.code || "unknown_error");
      return res.status(502).json({ error: "The AI service could not answer right now. Check the model access and API account settings, then try again." });
    }

    const answer = (data.output || [])
      .filter(item => item.type === "message")
      .flatMap(item => item.content || [])
      .filter(part => part.type === "output_text")
      .map(part => part.text)
      .join("\n")
      .trim();

    if (!answer) return res.status(502).json({ error: "The AI service returned an empty answer. Please try again." });
    return res.status(200).json({ answer });
  } catch (error) {
    console.error("EcoAI chat error:", error?.message || "unknown error");
    return res.status(500).json({ error: "EcoAI could not connect to the AI service. Please try again later." });
  }
}
