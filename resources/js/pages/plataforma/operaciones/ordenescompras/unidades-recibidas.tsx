import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Box, Package, PackageCheck, Truck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { DataTable } from '@/components/data-table';
import { useMemo } from 'react';
import { UnidadesRecibidasProps } from './types/unidadesRecebidas';
import { columnsUnidadesRecebidas } from './components/columnsVehiculosRecibido';
import { columnsProductosGenerales } from './components/columnsProductosRecibido';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function UnidadesRecibidas({
    compra,
    vehiculos,
    productosGenerales,
    stats
}: UnidadesRecibidasProps) {

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel de Control', href: route('dashboard') },
        { title: 'Operaciones', href: '#' },
        { title: 'Órdenes de Compra', href: route('ordenes-compras.index') },
        { title: `Unidades Recibidas | ${compra.numero_orden}`, href: '#' },
    ];

    const columns = useMemo(() => columnsUnidadesRecebidas(), []);
    const columnsP = useMemo(() => columnsProductosGenerales(), []);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Unidades Recibidas | ${compra.numero_orden}`} />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Unidades Recibidas</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Gestión de unidades recibidas.</p>
                    </div>
                </div>

                <div className="mt-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-100 rounded-lg">
                                        <Truck className="h-5 w-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold">{stats.total_vehiculos}</p>
                                        <p className="text-sm text-gray-500">Vehículos Recibidos</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-100 rounded-lg">
                                        <PackageCheck className="h-5 w-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold">{stats.vehiculos_empaquetados}</p>
                                        <p className="text-sm text-gray-500">Vehículos Empaquetados</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-purple-100 rounded-lg">
                                        <Package className="h-5 w-5 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold">{stats.total_productos}</p>
                                        <p className="text-sm text-gray-500">Productos Recibidos (und)</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-amber-100 rounded-lg">
                                        <Box className="h-5 w-5 text-amber-600" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold">{stats.total_productos_empaquetados}</p>
                                        <p className="text-sm text-gray-500">Productos Empaquetados</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                    <Card>
                        <CardContent className="pt-6">
                            <Tabs defaultValue="vehiculos">
                                <div className="flex justify-between items-center mb-4">
                                    <TabsList>
                                        <TabsTrigger value="vehiculos" className="gap-2">
                                            <Truck className="h-4 w-4" />
                                            Vehículos ({stats.total_vehiculos})
                                        </TabsTrigger>
                                        <TabsTrigger value="productos" className="gap-2">
                                            <Package className="h-4 w-4" />
                                            Productos Generales ({stats.total_productos})
                                        </TabsTrigger>
                                    </TabsList>
                                </div>
                                <TabsContent value="vehiculos">
                                    <div className="overflow-x-auto">
                                        <DataTable data={vehiculos} columns={columns} />
                                    </div>
                                </TabsContent>
                                <TabsContent value="productos">
                                    <div className="space-y-4">
                                        <DataTable data={productosGenerales} columns={columnsP} />
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>

                </div>
            </div>
        </AppLayout>
    );
}