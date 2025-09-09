// This API route handles PDF file uploads for property listing extraction.
// It receives a file, parses the text content from the PDF using 'pdf-parse',
// and then invokes the 'extractListingsFromPdf' Genkit flow to convert the
// unstructured text into structured property data.

import { NextRequest, NextResponse } from 'next/server';
import { formidable, errors as formidableErrors } from 'formidable';
import pdf from 'pdf-parse';
import { extractListingsFromPdf } from '@/ai/flows/extract-listings-from-pdf';
import type { Property } from '@/lib/types';
import { properties as existingProperties } from '@/lib/data';

// Disable the default body parser for this route, as we're using formidable.
export const config = {
  api: {
    bodyParser: false,
  },
};

// A helper function to parse the form data from the request.
async function parseForm(req: NextRequest): Promise<{ fields: any; files: any }> {
  return new Promise((resolve, reject) => {
    const form = formidable({});
    form.parse(req as any, (err, fields, files) => {
      if (err) {
        reject(err);
      } else {
        resolve({ fields, files });
      }
    });
  });
}

export async function POST(req: NextRequest) {
  try {
    // 1. Parse the incoming form data to get the file.
    const { files } = await parseForm(req);
    const file = files.file?.[0];

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
    }

    // 2. Read the PDF content and parse it to text.
    const dataBuffer = await new Response(file.stream()).arrayBuffer();
    const pdfData = await pdf(dataBuffer);
    const pdfText = pdfData.text;
    
    if (!pdfText) {
        return NextResponse.json({ error: 'Could not extract text from PDF.' }, { status: 400 });
    }

    // 3. Call the Genkit flow to extract structured data from the text.
    const result = await extractListingsFromPdf({ pdfTextContent: pdfText });
    
    // 4. Augment the extracted data with fields not available to the AI.
    // In a real app, this data would be saved to a database. Here, we are just
    // returning it to the client for demonstration.
    const completeListings = result.listings.map((p, index) => ({
      ...p,
      source_website: 'pdf-upload.com',
      source_type: 'mls' as 'mls' | 'builder',
      mls_vls_number: p.id,
      agent: {
        name: 'AI Extractor',
        brokerage: 'Digital Forge AI',
      },
      sold_date: null,
      geo: { // Generate pseudo-random coordinates for demo purposes
        latitude: existingProperties[index % existingProperties.length].geo.latitude + (Math.random() - 0.5) * 0.1,
        longitude: existingProperties[index % existingProperties.length].geo.longitude + (Math.random() - 0.5) * 0.1,
      },
    }));

    return NextResponse.json({ listings: completeListings });

  } catch (e: any) {
    console.error('API Error:', e);
    if (e instanceof formidableErrors.FormidableError) {
      return NextResponse.json({ error: 'Error parsing form data.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'An internal server error occurred.' }, { status: 500 });
  }
}
