import { config } from 'dotenv';
config();

// The individual flow imports are not needed here for the dev server;
// Genkit automatically discovers and loads the flows defined in your project.
import '@/ai/flows/property-insights.ts';
import '@/ai/flows/seller-outreach.ts';
import '@/ai/flows/property-search.ts';


    
