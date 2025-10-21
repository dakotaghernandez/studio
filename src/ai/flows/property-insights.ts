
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
  model: 'googleai/gemini-2.5-flash',
  input: {schema: PropertyInsightsInputSchema},
  // Remove output schema
  prompt: `You are an AI assistant for a top-tier real estate agent. Generate 3-4 key selling points for this property in JSON format.

Property Description: {{{propertyDescription}}}
Property Features: {{{propertyFeatures}}}
Current Price: {{{currentPrice}}}
Previous Price: {{{previousPrice}}}
Year Built: {{{yearBuilt}}}
Lot Size: {{{lotSize}}} sqft
Taxes: {{{taxes}}}
City: {{{city}}}

Return a JSON array with this format inside a JSON code block:
\`\`\`json
[
  {"point": "Price reduced by $X", "icon": "TrendingDown"},
  {"point": "Large lot size", "icon": "DollarSign"}
]
\`\`\`

Icons: TrendingDown, Building, CheckCircle, DollarSign, Sparkles`,
});

const propertyInsightsFlow = ai.defineFlow(
  {
    name: 'propertyInsightsFlow',
    inputSchema: PropertyInsightsInputSchema,
    outputSchema: PropertyInsightsOutputSchema,
  },
  async input => {
    const result = await propertyInsightsPrompt(input);
    const text = result.text || '';
    
    try {
      // Try to parse JSON from the response
      const jsonMatch = text.match(/\`\`\`json([\s\S]*?)\`\`\`/);
      if (jsonMatch) {
        const insights = JSON.parse(jsonMatch[1]);
        return { insights };
      }
    } catch (e) {
      console.error('Failed to parse insights:', e);
    }
    
    // Fallback
    return {
      insights: [
        { point: "Unable to generate insights", icon: "Sparkles" }
      ]
    };
  }
);
