import {createNextApiHandler} from '@genkit-ai/next';
import '@/ai/flows/property-insights.ts';
import '@/ai/flows/seller-outreach.ts';

export const {GET, POST} = createNextApiHandler();
