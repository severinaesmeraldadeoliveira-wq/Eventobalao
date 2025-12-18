
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function enhanceEventDescription(title: string, address: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Melhore a descrição de um evento de balonismo chamado "${title}" que acontecerá em "${address}". 
      Crie um texto curto e cativante em português, destacando a beleza do voo e a segurança do evento.`,
    });
    return response.text || "Descrição automática não disponível.";
  } catch (error) {
    console.error("Error enhancing description:", error);
    return "Erro ao gerar descrição personalizada.";
  }
}

export async function suggestSafetyPlan(eventName: string): Promise<string[]> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Liste 5 itens essenciais de segurança para o evento de balonismo "${eventName}".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Error suggesting safety plan:", error);
    return ["Verificação meteorológica", "Checagem de combustível", "Equipamento de rádio", "Briefing de passageiros", "Equipe de solo"];
  }
}
