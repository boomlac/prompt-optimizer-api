// src/providers/azure-openai.provider.ts
import OpenAI from "openai";
import { AIProvider, PromptAnalysisRequest } from "../../models/ai.types";

export class AzureOpenAIProvider implements AIProvider {
  private client: OpenAI;

  constructor(apiKey: string, endpoint: string) {
    this.client = new OpenAI({
      apiKey,
      baseURL: `${endpoint}/openai/deployments`
    });
  }

  async generate(prompt: PromptAnalysisRequest): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: prompt.model, // your Azure deployment name
      messages: [{ role: "user", content: prompt.promptText }]
    });

    return response.choices[0].message.content ?? "";
  }
}
