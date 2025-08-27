// This file holds the Genkit flow for generating seller outreach content.
// It defines input and output schemas and uses a prompt to generate an email draft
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
  emailDraft: z.string().describe('A professionally written email draft to the property seller.'),
  contactSuggestions: z.string().describe('A list of suggestions on how to find the property owner\'s contact information.'),
});
export type SellerOutreachOutput = z.infer<typeof SellerOutreachOutputSchema>;

export async function getSellerOutreach(input: SellerOutreachInput): Promise<SellerOutreachOutput> {
  return sellerOutreachFlow(input);
}

const sellerOutreachPrompt = ai.definePrompt({
  name: 'sellerOutreachPrompt',
  input: {schema: SellerOutreachInputSchema},
  output: {schema: SellerOutreachOutputSchema},
  prompt: `You are an AI assistant for a real estate agent. The agent wants to contact the owner of a property with an expiring listing.

Property Address: {{{propertyAddress}}}

Your tasks are:
1.  Generate a friendly, professional, and empathetic email draft to the property owner. The email should introduce the agent, acknowledge the expiring listing, and offer their services without being pushy. The tone should be helpful and consultative.
2.  Provide a bulleted list of actionable suggestions for how the agent can find the property owner's contact information using public records (e.g., county property appraiser websites, public records search services).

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
