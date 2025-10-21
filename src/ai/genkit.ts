import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

// This file is the central point for Genkit's configuration.
// Flows are imported in the API route and dev server to prevent circular dependencies.

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: 'AIzaSyC-zwL5ZnQFXCgvCcd4DVUeAw5d5tSxVog', // TEMPORARY: Hardcoded for debugging
      apiVersion: 'v1beta',
    }),
  ],
});
