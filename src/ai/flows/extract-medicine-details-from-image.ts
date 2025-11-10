'use server';
/**
 * @fileOverview Extracts medicine details from an image using OCR and AI reasoning.
 *
 * - extractMedicineDetailsFromImage - A function that handles the extraction process.
 * - ExtractMedicineDetailsFromImageInput - The input type for the extractMedicineDetailsFromImage function.
 * - ExtractMedicineDetailsFromImageOutput - The return type for the extractMedicineDetailsFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractMedicineDetailsFromImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the medicine package, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  medicineName: z.string().describe('The name of the medicine.'),
});
export type ExtractMedicineDetailsFromImageInput = z.infer<typeof ExtractMedicineDetailsFromImageInputSchema>;

const ExtractMedicineDetailsFromImageOutputSchema = z.object({
  medicineName: z.string().describe('The name of the medicine.'),
  batchNumber: z.string().describe('The batch number of the medicine.'),
  mfgDate: z.string().describe('The manufacturing date of the medicine.'),
  expDate: z.string().describe('The expiry date of the medicine.'),
  mrp: z.string().describe('The maximum retail price of the medicine.'),
});
export type ExtractMedicineDetailsFromImageOutput = z.infer<typeof ExtractMedicineDetailsFromImageOutputSchema>;

export async function extractMedicineDetailsFromImage(
  input: ExtractMedicineDetailsFromImageInput
): Promise<ExtractMedicineDetailsFromImageOutput> {
  return extractMedicineDetailsFromImageFlow(input);
}

const extractMedicineDetailsFromImagePrompt = ai.definePrompt({
  name: 'extractMedicineDetailsFromImagePrompt',
  input: {schema: ExtractMedicineDetailsFromImageInputSchema},
  output: {schema: ExtractMedicineDetailsFromImageOutputSchema},
  prompt: `You are an expert medical assistant. Your task is to extract information from a photo of a medicine package.

The medicine name is: {{{medicineName}}}

Extract the following information:
- Batch Number
- Manufacturing Date
- Expiry Date
- MRP

Use OCR to read the text from the image. Look for labels like "Batch No", "MFG", "EXP", and "MRP".

If OCR fails to find the information, use your reasoning skills to locate the information on the package. The batch number is usually a sequence of numbers and letters. The manufacturing and expiry dates are usually in the format MM/YY or MM/YYYY. The MRP is usually labeled with "MRP" or "Maximum Retail Price" and is a numerical value.

Return the extracted information in the following JSON format:
{
  "medicineName": "{{medicineName}}",
  "batchNumber": "<batch_number>",
  "mfgDate": "<manufacturing_date>",
  "expDate": "<expiry_date>",
  "mrp": "<mrp>"
}

Here is the photo of the medicine package: {{media url=photoDataUri}}
`,
});

const extractMedicineDetailsFromImageFlow = ai.defineFlow(
  {
    name: 'extractMedicineDetailsFromImageFlow',
    inputSchema: ExtractMedicineDetailsFromImageInputSchema,
    outputSchema: ExtractMedicineDetailsFromImageOutputSchema,
  },
  async input => {
    const {output} = await extractMedicineDetailsFromImagePrompt(input);
    return output!;
  }
);
