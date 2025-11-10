'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, PackageSearch } from 'lucide-react';
import type { MedicineDetails } from '@/lib/types';

type ScannedMedicinesTableProps = {
  medicines: MedicineDetails[];
};

export function ScannedMedicinesTable({ medicines }: ScannedMedicinesTableProps) {
  const handleExport = () => {
    if (medicines.length === 0) return;

    const dataStr = JSON.stringify(medicines, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

    const exportFileDefaultName = 'medicines.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };
  
  if (medicines.length === 0) {
    return (
      <Card className="flex h-full min-h-[300px] flex-col items-center justify-center p-8 text-center border-2 border-dashed bg-card/50 shadow-none">
        <PackageSearch className="w-16 h-16 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold text-foreground">No Medicines Scanned</h3>
        <p className="text-muted-foreground mt-2">
          Use the form to scan your first medicine. The details will appear here.
        </p>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-start justify-between">
            <div>
                <CardTitle>Scanned Medicines</CardTitle>
                <CardDescription>Here is a list of all the medicines you have scanned.</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={handleExport} disabled={medicines.length === 0}>
                <Download className="mr-2" />
                Export JSON
            </Button>
        </CardHeader>
        <CardContent>
            <div className="rounded-md border">
              <Table>
                  <TableHeader>
                  <TableRow>
                      <TableHead>Medicine</TableHead>
                      <TableHead>Batch No.</TableHead>
                      <TableHead>Mfg. Date</TableHead>
                      <TableHead>Exp. Date</TableHead>
                      <TableHead className="text-right">MRP</TableHead>
                  </TableRow>
                  </TableHeader>
                  <TableBody>
                  {medicines.map((med) => (
                      <TableRow key={med.id}>
                      <TableCell className="font-medium">{med.medicineName}</TableCell>
                      <TableCell>{med.batchNumber}</TableCell>
                      <TableCell>{med.mfgDate}</TableCell>
                      <TableCell>{med.expDate}</TableCell>
                      <TableCell className="text-right">{med.mrp}</TableCell>
                      </TableRow>
                  ))}
                  </TableBody>
              </Table>
            </div>
        </CardContent>
    </Card>
  );
}
