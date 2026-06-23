import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { UnidadesFisicas } from './types/unidades-fisicas';
import { useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { ColumnsUnidadesFisicas } from './components/columns';
import { StatsCards } from './components/StatsCards';
import { SucursalesStats } from './components/SucursalesStats';
import { UnidadesTable } from './components/UnidadesTable';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Inventario', href: '#' },
    { title: 'Unidades Físicas', href: route('unidades-fisicas.index') },
];

interface Props {
    unidades_fisicas: UnidadesFisicas[];
    stats: {
        total: number;
        disponibles: number;
        vendidas: number;
        en_transito: number;
        separadas: number;
        defectuosas: number;
    };
    unidades_por_sucursal: Record<string, number>;
}

export default function IndexUnidadesFisicas({ unidades_fisicas, stats, unidades_por_sucursal }: Props) {
    const { flash } = usePage().props as { flash?: { success?: string; error?: string } };

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    const columns = useMemo(() => ColumnsUnidadesFisicas(), []);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Unidades Físicas" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-6">
                {/* Header */}
                <div className="flex flex-col gap-2">
                    <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                        Unidades Físicas
                    </h1>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        Gestión de inventario por unidad física (VIN/Chasis)
                    </p>
                </div>

                {/* Stats Cards */}
                <StatsCards stats={stats} />

                {/* Unidades por Sucursal */}
                <SucursalesStats unidades_por_sucursal={unidades_por_sucursal} />

                {/* Tabla de Unidades */}
                <UnidadesTable unidades_fisicas={unidades_fisicas} columns={columns} />
            </div>
        </AppLayout>
    );
}