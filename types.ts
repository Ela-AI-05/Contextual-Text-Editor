
export enum MessageAuthor {
  USER = 'user',
  MODEL = 'model',
}

export interface ChatMessage {
  author: MessageAuthor;
  text: string;
}

export enum ModelId {
    FLASH = 'gemini-2.5-flash',
    PRO = 'gemini-2.5-pro',
}

export const ModelDisplayNames: Record<ModelId, string> = {
    [ModelId.FLASH]: 'Gemini 2.5 Flash',
    [ModelId.PRO]: 'Gemini 2.5 Pro',
};
