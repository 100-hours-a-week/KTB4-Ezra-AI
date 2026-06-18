/** Request/response shapes for the generation endpoint of ../api. */

export type GenerateResponseDto = {
  answer: string;
  model: string;
};

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  /** Model name reported by the backend, present on assistant messages. */
  model?: string;
};

/** Mirrors the backend `prompt` constraint (1–2000 chars after trimming). */
export const PROMPT_MAX_LENGTH = 2000;
