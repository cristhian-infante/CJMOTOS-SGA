import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { LpnTrazabilidadItem } from './types/types';
import { LpnHistoryTable } from './components/body/LpnHistoryTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScanInputAuto } from './components/scanner/ScanInputAuto';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Logística y Almacén', href: '' },
    { title: 'Trazabilidad LPN', href: route('consultar-lpn.index') },
];

interface Props {
    trazabilidad: {
        data: LpnTrazabilidadItem[];
    };
}

export default function LpnTrazabilidadIndex({ trazabilidad }: Props) {
    const handleSearch = (codigo: string) => {
        if (!codigo.trim()) return;
        router.visit(`/logistica/consultar-lpn/${codigo.toUpperCase()}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Trazabilidad de LPNs" />
            <div className="flex flex-col gap-6 p-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Consultar LPN</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ScanInputAuto
                            onChange={() => { }}
                            onSubmit={handleSearch}
                            placeholder="Ingrese o escanee el código LPN"
                        />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Trazabilidad del LPN</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <LpnHistoryTable data={trazabilidad.data} />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}