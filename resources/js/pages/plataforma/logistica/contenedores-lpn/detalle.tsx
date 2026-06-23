import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { LPN_Detalle } from './types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { DataTable } from '@/components/data-table';
import { useMemo } from 'react';
import { ColumnsDetailLPN } from './components/columnsDetail';
import { usePerms } from './hooks/permisos';

export default function ContenedorDetalle({ contenedor }: { contenedor: LPN_Detalle }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: route('dashboard') },
        { title: 'Logistica', href: '#' },
        { title: 'Contenedores LPN', href: route('contenedores-lpn.index') },
        { title: `${contenedor.codigo_lpn}`, href: '#' },
    ];

    const columns = useMemo(() => ColumnsDetailLPN(), []);
    const perms = usePerms();

    // 🔥 Función para imprimir packing list
    const handleImprimirPacking = () => {
        // Verificar permiso antes de imprimir
        if (!perms.packingListLpns) {
            console.warn('No tienes permiso para imprimir el packing list');
            return;
        }

        // Usar fetch para obtener el PDF como blob
        fetch(route('contenedores-lpn.packing-list', contenedor.codigo_lpn))
            .then(response => response.blob())
            .then(blob => {
                // Crear URL del blob
                const url = URL.createObjectURL(blob);

                // Crear iframe oculto
                const iframe = document.createElement('iframe');
                iframe.style.position = 'absolute';
                iframe.style.width = '0';
                iframe.style.height = '0';
                iframe.style.border = 'none';

                document.body.appendChild(iframe);
                iframe.src = url;

                iframe.onload = () => {
                    // Enfocar el iframe y abrir diálogo de impresión
                    iframe.contentWindow?.focus();
                    iframe.contentWindow?.print();

                    // Limpiar después de imprimir
                    setTimeout(() => {
                        URL.revokeObjectURL(url);
                        document.body.removeChild(iframe);
                    }, 1000);
                };
            })
            .catch(error => {
                // Fallback: abrir en nueva ventana
                window.open(route('contenedores-lpn.packing-list', contenedor.codigo_lpn));
            });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${contenedor.codigo_lpn}`} />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <Card className="border-sidebar-border/70 dark:border-sidebar-border">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-2xl font-bold dark:text-white">{contenedor.codigo_lpn}</CardTitle>
                        <CardDescription>
                            Información detallada del contenedor |
                            {perms.packingListLpns ? (
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        handleImprimirPacking();
                                    }}
                                    style={{ color: 'blue', textDecoration: 'underline', cursor: 'pointer' }}
                                >
                                    Imprimir
                                </a>
                            ) : (
                                <span style={{ color: 'gray', cursor: 'not-allowed' }} title="No tienes permiso">
                                    Imprimir
                                </span>
                            )}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-zinc-500">Codigo</Label>
                                <p className="text-gray-900 dark:text-white">{contenedor.codigo_lpn}</p>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-zinc-500">Ubicacion</Label>
                                <p className="text-gray-900 dark:text-white">{contenedor.ubicacion?.codigo_barras ?? ''}</p>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-zinc-500">Estado</Label>
                                <p className="text-gray-900 dark:text-white">{contenedor.estado}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Contenidos</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <DataTable data={contenedor.contenidos} columns={columns} />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}