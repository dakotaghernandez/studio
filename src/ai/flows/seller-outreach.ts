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
  model: 'googleai/gemini-1.5-flash-latest',
  input: {schema: SellerOutreachInputSchema},
  // Remove output schema - we'll parse text instead
  prompt: `You are an AI assistant for a real estate agent. The agent wants to contact the owner of a property with an expiring listing.

Property Address: {{{propertyAddress}}}

Generate a response in the following format:

EMAIL DRAFT:
[Write a friendly, professional, and empathetic email draft to the property owner. Address them as "Dear Property Owner" or use a generic salutation. The email should introduce the agent, acknowledge the expiring listing, and offer their services without being pushy. The tone should be helpful and consultative.]

CONTACT SUGGESTIONS:
[Provide a bulleted list of actionable suggestions for how the agent can find and verify the property owner's contact information through public records, county property appraiser websites, and other legitimate sources.]`,
});

const sellerOutreachFlow = ai.defineFlow(
  {
    name: 'sellerOutreachFlow',
    inputSchema: SellerOutreachInputSchema,
    outputSchema: SellerOutreachOutputSchema,
  },
  async input => {
    const result = await sellerOutreachPrompt(input);
    const text = result.text || '';
    
    // Parse the response
    const emailMatch = text.match(/EMAIL DRAFT:([\s\S]*?)(?=CONTACT SUGGESTIONS:|$)/i);
    const contactMatch = text.match(/CONTACT SUGGESTIONS:([\s\S]*?)$/i);
    
    return {
      emailDraft: emailMatch ? emailMatch[1].trim() : 'Unable to generate email draft.',
      contactSuggestions: contactMatch ? contactMatch[1].trim() : 'Unable to generate contact suggestions.',
    };
  }
);
