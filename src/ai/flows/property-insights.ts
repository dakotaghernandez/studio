
// This file holds the Genkit flow for generating AI insights for a specific property listing.
// It defines the input and output schemas, and uses a prompt to generate the insights.
//
// - getPropertyInsights - A function that generates AI insights for a property.
// - PropertyInsightsInput - The input type for the getPropertyInsights function.
// - PropertyInsightsOutput - The return type for the getPropertyInsights function.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PropertyInsightsInputSchema = z.object({
  propertyDescription: z
    .string()
    .describe('The description of the property for which insights are to be generated.'),
  propertyFeatures: z
    .string()
    .describe('A list of key features of the property to consider.'),
  currentPrice: z.number().describe('The current asking price of the property.'),
  previousPrice: z.number().nullable().describe('The previous price of the property, if available.'),
  yearBuilt: z.number().describe('The year the property was built.'),
  lotSize: z.number().describe('The size of the lot in square feet.'),
  taxes: z.number().describe('The annual property tax amount.'),
  city: z.string().describe('The city where the property is located.'),
});
export type PropertyInsightsInput = z.infer<typeof PropertyInsightsInputSchema>;

const SellingPointSchema = z.object({
    point: z.string().describe("A single, concise selling point."),
    icon: z.enum(["TrendingDown", "Building", "CheckCircle", "DollarSign", "Sparkles"]).describe("The most relevant icon for this selling point."),
});

const PropertyInsightsOutputSchema = z.object({
  insights: z.array(SellingPointSchema).describe('A list of AI-generated selling points for the property.'),
});
export type PropertyInsightsOutput = z.infer<typeof PropertyInsightsOutputSchema>;

export async function getPropertyInsights(input: PropertyInsightsInput): Promise<PropertyInsightsOutput> {
  return propertyInsightsFlow(input);
}

const propertyInsightsPrompt = ai.definePrompt({
  name: 'propertyInsightsPrompt',
  model: 'googleai/gemini-1.5-flash',
  input: {schema: PropertyInsightsInputSchema},
  output: {schema: PropertyInsightsOutputSchema},
  prompt: `You are an AI assistant for a top-tier real estate agent. Your task is to generate concise, scannable, and actionable selling points for a property that the agent can use for outreach. These should not be a sales pitch to the agent, but rather a set of quick facts to arm them with information.

Analyze the provided data and generate a list of 3-4 key selling points. Each point must be a short, direct statement. For each point, choose the most appropriate icon from the available options.

- If there was a price drop, ALWAYS include a selling point about the price reduction. Use the "TrendingDown" icon.
- Mention a key positive feature from the description or features list. Use the "Sparkles" icon.
- Mention the value proposition or a positive financial aspect (e.g., low taxes, large lot size for the price). Use the "DollarSign" icon.
- Mention the property's age or construction if it's a positive (e.g., "newly built" or "classic charm"). Use the "Building" icon.
- Include one other general positive point. Use the "CheckCircle" icon.

Property Description: {{{propertyDescription}}}
Property Features: {{{propertyFeatures}}}
Current Price: {{{currentPrice}}}
Previous Price: {{{previousPrice}}}
Year Built: {{{yearBuilt}}}
Lot Size: {{{lotSize}}} sqft
Taxes: {{{taxes}}}
City: {{{city}}}

Provide the output in the structured format defined by the output schema.
`,
});

const propertyInsightsFlow = ai.defineFlow(
  {
    name: 'propertyInsightsFlow',
    inputSchema: PropertyInsightsInputSchema,
    outputSchema: PropertyInsightsOutputSchema,
  },
  async input => {
    const {output} = await propertyInsightsPrompt(input);
    return output!;
  }
);
