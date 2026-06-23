import { DataTable } from '@/components/data-table';
import { usePermission } from '@/hooks/usePermission';
import AppLayout from '@/layouts/app-layout';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { Producto } from './types/producto-index';
import { productsColumnsTrash } from './components/datatable/columns/productsColumnsTrash';

const breadCrumbs = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Inventario', href: '#' },
    { title: 'Productos', href: '/inventario/productos' },
    { title: 'Papelera', href: '#' },
];

interface FlashProps {
    success?: string;
    error?: string;
}

interface Props {
    productos: Producto[];
}

export default function Index({ productos }: Props) {
    const { hasPerm } = usePermission();
    const { props } = usePage();
    const flash = props.flash as unknown as FlashProps;

    useEffect(() => {
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);

        const timer = setTimeout(() => {
            if (typeof window !== 'undefined') {
                router.reload({
                    only: ['productos', 'deletedCount'],
                    onSuccess: () => {
                        if (flash.success || flash.error) {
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

    const columns = useMemo(() => productsColumnsTrash(() => { }), []);

    return (
        <AppLayout breadcrumbs={breadCrumbs}>
            <Head title="Productos Eliminados" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Productos Eliminados</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Aquí puedes ver y gestionar los productos eliminados del sistema.</p>
                    </div>

                    <div className="flex flex-row items-center justify-center gap-3"></div>
                </div>

                <div className="mt-4">
                    <DataTable data={productos} columns={columns} />
                </div>
            </div>
        </AppLayout>
    );
}
