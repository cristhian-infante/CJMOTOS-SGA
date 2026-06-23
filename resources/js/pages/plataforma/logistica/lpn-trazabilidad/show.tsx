import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LpnTrazabilidadItem, UnidadEnLpn } from './types/types';
import { LpnInfoCard } from './components/body/LpnInfoCard';
import { LpnUnidadesList } from './components/body/LpnUnidadesList';
import { LpnTimeline } from './components/body/LpnTimeline';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Logística y Almacén', href: ''},
    { title: 'Consultar LPN', href: route('consultar-lpn.index') },
];

interface Props {
    lpn: {
        id: number;
        codigo_lpn: string;
        estado: string;
        tipo_lpn: string;
        sucursal: { nombre: string };
        ubicacion: { codigo_barras: string } | null;
        created_at: string;
    };
    historial: LpnTrazabilidadItem[];
    unidadesActuales: UnidadEnLpn[];
}

export default function ShowLPN({ lpn, historial, unidadesActuales }: Props) {
    // Actualizar breadcrumbs con el código del LPN
    const currentBreadcrumbs = [
        ...breadcrumbs,
        { title: lpn.codigo_lpn, href: '#' },
    ];

    return (
        <AppLayout breadcrumbs={currentBreadcrumbs}>
            <Head title={`LPN: ${lpn.codigo_lpn}`} />
            <div className="flex flex-col gap-6 p-6">
                <LpnInfoCard lpn={lpn} unidadesCount={unidadesActuales.length} />

                <Tabs defaultValue="unidades" className="w-full">
                    <TabsList>
                        <TabsTrigger value="unidades">Unidades actuales</TabsTrigger>
                        <TabsTrigger value="historial">Historial de movimientos</TabsTrigger>
                    </TabsList>

                    <TabsContent value="unidades" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Unidades contenidas</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <LpnUnidadesList unidades={unidadesActuales} />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="historial" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Línea de tiempo</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <LpnTimeline historial={historial} />
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}