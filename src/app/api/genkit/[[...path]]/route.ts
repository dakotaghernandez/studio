import {createNextApiHandler} from '@genkit-ai/next';
import '@/ai/flows/property-insights.ts';
import '@/ai/flows/seller-outreach.ts';
import '@/ai/flows/property-search.ts';
import '@/ai/flows/extract-listings-from-pdf.ts';

export const {GET, POST} = createNextApiHandler();
