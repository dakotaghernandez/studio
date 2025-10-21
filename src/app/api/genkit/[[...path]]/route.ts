import {createApiHandler} from '@genkit-ai/next';
import '@/ai/genkit';

// Import flows to ensure they are registered with Genkit for the production API.
import '@/ai/flows/property-insights';
import '@/ai/flows/property-search';
import '@/ai/flows/seller-outreach';


export const {GET, POST} = createApiHandler();
