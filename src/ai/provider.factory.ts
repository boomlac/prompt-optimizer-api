// src/providers/provider.factory.ts

import { AIProvider } from "../models/ai.types";
import { AnthropicProvider } from "./providers/anthropic.provider";
import { AzureOpenAIProvider } from "./providers/azure-openai.provider";
import { OpenAIProvider } from "./providers/openai.provider";

export function getAIProvider(providerName: string): AIProvider {
    const provider = providerName || process.env.AI_PROVIDER;

    switch (provider) {
        case "openai":
            return new OpenAIProvider(process.env.OPENAI_API_KEY!);

        case "azure":
            return new AzureOpenAIProvider(
                process.env.AZURE_OPENAI_KEY!,
                process.env.AZURE_OPENAI_ENDPOINT!
            );

        case "anthropic":
            return new AnthropicProvider(process.env.ANTHROPIC_API_KEY!);

        default:
            throw new Error(`Unknown AI provider: ${provider}`);
    }
}
