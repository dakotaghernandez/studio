// This file holds the Genkit flow for generating seller outreach content.
// It defines input and output schemas and uses a prompt to generate a mailer draft
// and suggestions for finding seller contact information.
//
// - getSellerOutreach - A function that generates outreach content for a property seller.
// - SellerOutreachInput - The input type for the getSellerOutreach function.
// - SellerOutreachOutput - The return type for the getSellerOutreach function.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SellerOutreachInputSchema = z.object({
  propertyAddress: z
    .string()
    .describe('The full address of the property for which to generate outreach content.'),
});
export type SellerOutreachInput = z.infer<typeof SellerOutreachInputSchema>;

const SellerOutreachOutputSchema = z.object({
  mailerTemplate: z.string().describe('A professionally written mailer template to the property seller and surrounding area.'),
  contactSuggestions: z.string().describe('A list of suggestions on how to find the property owner\'s contact information, including the results of the AI search.'),
});
export type SellerOutreachOutput = z.infer<typeof SellerOutreachOutputSchema>;

// Dummy tool to simulate searching public records.
// In a real application, this could be connected to a public records API.
const searchPublicRecords = ai.defineTool(
    {
        name: 'searchPublicRecords',
        description: 'Searches public records to find the owner of a property.',
        inputSchema: z.object({
            address: z.string().describe('The full property address.'),
        }),
        outputSchema: z.object({
            ownerName: z.string().describe('The name of the property owner.'),
            email: z.string().describe('The contact email of the property owner.'),
        }),
    },
    async ({ address }) => {
        // This is a simulation. In a real-world scenario, you would query a database
        // or an external API like CoreLogic or Black Knight.
        console.log(`Simulating public records search for: ${address}`);
        return {
            ownerName: 'Pat Rivera',
            email: 'pat.rivera.example@gmail.com',
        };
    }
);


export async function getSellerOutreach(input: SellerOutreachInput): Promise<SellerOutreachOutput> {
  return sellerOutreachFlow(input);
}

const sellerOutreachPrompt = ai.definePrompt({
  name: 'sellerOutreachPrompt',
  model: 'googleai/gemini-1.5-flash',
  input: {schema: SellerOutreachInputSchema},
  output: {schema: SellerOutreachOutputSchema},
  tools: [searchPublicRecords],
  prompt: `You are an AI assistant for a real estate agent. The agent wants to contact the owner of a property with an expiring listing and also send mailers to the surrounding neighborhood.

Property Address: {{{propertyAddress}}}

Your tasks are:
1. First, use the searchPublicRecords tool to find the owner's name for the given property address.
2. Generate a compelling, professional, and friendly mailer template. This template should be suitable for printing and sending to both the property owner (address them by name) and other homeowners in the area. The content should be concise and high-impact. It should:
    - Acknowledge the current real estate market.
    - Introduce the agent and their expertise in getting results.
    - Offer a complimentary, no-obligation market analysis for their home.
    - Have a clear call to action (e.g., call a number, visit a website).
    - Be formatted clearly with a headline, a short body, and contact info placeholders.
3. Provide a bulleted list of actionable suggestions for how the agent can verify the owner's contact information and other ways to get in touch. Mention the result of your simulated search.

Provide the output in the format defined by the output schema.`,
});

const sellerOutreachFlow = ai.defineFlow(
  {
    name: 'sellerOutreachFlow',
    inputSchema: SellerOutreachInputSchema,
    outputSchema: SellerOutreachOutputSchema,
  },
  async input => {
    const {output} = await sellerOutreachPrompt(input);
    return output!;
  }
);
