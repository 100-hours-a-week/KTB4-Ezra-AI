import { apiFetch } from "@/utils/api";
import type { GenerateResponseDto } from "./types";

export function generate(prompt: string) {
  return apiFetch<GenerateResponseDto>("/generate", {
    method: "POST",
    body: { prompt },
  });
}
