
import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeReport = async (title: string, description: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analise o seguinte relato de ouvidoria interna e forneça um resumo executivo, o nível de urgência (Baixo, Médio, Alto) e uma sugestão inicial de resposta para o administrador.
      Título: ${title}
      Relato: ${description}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Resumo do problema" },
            urgency: { type: Type.STRING, description: "Nível de urgência" },
            suggestedResponse: { type: Type.STRING, description: "Sugestão de resposta para o admin" }
          },
          required: ["summary", "urgency", "suggestedResponse"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Erro ao analisar com Gemini:", error);
    return null;
  }
};

export const suggestPoliteResponse = async (context: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Como um ombudsman profissional, escreva uma resposta empática e formal para o seguinte caso: ${context}`,
    });
    return response.text;
  } catch (error) {
    return "Agradecemos o seu contato. Estamos analisando sua solicitação.";
  }
};
