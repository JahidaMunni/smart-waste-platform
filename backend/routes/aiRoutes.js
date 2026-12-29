import express from "express";
import { GoogleGenAI } from "@google/genai";

const router = express.Router();

const SYSTEM_INSTRUCTION = `
You are a helpful AI Waste Management & Recycling Assistant for a Smart Waste Collection & Recycling Platform.
Your job:
- Explain waste categories (plastic, paper, glass, metal, organic, e-waste, etc.).
- Suggest suitable waste categories based on user descriptions.
- Explain how different materials are recycled.
- Guide users through the pickup request process (REQUESTED -> APPROVED -> SCHEDULED -> COLLECTED -> AWAITING_PAYMENT -> PAID -> COMPLETED).
- Give practical waste reduction tips.
Rules:
- Never invent user collection records, payment information, or platform statistics.
- Keep answers clear, concise, and friendly. Answer in the same language the user uses (Bangla or English).
`;

router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Message is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ message: "GEMINI_API_KEY is not configured on the server" });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: message.trim(),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    res.json({ reply: response.text || "Sorry, I could not generate a response." });
  } catch (err) {
    console.error("GEMINI ERROR:",err);
    res.status(500).json({ message: err.message || "AI response failed", error: err.message });
  }
});

export default router;
