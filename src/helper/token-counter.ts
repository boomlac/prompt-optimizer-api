import { encoding_for_model } from "tiktoken";

export function countTokens(text: string): number {
  // Use the generic tokenizer (same as GPT‑4o family)
  const encoder = encoding_for_model("gpt-4o");

  const tokens = encoder.encode(text);
  encoder.free();

  return tokens.length;
}
