import { GoogleGenerativeAI } from "@google/generative-ai"; // Correct class import

// Initialize Gemini API Client with the correct class name
const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export const runAITriage = async (complaint: string, assetContext: any) => {
  try {
    // Standard Free Model for fast performance[cite: 1]
    const model = ai.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }, // Forces structured output[cite: 1]
    });

    const prompt = `
      You are an expert maintenance triage assistant for the platform MaintainIQ[cite: 1].
      Analyze this natural-language user complaint: "${complaint}"
      
      Context of the Asset:
      ${JSON.stringify(assetContext)}

      Generate a structured breakdown exactly fitting this JSON schema:
      {
        "title": "A short, professional summary title of the issue",
        "suggestedCategory": "Single category name (e.g., Electrical, Plumbing, HVAC, IT Hardware)",
        "priority": "Low, Medium, High, or Critical based on safety and operational impact",
        "possibleCauses": ["Array of 2-3 potential technical causes"],
        "initialChecks": ["Array of 2-3 safe initial diagnostic tasks the user can perform"]
      }

      Strict Quality & Safety Rule: Do not suggest any dangerous electrical, high-voltage, mechanical, fire, or chemical troubleshooting steps. Always recommend calling a qualified technician for high-risk hazards[cite: 1].
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    return JSON.parse(responseText);
  } catch (error) {
    console.error("AI Triage Error:", error);
    // Fallback object to handle AI timeout or errors gracefully[cite: 1]
    return {
      title: "Issue Reported",
      suggestedCategory: "General Maintenance",
      priority: "Medium",
      possibleCauses: ["Unable to analyze causes via AI"],
      initialChecks: ["Please wait for a technician to inspect the asset visually"]
    };
  }
};