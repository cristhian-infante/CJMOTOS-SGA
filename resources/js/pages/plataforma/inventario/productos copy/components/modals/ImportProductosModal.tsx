import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FileUp, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ImportProductosModal({ open, onOpenChange }: { open: boolean, onOpenChange: (val: boolean) => void }) {
    const { post, processing, setData, reset } = useForm({
        file: null as File | null,
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setData('file', e.target.files[0]);
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('productos.importar'), {
            onSuccess: () => {
                toast.success('Productos importados correctamente');
                onOpenChange(false);
                reset();
            },
            onError: () => toast.error('Error al procesar el archivo')
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Importación Masiva</DialogTitle>
                    <DialogDescription>
                        Descarga la plantilla, completa los datos y súbela para registrar múltiples productos.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-4 py-4">
                    <Button variant="outline" className="w-full" onClick={() => window.open('/plantillas/productos_maestra_template.xlsx', '_blank')}>
                        <Download className="mr-2 h-4 w-4" /> Descargar Plantilla Excel
                    </Button>

                    <form onSubmit={submit} className="flex flex-col gap-4">
                        <input type="file" onChange={handleFileChange} className="hidden" id="file-upload" accept=".xlsx, .xls, .csv" />
                        <label htmlFor="file-upload" className="flex items-center justify-center border-2 border-dashed border-zinc-700 rounded-lg py-8 cursor-pointer hover:bg-zinc-900 transition-colors">
                            <div className="text-center">
                                <FileUp className="mx-auto h-8 w-8 text-zinc-500" />
                                <span className="text-sm text-zinc-400 mt-2 block">Seleccionar archivo Excel</span>
                            </div>
                        </label>

                        <Button type="submit" disabled={processing} className="w-full bg-blue-600 hover:bg-blue-700">
                            {processing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Procesar Importación'}
                        </Button>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}