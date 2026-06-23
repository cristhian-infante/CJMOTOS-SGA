import { DataTable } from '@/components/data-table';
import { usePermission } from '@/hooks/usePermission';
import AppLayout from '@/layouts/app-layout';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ColumnsTrash, Sucursal } from './components/columnsTrash';

const breadCrumbs = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Ajustes', href: '#' },
    { title: 'Sucursales', href: '/settings/sucursales' },
    { title: 'Papelera', href: '/settings/sucursales/Trash' },
];

interface FlashProps {
    success?: string;
    error?: string;
}

interface Props {
    sucursales: Sucursal[];
    deletedCount?: number;
}

export default function Index({ sucursales, deletedCount }: Props) {
    const { hasPerm } = usePermission();
    const createSucursal = hasPerm('sucursales.create');
    const deleteSucursal = hasPerm('sucursales.delete');
    const viewTrashSucursal = hasPerm('sucursales.view-trash');
    const { props } = usePage();
    const flash = props.flash as unknown as FlashProps;
    const [selectedSucursal, setSelectedSucursal] = useState<Sucursal | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        // 1. Mostrar Toasts
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);

        // 2. Unificar Reload y Limpieza con tipos seguros
        const timer = setTimeout(() => {
            if (typeof window !== 'undefined') {
                router.reload({
                    only: ['sucursales', 'deletedCount'],
                    preserveScroll: true,
                    onSuccess: () => {
                        if (flash.success || flash.error) {
                            // Usamos visit con replace: true para satisfacer a TypeScript
                            router.visit(window.location.href, {
                                method: 'get',
                                replace: true,
                                preserveState: true,
                                preserveScroll: true,
                                only: [],
                            });
                        }
                    },
                });
            }
        }, 10);

        return () => clearTimeout(timer);
    }, [flash.success, flash.error]);

    const handleEdit = (sucursal: Sucursal) => {
        setSelectedSucursal(sucursal);
        setIsModalOpen(true);
    };
    const columns = useMemo(() => ColumnsTrash(handleEdit), []);
    return (
        <AppLayout breadcrumbs={breadCrumbs}>
            <Head title="Sucursales" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Papelera de Sucursales</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Registro histórico de sedes eliminadas.</p>
                    </div>

                    <div className="flex flex-row items-center justify-center gap-3"></div>
                </div>
                <div className="mt-4">
                    <DataTable data={sucursales} columns={columns} />
                </div>
            </div>
        </AppLayout>
    );
}
