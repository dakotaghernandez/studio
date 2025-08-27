import {createNextApiHandler} from '@genkit-ai/next';
import '@/ai/flows/property-insights.ts';

export const {GET, POST} = createNextApiHandler();
