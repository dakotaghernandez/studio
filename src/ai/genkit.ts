import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

// This file is the central point for Genkit's configuration.
// Flows are imported in the API route and dev server to prevent circular dependencies.

export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-1.5-flash',
});
