import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { GuiasRemision } from './type';
import { useMemo } from 'react';
import { ColumnsGuiasRemision } from './components/columnsGuiasRemision';
import { DataTable } from '@/components/data-table';
import { ExpandedContent } from './components/ExpandedContent';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Operaciones', href: '#' },
    { title: 'Guias de Remisión', href: route('guias-remision.index') },
];

interface Props {
    guias_remision: GuiasRemision[];
}

export default function IndexGuiasRemision({ guias_remision }: Props) {
    const colums = useMemo(() => ColumnsGuiasRemision(), []);
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestión de Guías de Remisión" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Guías de Remisión</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Gestión de guías de remisión del sistema.</p>
                    </div>
                </div>
                <div className="h-full flex-1 overflow-hidden">
                    <DataTable
                        columns={colums}
                        data={guias_remision}
                        searchPlaceholder="Buscar guías de remisión..."
                        renderSubComponent={({ row }) => <ExpandedContent guia={row.original} />}
                    />
                </div>
            </div>
            
        </AppLayout>
    );
}