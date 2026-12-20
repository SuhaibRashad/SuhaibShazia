import { WishTone, WishLanguage, WishLength } from "../types";

export interface GeneratedAudio {
  data: string;
  mimeType: string;
}

const parseApiError = async (response: Response, fallback: string): Promise<string> => {
  try {
    const data = await response.json();
    if (data && typeof data.error === "string" && data.error.trim()) {
      return data.error;
    }
  } catch {
    // Ignore non-JSON error bodies
  }
  return fallback;
};

export const generateWeddingWish = async (
  guestName: string,
  relationship: string,
  tone: WishTone,
  language: WishLanguage = WishLanguage.ENGLISH,
  length: WishLength = WishLength.MEDIUM,
  includedNames: string = "",
  side: string = ""
): Promise<string> => {
  try {
    const response = await fetch("/api/gemini/wish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guestName,
        relationship,
        tone,
        language,
        length,
        includedNames,
        side,
      }),
    });

    if (!response.ok) {
      return await parseApiError(
        response,
        "Sorry, I encountered an error while writing your wish. Please try again."
      );
    }

    const data = await response.json();
    return data?.text?.trim() || "May your life together be full of love and happiness.";
  } catch (error) {
    console.error("Error generating wish:", error);
    return "Sorry, I encountered an error while writing your wish. Please try again.";
  }
};

export const generateWishSuggestions = async (
  guestName: string,
  relationship: string,
  includedNames: string = "",
  side: string = ""
): Promise<string[]> => {
  try {
    const response = await fetch("/api/gemini/suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guestName,
        relationship,
        includedNames,
        side,
      }),
    });

    if (!response.ok) {
      const errorMsg = await parseApiError(response, "Unable to generate suggestions.");
      console.error("Error generating suggestions:", errorMsg);
      return [];
    }

    const data = await response.json();
    return Array.isArray(data?.suggestions) ? data.suggestions : [];
  } catch (error) {
    console.error("Error generating suggestions:", error);
    return [];
  }
};

export const generateWishAudio = async (
  text: string,
  voiceName: string = "Kore"
): Promise<GeneratedAudio | null> => {
  if (!text) return null;

  try {
    const response = await fetch("/api/gemini/audio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voiceName }),
    });

    if (!response.ok) {
      const errorMsg = await parseApiError(response, "Unable to generate audio.");
      console.error("Error generating audio:", errorMsg);
      return null;
    }

    const data = await response.json();
    if (!data?.audioData) {
      return null;
    }
    return {
      data: data.audioData,
      mimeType: data.mimeType || "audio/wav",
    };
  } catch (error) {
    console.error("Error generating audio:", error);
    return null;
  }
};

export const getWeddingBotResponse = async (
  message: string,
  history: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }>
): Promise<string> => {
  try {
    const response = await fetch("/api/gemini/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
    });

    if (!response.ok) {
      return await parseApiError(
        response,
        "I am currently overwhelmed with joy (and traffic). Please try again shortly."
      );
    }

    const data = await response.json();
    return (
      data?.text?.trim() ||
      "I am currently overwhelmed with joy (and traffic). Please try again shortly."
    );
  } catch (error) {
    console.error("Chat error:", error);
    return "I am currently overwhelmed with joy (and traffic). Please try again shortly.";
  }
};