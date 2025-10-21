// This file holds the Genkit flow for performing a natural language search for properties.
// It defines the input and output schemas, and uses a prompt to translate the query
// into a structured filter object.
//
// - searchProperties - A function that performs a natural language search.
// - PropertySearchInput - The input type for the searchProperties function.
// - PropertySearchOutput - The return type for the searchProperties function.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PropertySearchInputSchema = z.object({
  query: z
    .string()
    .describe('The natural language search query for properties.'),
});
export type PropertySearchInput = z.infer<typeof PropertySearchInputSchema>;

const PropertySearchOutputSchema = z.object({
  zip: z.string().optional().describe("The zip code to filter by, if specified."),
  minPrice: z.number().optional().describe("The minimum price, if specified."),
  maxPrice: z.number().optional().describe("The maximum price, if specified."),
  waterview: z.boolean().optional().describe("Whether to filter for properties with a waterview."),
  pool: z.boolean().optional().describe("Whether to filter for properties with a private pool."),
  originalQuery: z.string().describe("The original user query for confirmation.")
});
export type PropertySearchOutput = z.infer<typeof PropertySearchOutputSchema>;

export async function searchProperties(input: PropertySearchInput): Promise<PropertySearchOutput> {
  return propertySearchFlow(input);
}

const propertySearchPrompt = ai.definePrompt({
  name: 'propertySearchPrompt',
  model: 'googleai/gemini-1.5-flash-latest',
  input: {schema: PropertySearchInputSchema},
  output: {schema: PropertySearchOutputSchema},
  prompt: `You are an AI assistant for a real estate platform. Your task is to parse a natural language query from a user and convert it into a structured set of search filters.

User Query: {{{query}}}

- Analyze the query to extract key filtering criteria: zip code, price range (minimum and maximum), and features like "waterview" or "pool".
- For price, if only one number is mentioned (e.g., "under $500k"), treat it as the maximum price. If a range is given (e.g., "$300k to $400k"), extract both min and max.
- For features, set the boolean flag to true if the query mentions it.
- If a criterion is not mentioned, leave its corresponding field empty.
- Return the original query in the 'originalQuery' field.

Provide the output in the structured format defined by the output schema.
`,
});

const propertySearchFlow = ai.defineFlow(
  {
    name: 'propertySearchFlow',
    inputSchema: PropertySearchInputSchema,
    outputSchema: PropertySearchOutputSchema,
  },
  async input => {
    const {output} = await propertySearchPrompt(input);
    return output!;
  }
);
