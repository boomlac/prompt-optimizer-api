export const cleanAndParseAIResponse = (aiResponse: string): any => {
    // Remove ```json and ```
    const cleaned = aiResponse.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
}