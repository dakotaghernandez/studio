import { config } from 'dotenv';
config();

// This import is what registers your flows with Genkit for local development.
import './genkit';
import './flows/property-insights';
import './flows/property-search';
import './flows/seller-outreach';
