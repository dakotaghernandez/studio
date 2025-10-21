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
  model: 'googleai/gemini-1.5-flash',
  input: {schema: SellerOutreachInputSchema},
  output: {schema: SellerOutreachOutputSchema},
  // Remove the tools array
  prompt: `You are an AI assistant for a real estate agent. The agent wants to contact the owner of a property with an expiring listing.

Property Address: {{{propertyAddress}}}

Your tasks are:
1. Assume you've found the owner through public records research. Use a realistic generic name like "the property owner" or "Mr./Ms. [Last Name]" in the email.
2. Generate a friendly, professional, and empathetic email draft to the property owner. The email should introduce the agent, acknowledge the expiring listing, and offer their services without being pushy. The tone should be helpful and consultative.
3. Provide a bulleted list of actionable suggestions for how the agent can find and verify the property owner's contact information through public records, county property appraiser websites, and other legitimate sources.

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
