import { DataTable } from '@/components/data-table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { useState, useEffect, useMemo } from 'react';
import { Columns } from './components/columns';
import { LPNs_CTNs } from './types';
import { usePerms } from './hooks/permisos';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { ContenedoresDialog } from './components/ContenedoresDialog';
import { PrintBarcodes } from './components/PrintBarcodes';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Logistica', href: '#' },
    { title: 'Contenedores LPN', href: '#' },
];

interface Props {
    contenedores: LPNs_CTNs[];
    sucursales: Array<{ id: number; nombre: string }>;
    contenedores_creados?: Array<{ codigo_lpn: string; sucursal_nombre: string; tipo_lpn: string }>;
    toast?: { message: string; type: string };
}

export default function ContenedoresLPN({ contenedores, sucursales, contenedores_creados, toast: toastMessage }: Props) {
    const Perm = usePerms();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [printData, setPrintData] = useState<Array<{ codigo_lpn: string; sucursal_nombre: string; tipo_lpn: string }> | null>(null);

    // Función para imprimir una sola etiqueta
    const handlePrintSingleLabel = (lpn: LPNs_CTNs) => {
        const labelData = [{
            codigo_lpn: lpn.codigo_lpn,
            tipo_lpn: lpn.tipo_lpn,
            sucursal_nombre: lpn.sucursal?.nombre || 'SUCURSAL'
        }];
        setPrintData(labelData);
    };

    // Pasar las funciones a Columns
    const columns = useMemo(() => Columns(handlePrintSingleLabel), []);

    // Efecto para mostrar toast
    useEffect(() => {
        if (toastMessage) {
            if (toastMessage.type === 'success') {
                toast.success(toastMessage.message);
            } else if (toastMessage.type === 'error') {
                toast.error(toastMessage.message);
            }
        }
    }, [toastMessage]);

    // Efecto para preparar impresión
    useEffect(() => {
        if (contenedores_creados && contenedores_creados.length > 0) {
            setPrintData(contenedores_creados);
        }
    }, [contenedores_creados]);

    const handleCreate = () => {
        setIsModalOpen(true);
    };

    const handlePrintComplete = () => {
        setPrintData(null);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Contenedores LPN" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Gestión de inventario logístico</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Administra tus LPNs y CTNs para un control preciso de la carga.</p>
                    </div>

                    <div className="flex flex-row items-center justify-center gap-3">
                        {Perm.createLpns && (
                            <Button
                                onClick={handleCreate}
                                className="h-9 gap-1.5 bg-blue-600 font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Crear LPN/CTN
                            </Button>
                        )}
                    </div>
                </div>

                <div className="mt-4">
                    <DataTable
                        data={contenedores}
                        columns={columns}
                        searchPlaceholder="Buscar..."
                    />
                </div>
            </div>

            <ContenedoresDialog
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                sucursales={sucursales}
            />

            <PrintBarcodes
                contenedores={printData}
                onPrintComplete={handlePrintComplete}
            />
        </AppLayout>
    );
}