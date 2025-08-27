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
});
export type PropertyInsightsInput = z.infer<typeof PropertyInsightsInputSchema>;

const PropertyInsightsOutputSchema = z.object({
  insights: z.string().describe('AI-generated insights or explanations for the property.'),
});
export type PropertyInsightsOutput = z.infer<typeof PropertyInsightsOutputSchema>;

export async function getPropertyInsights(input: PropertyInsightsInput): Promise<PropertyInsightsOutput> {
  return propertyInsightsFlow(input);
}

const propertyInsightsPrompt = ai.definePrompt({
  name: 'propertyInsightsPrompt',
  input: {schema: PropertyInsightsInputSchema},
  output: {schema: PropertyInsightsOutputSchema},
  prompt: `You are an AI real estate expert. Generate insights and explanations for the following property listing based on its description and features.

Description: {{{propertyDescription}}}
Features: {{{propertyFeatures}}}

Provide clear and concise insights into the property's potential value and key selling points.`,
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
