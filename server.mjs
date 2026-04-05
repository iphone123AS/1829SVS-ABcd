import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const client = new OpenAI({
  apiKey: process.env.ZAI_API_KEY,
  baseURL: "https://open.bigmodel.cn/api/paas/v4/"
});

function buildMessages(text, mode) {
  const cleaned = text.trim();

  let style = "";

  if (mode === "viral") {
    style = "Make the hook extremely attention-grabbing and viral.";
  } else if (mode === "story") {
    style = "Make it emotional and storytelling-driven.";
  } else {
    style = "Make it clear and informative.";
  }

  return [
    {
      role: "system",
      content: `
You are an expert short-form video script writer.

Rules:
- Output language MUST match input language
- Use this exact structure:

HOOK:
SETUP:
SCRIPT:
ENDING CTA:

- Keep under 200 words
- Natural for TikTok / Shorts
- Do NOT mention AI
`
    },
    {
      role: "user",
      content: `
${style}

Turn this into a high-performing short video script:

${cleaned}
`
    }
  ];
}

app.get("/health", (req, res) => {
  res.json({ ok: true, message: "Server is running." });
});

app.post("/generate", async (req, res) => {
  try {
    const { text, mode } = req.body;

    if (!text || text.length < 10) {
      return res.json({ ok: false, error: "Text too short." });
    }

    if (text.length > 3000) {
      return res.json({ ok: false, error: "Text too long (max 3000 chars)." });
    }

    const completion = await client.chat.completions.create({
      model: "glm-5",
      messages: buildMessages(text, mode),
      temperature: 0.85
    });

    const result =
      completion?.choices?.[0]?.message?.content || "No output";

    res.json({ ok: true, result });
  } catch (err) {
    console.error(err);
    res.json({ ok: false, error: "Server error." });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});