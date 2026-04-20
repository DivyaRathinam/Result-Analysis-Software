// import express from "express";
// import axios from "axios";

// const router = express.Router();

// /**
//  * POST /api/chat
//  * Body: { documentText?: string, messages: [{role, content}] }
//  * Sends document text + chat history to an OpenAI-compatible AI provider.
//  *
//  * Provider config (env):
//  *   AI_API_KEY      - required (OpenAI key, OpenRouter key, etc.)
//  *   AI_API_URL      - optional, defaults to OpenAI
//  *   AI_MODEL        - optional, defaults to gpt-4o-mini
//  */
// router.post("/", async (req, res) => {
//   try {
//     const { documentText = "", messages = [] } = req.body || {};

//     if (!Array.isArray(messages) || messages.length === 0) {
//       return res.status(400).json({ error: "messages array is required" });
//     }
//     if (typeof documentText !== "string" || documentText.length > 500000) {
//       return res.status(400).json({ error: "documentText invalid or too large (max 500k chars)" });
//     }

//     const apiKey = process.env.AI_API_KEY;
//     if (!apiKey) {
//       return res.status(500).json({ error: "AI_API_KEY is not configured on the server" });
//     }

//     const apiUrl = process.env.AI_API_URL || "https://api.openai.com/v1/chat/completions";
//     const model = process.env.AI_MODEL || "gpt-4o-mini";

//     const systemPrompt = `You are an assistant helping the user analyze and understand their data/results. ${
//       documentText
//         ? `Use the document/data below as your primary source. If the answer isn't there, say so honestly.\n\n--- DOCUMENT START ---\n${documentText}\n--- DOCUMENT END ---`
//         : "No document is currently loaded; answer general questions about the platform helpfully."
//     }`;

//     const { data } = await axios.post(
//       apiUrl,
//       {
//         model,
//         messages: [{ role: "system", content: systemPrompt }, ...messages],
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${apiKey}`,
//           "Content-Type": "application/json",
//         },
//         timeout: 60000,
//       }
//     );

//     const content = data?.choices?.[0]?.message?.content ?? "";
//     res.json({ content });
//   } catch (err) {
//     const status = err.response?.status || 500;
//     const detail = err.response?.data || err.message;
//     console.error("Chat error:", status, detail);
//     if (status === 429) return res.status(429).json({ error: "Rate limit exceeded. Try again shortly." });
//     if (status === 402) return res.status(402).json({ error: "AI credits exhausted." });
//     res.status(500).json({ error: "Chat request failed" });
//   }
// });

// export default router;


import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post("/", async (req, res) => {
  try {
    const { documentText = "", messages = [] } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages array is required" });
    }

    const lastMessage = messages[messages.length - 1]?.content || "";

    const prompt = `
You are an assistant helping analyze data.

${documentText ? `DATA:\n${documentText}` : ""}

User question:
${lastMessage}
`;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const result = await model.generateContent(prompt);
    const response = await result.response;

    res.json({
      content: response.text(),
    });

  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "Chat failed" });
  }
});

export default router;