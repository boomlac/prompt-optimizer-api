import { HttpError } from "../lib/httpError";
import type { IPromptAnalysisInput, IPromptInput } from "../models/ai.types";

const blockedTerms = ["malware", "credit card number", "social security number"];

function getPromptText(input: IPromptInput | IPromptAnalysisInput): string {
  if ("prompt" in input) {
    return input.prompt;
  }

  return input.promptText;
}

export function enforcePromptGuardrails(input: IPromptInput | IPromptAnalysisInput): void {
  const promptText = getPromptText(input);

  if (promptText.length > 4000) {
    throw new HttpError(413, "PROMPT_TOO_LARGE", "Prompt exceeds maximum length");
  }

  const lower = promptText.toLowerCase();
  const blocked = blockedTerms.find((term) => lower.includes(term));
  if (blocked) {
    throw new HttpError(400, "PROMPT_POLICY_BLOCKED", "Prompt contains disallowed content", {
      blockedTerm: blocked
    });
  }
}
