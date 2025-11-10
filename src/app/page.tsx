'use client';

import { useState } from 'react';
import { MediScanForm } from '@/components/medi-scan-form';
import { ScannedMedicinesTable } from '@/components/scanned-medicines-table';
import type { MedicineDetails } from '@/lib/types';
import { Pill } from 'lucide-react';

export default function Home() {
  const [medicines, setMedicines] = useState<MedicineDetails[]>([]);

  const handleScanSuccess = (newMedicine: Omit<MedicineDetails, 'id'>) => {
    setMedicines((prevMedicines) => [
      { ...newMedicine, id: crypto.randomUUID() },
      ...prevMedicines,
    ]);
  };

  return (
    <main className="container mx-auto p-4 md:p-8">
      <header className="text-center mb-8 md:mb-12">
        <div className="flex justify-center items-center gap-3 mb-2">
            <Pill className="h-10 w-10 text-primary" />
            <h1 className="text-4xl md:text-5xl font-headline font-bold text-foreground">
                MediScan AI
            </h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Instantly scan and log your medicine's details.
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2">
            <MediScanForm onScanSuccess={handleScanSuccess} />
        </div>
        <div className="lg:col-span-3">
            <ScannedMedicinesTable medicines={medicines} />
        </div>
      </div>
    </main>
  );
}
