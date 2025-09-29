
import {createApiHandler} from '@genkit-ai/next';

// The individual flow imports are not needed here; Genkit automatically discovers them.
// Removing them simplifies the build process and can prevent deployment errors.

export const {GET, POST} = createApiHandler();

    
