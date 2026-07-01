// src/providers/openai.provider.ts
import OpenAI from "openai";
import { AIProvider, PromptAnalysisRequest } from "../../models/ai.types";

export class OpenAIProvider implements AIProvider {
    private client: OpenAI;

    constructor(apiKey: string) {
        this.client = new OpenAI({ apiKey: apiKey });
    }

    async generate(prompt: PromptAnalysisRequest): Promise<string> {
        const response = await this.client.chat.completions.create({
            model: prompt.model,
            messages: [{ role: "user", content: prompt.promptText }, 
                { role: "system", content: "You are a helpful assistant. Please provide detailed and accurate responses." }],
        });

        return response.choices[0].message.content ?? "";
    }

}
