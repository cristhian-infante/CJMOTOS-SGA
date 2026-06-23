import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { Ubicaciones } from './types';
import { useEffect, useMemo, useState } from 'react';
import { IndexColumns } from './components/database/columns/IndexColumns';
import { usePerms } from './hooks/permisos';
import { Button, buttonVariants } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import { DataTable } from '@/components/data-table';
import { UbicacionSheet } from './components/UbicacionSheet';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { useConfirmStore } from '@/stores/useConfirmStore';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Logistica y Almacén', href: '#' },
    { title: 'Ubicaciones', href: route('ubicaciones.index') },
];

interface Props {
    ubicaciones: Ubicaciones[];
    deletedCount: number;
    sucursales: Array<{ id: number; nombre: string }>;
}

interface FlashProps {
    success?: string;
    error?: string;
}

export default function UbicacionesIndex({ ubicaciones, deletedCount, sucursales }: Props) {
    const perms = usePerms();
    const { flash } = usePage<{ flash: FlashProps }>().props;

    // 🔥 Mostrar toasts cuando hay mensajes flash
    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    // States para el Sheet
    const [sheetOpen, setSheetOpen] = useState(false);
    const [selectedUbicacion, setSelectedUbicacion] = useState<Ubicaciones | null>(null);

    // Handlers
    const handleEdit = (ubicacion: Ubicaciones) => {
        setSelectedUbicacion(ubicacion);
        setSheetOpen(true);
    };

    const confirm = useConfirmStore((state) => state.confirm);

    // 🔥 HandleDelete corregido con validación y manejo de errores
    const handleDelete = (ubicacion: Ubicaciones) => {
        

        confirm({
            icon: 'warning',
            title: 'Eliminar ubicación',
            message: `¿Eliminar la ubicación ${ubicacion.codigo_barras}?`,
            description: 'Esta acción no se puede deshacer.',
            type: 'warning',
            onConfirm: () => {
                router.delete(route('ubicaciones.delete', ubicacion.id), {
                    preserveScroll: true,
                    onError: (errors) => {
                        const errorMsg = errors?.error || 'Error al eliminar la ubicación';
                        toast.error(errorMsg);
                    }
                });
            }
        });
    };

    // 🔥 HandleToggleStatus corregido
    const handleToggleStatus = (ubicacion: Ubicaciones) => {
        const nuevoEstado = ubicacion.estado === 'LIBRE' ? 'OCUPADO' : 'LIBRE';
        const mensajeExito = ubicacion.estado === 'LIBRE' 
            ? `Ubicación ${ubicacion.codigo_barras} marcada como Ocupada` 
            : `Ubicación ${ubicacion.codigo_barras} marcada como Libre`;

        router.patch(route('ubicaciones.toggle-status', ubicacion.id), 
            { estado: nuevoEstado },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(mensajeExito);
                },
                onError: (errors) => {
                    const errorMsg = errors?.error || 'Error al cambiar el estado de la ubicación';
                    toast.error(errorMsg);
                }
            }
        );
    };

    // 🔥 HandlePrintBarcode mejorado
    const handlePrintBarcode = (ubicacion: Ubicaciones) => {
        // Crear un iframe oculto
        const iframe = document.createElement('iframe');
        iframe.style.position = 'absolute';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = 'none';
        document.body.appendChild(iframe);

        const iframeDoc = iframe.contentWindow?.document;
        if (iframeDoc) {
            iframeDoc.open();
            iframeDoc.write(`
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Código de barras - ${ubicacion.codigo_barras}</title>
                    <style>
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body {
                            font-family: Arial, sans-serif;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            min-height: 100vh;
                            background: white;
                            padding: 20px;
                        }
                        .print-container {
                            width: 400px;
                            padding: 20px;
                        }
                        .sucursal-header {
                            text-align: center;
                            margin-bottom: 30px;
                            border-bottom: 2px solid #000;
                            padding-bottom: 10px;
                        }
                        .sucursal-nombre {
                            font-size: 18px;
                            font-weight: bold;
                            text-transform: uppercase;
                        }
                        .barcode-content {
                            text-align: center;
                            margin: 20px 0;
                        }
                        .barcode-title {
                            font-size: 12px;
                            font-weight: bold;
                            margin-bottom: 15px;
                            letter-spacing: 2px;
                        }
                        canvas {
                            display: block;
                            margin: 10px auto;
                            background: white;
                        }
                        .barcode-number {
                            font-family: 'Courier New', monospace;
                            font-size: 20px;
                            font-weight: bold;
                            letter-spacing: 1px;
                            margin: 15px 0;
                            text-align: center;
                        }
                        .ubicacion-detalle {
                            text-align: center;
                            margin-top: 20px;
                            font-size: 14px;
                            padding-top: 10px;
                            border-top: 1px solid #ccc;
                        }
                        .ubicacion-detalle span {
                            font-weight: bold;
                        }
                        @media print {
                            body {
                                margin: 0;
                                padding: 0;
                            }
                        }
                    </style>
                    <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
                </head>
                <body>
                    <div class="print-container">
                        <div class="sucursal-header">
                            <div class="sucursal-nombre">${ubicacion.sucursal?.nombre || 'SUCURSAL PRINCIPAL'}</div>
                        </div>
                        <div class="barcode-content">
                            <div class="barcode-title">UBICACIÓN DE ALMACÉN</div>
                            <canvas id="barcode"></canvas>
                            <div class="barcode-number">${ubicacion.codigo_barras}</div>
                        </div>
                        <div class="ubicacion-detalle">
                            <span>Pasillo:</span> ${ubicacion.pasillo} &nbsp;|&nbsp;
                            <span>Rack:</span> ${ubicacion.rack} &nbsp;|&nbsp;
                            <span>Nivel:</span> ${ubicacion.nivel}
                        </div>
                    </div>
                    <script>
                        JsBarcode("#barcode", "${ubicacion.codigo_barras}", {
                            format: "CODE128",
                            width: 2,
                            height: 60,
                            displayValue: false,
                            margin: 0
                        });
                        setTimeout(() => {
                            window.print();
                            window.onafterprint = function() {
                                window.parent.document.body.removeChild(window.frameElement);
                            };
                        }, 500);
                    </script>
                </body>
            </html>
        `);
            iframeDoc.close();
        }
    };

    const columns = useMemo(
        () => IndexColumns(handleEdit, handleToggleStatus, handleDelete, handlePrintBarcode),
        [handleEdit, handleToggleStatus, handleDelete, handlePrintBarcode]
    );

    const handleCreate = () => {
        setSelectedUbicacion(null);
        setSheetOpen(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Ubicaciones" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Ubicaciones</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Gestión de ubicaciones del sistema.</p>
                    </div>

                    <div className="flex flex-row items-center justify-center gap-3">
                        {perms.trashUbicaciones && deletedCount > 0 && (
                            <Link
                                href={route('ubicaciones.trash')}
                                className={cn(
                                    buttonVariants({ variant: 'outline', size: 'sm' }),
                                    'border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-600',
                                )}
                            >
                                <Trash2 className="mr-2 h-4 w-4" /> Papelera ({deletedCount})
                            </Link>
                        )}
                        {perms.createUbicaciones && (
                            <Button
                                onClick={handleCreate}
                                className="h-9 gap-1.5 bg-blue-600 font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
                            >
                                <Plus size={16} className="stroke-[2.5]" />
                                Nueva Ubicación
                            </Button>
                        )}
                    </div>
                </div>

                <div className="mt-4">
                    <DataTable
                        data={ubicaciones}
                        columns={columns}
                        searchPlaceholder='Buscar ubicación...'
                    />
                </div>
            </div>

            <UbicacionSheet
                open={sheetOpen}
                setOpen={setSheetOpen}
                ubicacion={selectedUbicacion}
                sucursales={sucursales}
            />
        </AppLayout>
    );
}