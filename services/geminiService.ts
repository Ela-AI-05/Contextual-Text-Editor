import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const explainTextPrompt = (documentText: string, selectedText: string) => `
You are an intelligent assistant integrated into a text editor.
The user has selected a piece of text and wants an explanation.
The full document content is provided for context.

DOCUMENT CONTEXT:
---
${documentText}
---

SELECTED TEXT TO EXPLAIN:
"${selectedText}"

Your task is to:
1. First, try to explain the meaning of the "SELECTED TEXT" based on its usage and role within the "DOCUMENT CONTEXT".
2. If the text cannot be explained from the document's context, or if the context is insufficient, then provide a general explanation of the text based on your broad knowledge.
3. Your response MUST begin with one of the following two phrases, followed by your explanation:
   - "Based on the document context:"
   - "Based on general knowledge:"

Provide a clear and concise explanation.
`;

const chatPrompt = (documentText: string, question: string) => `
You are a helpful assistant inside a text editor. The user is asking a question, possibly related to the document they are writing.
Use the document context to inform your answer if relevant.

DOCUMENT CONTEXT:
---
${documentText}
---

USER'S QUESTION:
"${question}"
`;

const formatTextPrompt = (textToFormat: string) => `
You are an AI text formatting assistant. A user has provided a piece of text and wants it to be improved.
Your task is to reformat the following text for clarity, fixing grammar, spelling, and improving sentence structure.
Do not add any new information or change the core meaning.
Do not add any preamble or explanation like "Here is the formatted text:".
Return ONLY the formatted text, preserving the original formatting (like markdown for lists or bolding) if present.

TEXT TO FORMAT:
---
${textToFormat}
---
`;


export const explainText = async (documentText: string, selectedText: string, model: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: explainTextPrompt(documentText, selectedText),
        });
        return response.text;
    } catch (error) {
        console.error("Error explaining text:", error);
        return "Sorry, I encountered an error while trying to explain the text.";
    }
};

export const sendChatMessage = async (documentText: string, message: string, model: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: chatPrompt(documentText, message),
        });
        return response.text;
    } catch (error) {
        console.error("Error sending chat message:", error);
        return "Sorry, I encountered an error while processing your message.";
    }
};

export const formatText = async (textToFormat: string, model: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: formatTextPrompt(textToFormat),
        });
        return response.text;
    } catch (error) {
        console.error("Error formatting text:", error);
        return "Sorry, I encountered an error while trying to format the text.";
    }
};
