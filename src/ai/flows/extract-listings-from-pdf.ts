// This file holds the Genkit flow for extracting property listings from a PDF.
// It defines the input and output schemas, and uses a powerful prompt to parse
// unstructured text from a PDF into a structured array of Property objects.
//
// - extractListingsFromPdf - A function that handles the PDF extraction process.
// - ExtractListingsInput - The input type for the extractListingsFromPdf function.
// - ExtractListingsOutput - The return type for the extractListingsFromPdf function.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractListingsInputSchema = z.object({
  pdfTextContent: z
    .string()
    .describe('The full text content extracted from a PDF file containing property listings.'),
});
export type ExtractListingsInput = z.infer<typeof ExtractListingsInputSchema>;

// We need to define a partial schema for a single property, as some fields can be inferred later.
const PartialPropertySchema = z.object({
    id: z.string().describe("A unique ID for the property, can be the MLS number."),
    current_price: z.number().describe("The current listing price."),
    previous_price: z.number().nullable().describe("The previous price, if available."),
    address: z.object({
        street: z.string(),
        city: z.string(),
        state: z.string(),
        zip: z.string(),
    }),
    features: z.object({
        bedrooms: z.number(),
        bathrooms: z.number(),
        sqft: z.number(),
        waterview: z.boolean().describe("Whether the property has a waterview."),
        pool_private: z.boolean().describe("Whether the property has a private pool."),
    }),
    list_date: z.string().describe("The date the property was listed in YYYY-MM-DD format."),
    property_facts: z.object({
        year_built: z.number(),
        lot_size: z.number().describe("The lot size in square feet."),
        taxes: z.number().describe("The annual property tax amount."),
    }),
    description: z.string().describe("The full property description."),
    status: z.enum(['active', 'sold', 'pending']).default('active'),
    expires_at: z.string().describe("The date the listing expires in ISO 8601 format. Should be 6 months from the list_date."),
    image_url: z.string().url().describe("A placeholder image URL. Use https://picsum.photos/seed/UNIQUE_ID/800/600 where UNIQUE_ID is a unique identifier for this property.")
});

const ExtractListingsOutputSchema = z.object({
  listings: z.array(PartialPropertySchema).describe('An array of structured property listings extracted from the text.'),
});
export type ExtractListingsOutput = z.infer<typeof ExtractListingsOutputSchema>;

export async function extractListingsFromPdf(input: ExtractListingsInput): Promise<ExtractListingsOutput> {
  return extractListingsFlow(input);
}

const extractListingsPrompt = ai.definePrompt({
  name: 'extractListingsPrompt',
  input: {schema: ExtractListingsInputSchema},
  output: {schema: ExtractListingsOutputSchema},
  prompt: `You are an AI data processor for a real estate company. Your task is to meticulously parse the unstructured text content from a PDF of property listings and convert it into a structured JSON array.

The user has provided the raw text below. Analyze it carefully to identify each individual property listing. For each listing, extract all available details and format them according to the output schema.

- **Data Interpretation:** Pay close attention to context to correctly assign values. Prices should be numbers (e.g., "$350,000" becomes 350000). Features like "pool" or "waterview" should be boolean. Dates must be in the specified format.
- **Completeness:** Extract all fields defined in the schema. If a value for a non-required field is not present in the text, you may omit it or set it to null.
- **Calculated Fields:**
    - For 'expires_at', calculate a date that is 6 months after the 'list_date'.
    - For 'image_url', generate a unique placeholder URL using the format 'https://picsum.photos/seed/SOME_UNIQUE_ID/800/600'. Use the MLS number or another unique identifier from the listing.
- **Accuracy:** Ensure the extracted data accurately reflects the source text. Do not invent information.

PDF Text Content:
{{{pdfTextContent}}}

Provide the output in the structured format defined by the output schema.
`,
});

const extractListingsFlow = ai.defineFlow(
  {
    name: 'extractListingsFlow',
    inputSchema: ExtractListingsInputSchema,
    outputSchema: ExtractListingsOutputSchema,
  },
  async input => {
    // In a real app, you might add more steps here, like validating the extracted data
    // or cross-referencing it with another data source before returning.
    const {output} = await extractListingsPrompt(input);
    return output!;
  }
);
