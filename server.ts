import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const MODEL_TEXT = "gemini-helium";
const MODEL_TTS = "gemini-3.8-flash-lite-tts";

const apiKey = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// TTS requires v1beta (SDK 3.0+ defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: apiKey || "",
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const WEDDING_ASSISTANT_INSTRUCTION = `You are a helpful and warm wedding assistant for Mohamed Suhaib & Shazia Sulthana's wedding.

ONLY use the exact verified details below. NEVER invent or guess dates, times, venues, family names, dress codes, parking details, or specific bus numbers that are not listed here. If asked for live transit routes or details not listed below, share the exact venue address and Google Maps link and politely advise checking Google Maps for live directions.

COUPLE:
- Groom: Mohamed Suhaib
- Bride: Shazia Sulthana

EVENT 1 — NIKAH & WEDDING DINNER (BENGALURU):
- Date: Friday, December 25, 2026
- Time: 4:45 PM Onwards
- Venues: Hajee Sir Ismail Sait Masjid & CMA Mahal Banquet Hall (opposite the Masjid), Mosque Rd, Fraser Town, Bengaluru
- Itinerary:
  - 04:45 PM: Nikah Ceremony (Ijab & Qubool) at Hajee Sir Ismail Sait Masjid, Fraser Town, Bengaluru
  - 05:30 PM: Khutbah & Dua (Blessings and prayers for the newlyweds)
  - 07:00 PM: Wedding Dinner at CMA Mahal Banquet Hall (opp. Masjid), Fraser Town, Bengaluru
- Google Maps: https://www.google.com/maps/search/?api=1&query=Hajee+Sir+Ismail+Sait+Masjid+Mosque+Rd+Fraser+Town+Bengaluru

EVENT 2 — VALIMA RECEPTION (CHENNAI):
- Date: Sunday, December 27, 2026
- Time: 12:30 PM Onwards
- Venue: Jawhar Elite AR Tower, Vepery High Rd, Periamet, Park Town, Chennai
- Itinerary:
  - 12:30 PM: Valima Reception & Lunch at Jawhar Elite AR Tower, Periamet, Chennai
  - 01:00 PM: Couple Entry (Grand entrance of Mohamed Suhaib & Shazia Sulthana)
  - 01:30 PM: Meet & Greet & Feast (Greeting the couple on stage & Valima lunch)
- Google Maps: https://www.google.com/maps/search/?api=1&query=Jawhar+Elite+AR+Tower+Vepery+High+Rd+Periamet+Chennai

GROOM'S FAMILY (Mohamed Suhaib):
- Parents: Mr. Azeezur Rashad (Late) & Mrs. Shabnam Banu (Late)
- Paternal Grandparents: Janab Abdul Shukoor (Late) & Mrs. Khairunnisa (Late)
- Maternal Grandparents: Janab Mohamed Ghouse (Late) & Mrs. Zeharabee (Late)
- Brothers: Qubaib R (married to Anjummunissa; daughter: baby girl Ayzal) & Imran Md R

BRIDE'S FAMILY (Shazia Sulthana):
- Parents: Mr. Abdullah & Mrs. Siddiqa
- Paternal Grandparents: Janab Niyamathullah S.M & Mrs. Rehana Fathima (Late)
- Maternal Grandparents: Janab Syed Ibrahim & Mrs. Haja Begum
- Sisters: Najeeba & Bareera

Tone: Polite, cheerful, and accurate.
Formatting: Use plain text, bullet points (•), **bold** labels, and raw URLs directly (do NOT use markdown headings like ###, horizontal rules like ---, or markdown links like [text](url)).
If asked about things not related to the wedding, politely steer back to the celebration.
Keep answers concise unless the guest asks for the full schedule, family details, or directions.`;

const ALLOWED_VOICES = new Set(["Puck", "Charon", "Kore", "Fenrir", "Zephyr"]);

function getErrorDetails(error: unknown): { status: number; message: string } {
  const err = error as { status?: number; message?: string };
  const rawStatus = typeof err?.status === "number" ? err.status : 500;
  const status = rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
  const message =
    err?.message || "An unexpected error occurred while contacting Gemini.";
  return { status, message };
}

function ensureApiKey(res: express.Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({
      error:
        "Gemini API key is not configured. Please check the Settings > Secrets panel.",
    });
    return false;
  }
  return true;
}

const app = express();
app.use(express.json({ limit: "1mb" }));

app.post("/api/gemini/wish", async (req, res) => {
  if (!ensureApiKey(res)) return;

  try {
    const {
      guestName = "",
      relationship = "",
      tone = "Heartfelt",
      language = "English",
      length = "Medium",
      includedNames = "",
      side = "",
    } = req.body ?? {};

    const prompt = `
Write a wedding wish for a couple named Mohamed Suhaib (Groom) and Shazia Sulthana (Bride).
Guest Details:
- Name: "${String(guestName).slice(0, 120)}"
- Relationship: "${String(relationship).slice(0, 120)}"
- Side: ${side ? `This guest is from the ${String(side).slice(0, 40)}'s side.` : "Not specified."}

Preferences:
- Tone: "${String(tone).slice(0, 60)}"
- Language: "${String(language).slice(0, 60)}" (If Tamil/Hindi/Urdu, provide native script AND English transliteration).
- Length: "${String(length).slice(0, 40)}"
${includedNames ? `- Include mentions of: "${String(includedNames).slice(0, 200)}".` : ""}

Instructions:
- Make it personal based on the relationship and side.
- If from Groom's side, welcome the Bride. If from Bride's side, welcome the Groom (or appropriate cultural context).
- Do not include "Subject:" or "Dear...", just the message body.
- Return ONLY the wish text, nothing else.
`.trim();

    const interaction = await ai.interactions.create({
      model: MODEL_TEXT,
      input: prompt,
      store: false,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: "No wish text was returned." });
      return;
    }

    res.json({ text });
  } catch (error) {
    console.error("Error generating wish:", error);
    const { status, message } = getErrorDetails(error);
    res.status(status).json({ error: message });
  }
});

app.post("/api/gemini/suggestions", async (req, res) => {
  if (!ensureApiKey(res)) return;

  try {
    const {
      guestName = "",
      relationship = "",
      includedNames = "",
      side = "",
    } = req.body ?? {};

    const prompt = `
You are a wedding wish assistant for Mohamed Suhaib (Groom) and Shazia Sulthana (Bride).
Guest: "${String(guestName).slice(0, 120)}" (${String(relationship).slice(0, 120)}).
Side: ${side ? `${String(side).slice(0, 40)}'s side` : "Unspecified"}.
${includedNames ? `Include mentions of: ${String(includedNames).slice(0, 200)}` : ""}

Generate 3 distinct wedding wishes in English:
1. Short & Sweet (Casual/Cheerful)
2. Heartfelt & Emotional (Medium length)
3. Formal & Blessings (Medium/Long, Religious/Formal)

Return strictly a JSON array of strings.
`.trim();

    const interaction = await ai.interactions.create({
      model: MODEL_TEXT,
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "array",
          items: { type: "string" },
        },
      },
    });

    const text = interaction.output_text?.trim() || "[]";
    let suggestions: string[] = [];
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        suggestions = parsed.filter((item): item is string => typeof item === "string");
      }
    } catch {
      const match = text.match(/\[[\s\S]*\]/);
      if (match) {
        const parsed = JSON.parse(match[0]);
        if (Array.isArray(parsed)) {
          suggestions = parsed.filter((item): item is string => typeof item === "string");
        }
      }
    }

    res.json({ suggestions });
  } catch (error) {
    console.error("Error generating suggestions:", error);
    const { status, message } = getErrorDetails(error);
    res.status(status).json({ error: message });
  }
});

app.post("/api/gemini/audio", async (req, res) => {
  if (!ensureApiKey(res)) return;

  try {
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    const requestedVoice =
      typeof req.body?.voiceName === "string" ? req.body.voiceName : "Kore";
    const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : "Kore";

    if (!text) {
      res.status(400).json({ error: "Text is required to generate audio." });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: MODEL_TTS,
      input: [
        {
          type: "text",
          text: text.slice(0, 2000),
          annotations: [
            {
              type: "speech_metadata",
              style: "Warm, heartfelt wedding guest reading a blessing",
            },
          ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: [
          {
            language: "en-US",
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: "No audio data was returned." });
      return;
    }

    res.json({
      audioData: audio.data,
      mimeType: audio.mime_type || "audio/wav",
    });
  } catch (error) {
    console.error("Error generating audio:", error);
    const { status, message } = getErrorDetails(error);
    res.status(status).json({ error: message });
  }
});

app.post("/api/gemini/chat", async (req, res) => {
  if (!ensureApiKey(res)) return;

  try {
    const message =
      typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!message) {
      res.status(400).json({ error: "Message is required." });
      return;
    }

    const transcriptLines: string[] = [];
    for (const entry of history.slice(-16)) {
      const role = entry?.role === "user" ? "Guest" : "Assistant";
      const text = Array.isArray(entry?.parts)
        ? entry.parts
            .map((p: { text?: unknown }) =>
              typeof p?.text === "string" ? p.text : ""
            )
            .join(" ")
            .trim()
        : "";
      if (text) {
        transcriptLines.push(`${role}: ${text.slice(0, 1000)}`);
      }
    }

    const input =
      transcriptLines.length > 0
        ? `Conversation history:\n${transcriptLines.join("\n")}\n\nGuest: ${message.slice(0, 1000)}`
        : message.slice(0, 1000);

    const interaction = await ai.interactions.create({
      model: MODEL_TEXT,
      input,
      system_instruction: WEDDING_ASSISTANT_INSTRUCTION,
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: "No response text was returned." });
      return;
    }

    res.json({ text: reply });
  } catch (error) {
    console.error("Chat error:", error);
    const { status, message } = getErrorDetails(error);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
