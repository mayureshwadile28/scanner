import type { ExtractMedicineDetailsFromImageOutput } from '@/ai/flows/extract-medicine-details-from-image';

export type MedicineDetails = ExtractMedicineDetailsFromImageOutput & { id: string };
