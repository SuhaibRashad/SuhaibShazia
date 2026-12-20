import { GoogleGenAI, Modality, Type } from "@google/genai";
import { WishTone, WishLanguage, WishLength } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateWeddingWish = async (
  guestName: string,
  relationship: string,
  tone: WishTone,
  language: WishLanguage = WishLanguage.ENGLISH,
  length: WishLength = WishLength.MEDIUM,
  includedNames: string = '',
  side: string = ''
): Promise<string> => {
  if (!apiKey) {
    return "Please configure the API_KEY to use the AI assistant.";
  }

  try {
    const prompt = `
      Write a wedding wish for a couple named Mohamed Suhaib (Groom) and Shazia (Bride).
      Guest Details:
      - Name: "${guestName}"
      - Relationship: "${relationship}"
      - Side: ${side ? `This guest is from the ${side}'s side.` : 'Not specified.'}

      Preferences:
      - Tone: "${tone}"
      - Language: "${language}" (If Tamil/Hindi/Urdu, provide native script AND English transliteration).
      - Length: "${length}"
      ${includedNames ? `- Include mentions of: "${includedNames}".` : ''}
      
      Instructions:
      - Make it personal based on the relationship and side.
      - If from Groom's side, welcome the Bride. If from Bride's side, welcome the Groom (or appropriate cultural context).
      - Do not include "Subject:" or "Dear...", just the message body.
      - Return ONLY the wish text, nothing else.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text;
    // Trim to remove leading newlines which cause UI alignment issues
    return text?.trim() || "May your life together be full of love and happiness.";
  } catch (error) {
    console.error("Error generating wish:", error);
    return "Sorry, I encountered an error while writing your wish. Please try again.";
  }
};

export const generateWishSuggestions = async (
  guestName: string,
  relationship: string,
  includedNames: string = '',
  side: string = ''
): Promise<string[]> => {
  if (!apiKey) return [];

  try {
    const prompt = `
      You are a wedding wish assistant for Mohamed Suhaib (Groom) and Shazia (Bride).
      Guest: "${guestName}" (${relationship}).
      Side: ${side ? `${side}'s side` : 'Unspecified'}.
      ${includedNames ? `Include mentions of: ${includedNames}` : ''}

      Generate 3 distinct wedding wishes in English:
      1. Short & Sweet (Casual/Cheerful)
      2. Heartfelt & Emotional (Medium length)
      3. Formal & Blessings (Medium/Long, Religious/Formal)

      Return strictly a JSON array of strings.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    try {
        const json = JSON.parse(text);
        if (Array.isArray(json)) return json;
    } catch (e) {
        // Fallback parsing if markdown code blocks exist
        const match = text.match(/\[.*\]/s);
        if (match) {
            try { return JSON.parse(match[0]); } catch(e){}
        }
    }
    return [];

  } catch (error) {
    console.error("Error generating suggestions:", error);
    return [];
  }
};

export const generateWishAudio = async (text: string, voiceName: string = 'Kore'): Promise<string | null> => {
  if (!apiKey || !text) return null;

  try {
    // Correct model name and structure for TTS as per coding guidelines
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-preview-tts', 
        contents: {
            parts: [{ text: text }]
        },
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName }
                }
            }
        }
    });
    
    // Check for inline data in the response
    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!audioData) {
        console.warn("No audio data returned from Gemini API");
        return null;
    }
    return audioData;

  } catch (error) {
      console.error("Error generating audio:", error);
      return null;
  }
};

export const getWeddingBotResponse = async (message: string, history: any[]): Promise<string> => {
  if (!apiKey) return "I'm having trouble connecting right now. Please check API key configuration.";

  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      history: history,
      config: {
        systemInstruction: `You are a helpful and warm wedding assistant for Mohamed Suhaib & Shazia's wedding.
        Key Details:
        - Groom: Mohamed Suhaib
        - Bride: Shazia
        - Nikah & Wedding Dinner: Friday, Dec 25, 2026 @ Hajee Sir Ismail Sait Masjid (4:45 PM Nikah) & CMA Mahal Banquet Hall (7:00 PM Dinner), Mosque Rd, Fraser Town, Bengaluru
        - Valima Reception: Sunday, Dec 27, 2026 @ Jawhar Elite AR Tower, Vepery High Rd, Periamet, Park Town, Chennai (12:30 PM Onwards)
        
        Tone: Polite, cheerful, and informative.
        If asked about transport/directions, provide clear details.
        If asked about things not related to the wedding, politely steer back to the celebration.
        Keep answers concise (under 3 sentences) unless asked for details.`,
      }
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Chat error:", error);
    return "I am currently overwhelmed with joy (and traffic). Please try again shortly.";
  }
};