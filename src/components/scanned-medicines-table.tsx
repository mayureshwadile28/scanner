import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PackageSearch } from 'lucide-react';
import type { MedicineDetails } from '@/lib/types';

type ScannedMedicinesTableProps = {
  medicines: MedicineDetails[];
};

export function ScannedMedicinesTable({ medicines }: ScannedMedicinesTableProps) {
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
        <CardHeader>
            <CardTitle>Scanned Medicines</CardTitle>
            <CardDescription>Here is a list of all the medicines you have scanned.</CardDescription>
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
