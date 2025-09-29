import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// Import flows to ensure they are registered with Genkit.
import './flows/property-insights';
import './flows/property-search';
import './flows/seller-outreach';


export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-2.5-flash',
});
