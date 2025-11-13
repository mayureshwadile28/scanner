'use client';

import { useRef, useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Camera, Check, Loader2, Video } from 'lucide-react';
import {
  extractMedicineDetailsFromImage,
  type ExtractMedicineDetailsFromImageOutput,
} from '@/ai/flows/extract-medicine-details-from-image';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  medicineName: z.string().min(2, { message: 'Medicine name is required.' }),
  photo: z.union([
      z.instanceof(File, { message: 'An image of the medicine is required.' })
        .refine((file) => file.size < 5 * 1024 * 1024, 'Image size must be less than 5MB.')
        .refine((file) => file.type.startsWith('image/'), 'File must be an image.'),
      z.string().url()
    ])
});

type MediScanFormProps = {
  onScanSuccess: (details: ExtractMedicineDetailsFromImageOutput) => void;
};

export function MediScanForm({ onScanSuccess }: MediScanFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isLiveCapture, setIsLiveCapture] = useState(false);

  useEffect(() => {
    if (isLiveCapture) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({video: { facingMode: "environment" }});
          setHasCameraPermission(true);

          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description: 'Please enable camera permissions in your browser settings to use this app.',
          });
          setIsLiveCapture(false);
        }
      };

      getCameraPermission();
    } else {
        if (videoRef.current?.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
    }
  }, [isLiveCapture, toast]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      medicineName: '',
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('photo', file, { shouldValidate: true });
      setFileName(file.name);
    }
  };
  
  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        if (context) {
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUri = canvas.toDataURL('image/jpeg');
            form.setValue('photo', dataUri, { shouldValidate: true });
            setFileName('capture.jpg');
            setIsLiveCapture(false);
        }
    }
  }


  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      let photoDataUri: string;
      if (typeof values.photo === 'string') {
        photoDataUri = values.photo;
      } else {
        photoDataUri = await fileToDataUri(values.photo as File);
      }
      
      const capitalizedMedicineName = values.medicineName.charAt(0).toUpperCase() + values.medicineName.slice(1);
      
      const result = await extractMedicineDetailsFromImage({
        medicineName: capitalizedMedicineName,
        photoDataUri: photoDataUri,
      });
      toast({
        title: 'Scan Successful!',
        description: `${result.medicineName} has been added to your list.`,
        className: 'bg-accent text-accent-foreground border-accent',
      });
      onScanSuccess(result);
      form.reset();
      setFileName(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('AI extraction failed:', error);
      toast({
        variant: 'destructive',
        title: 'Scan Failed',
        description: 'Could not extract details. Please try a clearer photo.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Scan New Medicine</CardTitle>
        <CardDescription>Enter the name and capture an image of the package.</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="medicineName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Medicine Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Paracetamol 500mg" {...field} disabled={isSubmitting} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="photo"
              render={() => (
                <FormItem>
                  <FormLabel>Medicine Package Photo</FormLabel>
                  <div className="space-y-4">
                    {isLiveCapture ? (
                      <div className='space-y-4'>
                          <div className='relative w-full aspect-video rounded-md bg-muted overflow-hidden'>
                            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                            <canvas ref={canvasRef} className="hidden" />
                          </div>
                        {hasCameraPermission === false && (
                            <Alert variant="destructive">
                                <AlertTitle>Camera Access Required</AlertTitle>
                                <AlertDescription>
                                Please allow camera access to use this feature.
                                </AlertDescription>
                            </Alert>
                        )}
                        <div className="flex gap-2">
                            <Button type="button" onClick={handleCapture} className="w-full" disabled={!hasCameraPermission}>
                                <Camera className="mr-2" /> Capture
                            </Button>
                            <Button type="button" variant="outline" onClick={() => setIsLiveCapture(false)}>Cancel</Button>
                        </div>
                      </div>
                    ) : (
                        <div className='space-y-2'>
                            <FormControl>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full justify-start text-left font-normal"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isSubmitting}
                                >
                                    {fileName ? <Check className="mr-2 text-green-500" /> : <Camera className="mr-2" />}
                                    {fileName || 'Upload an image'}
                                </Button>
                            </FormControl>
                             <input
                                type="file"
                                accept="image/*"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                                disabled={isSubmitting}
                            />
                             <Button
                                type="button"
                                variant="outline"
                                className="w-full"
                                onClick={() => setIsLiveCapture(true)}
                                disabled={isSubmitting}
                            >
                                <Video className="mr-2" />
                                Use Camera
                            </Button>
                        </div>
                    )}
                  </div>
                  <FormMessage>{form.formState.errors.photo?.message}</FormMessage>
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Scanning...
                </>
              ) : (
                'Scan and Add Medicine'
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
