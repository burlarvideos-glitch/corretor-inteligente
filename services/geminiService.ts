import { GoogleGenAI } from "@google/genai";

export async function fixTextWithAI(text: string, apiKey: string): Promise<string> {
  if (!apiKey) {
    throw new Error("A chave de API do Google AI Studio é necessária.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = 'gemini-2.5-flash';
  const prompt = `Corrija o seguinte texto, adicionando pontuação adequada, corrigindo erros gramaticais e ortográficos, e organizando-o em parágrafos lógicos quando fizer sentido. Retorne APENAS o texto corrigido, sem adicionar nenhuma introdução, explicação, título ou formatação extra como markdown.

Texto Original:
---
${text}
---

Texto Corrigido:`;

  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini API call failed:", error);
    throw new Error("Falha ao obter uma resposta do modelo de IA. Verifique sua chave de API e tente novamente.");
  }
}

export async function prepareTextForNarration(text: string, apiKey: string): Promise<string> {
  if (!apiKey) {
    throw new Error("A chave de API do Google AI Studio é necessária.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = 'gemini-2.5-flash';
  const prompt = `Reestruture o texto a seguir para uma narração em voz alta. Sua tarefa é apenas adicionar pontuação (vírgulas, pontos finais) e quebras de parágrafo para criar pausas naturais e um ritmo de fala agradável.
  
REGRAS IMPORTANTES:
1. NÃO adicione, remova ou altere NENHUMA palavra do texto original. O conteúdo deve permanecer 100% idêntico.
2. O objetivo é apenas formatar para leitura, não resumir ou reescrever as ideias.
3. Retorne APENAS o texto formatado, sem introduções, títulos ou explicações.

Texto Original:
---
${text}
---

Texto Formatado para Narração:`;

  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini API call for narration failed:", error);
    throw new Error("Falha ao preparar o texto para narração. Verifique sua chave de API e tente novamente.");
  }
}
