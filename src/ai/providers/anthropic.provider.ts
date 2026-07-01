// src/providers/anthropic.provider.ts
import Anthropic from "@anthropic-ai/sdk";
import { AIProvider, PromptAnalysisRequest } from "../../models/ai.types";

export class AnthropicProvider implements AIProvider {
    private client: Anthropic;

    constructor(apiKey: string) {
        this.client = new Anthropic({ apiKey });
    }

    async generate(prompt: PromptAnalysisRequest): Promise<string> {
        const response = await this.client.messages.create({
            model: prompt.model,
            max_tokens: 500,
            messages: [{ role: "user", content: prompt.promptText }]
        });

        return response.content[0].type ?? "";
    }
}
