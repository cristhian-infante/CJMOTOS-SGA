import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { Ubicaciones } from './types';
import { useEffect, useMemo } from 'react';
import { TrashColumns } from './components/database/columns/TrashColumns';
import { usePerms } from './hooks/permisos';
import { DataTable } from '@/components/data-table';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useConfirmStore } from '@/stores/useConfirmStore';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Logistica y Almacén', href: '#' },
    { title: 'Ubicaciones', href: route('ubicaciones.index') },
    { title: 'Ubicaciones eliminadas', href: route('ubicaciones.trash') },
];

interface Props {
    ubicaciones: Ubicaciones[];
}

interface FlashProps {
    success?: string;
    error?: string;
}

export default function UbicacionesTrash({ ubicaciones }: Props) {
    const perms = usePerms();
    const { flash } = usePage<{ flash: FlashProps }>().props;

    // 🔥 Mostrar mensajes flash del servidor
    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    const confirm = useConfirmStore((state) => state.confirm);

    // 🔥 Handlers para papelera - SIN toasts manuales
    const handleRestore = (ubicacion: Ubicaciones) => {
        confirm({
            icon: 'info',
            title: 'Restablecer ubicación',
            message: `¿Restablecer la ubicación ${ubicacion.codigo_barras}?`,
            description: 'Una vez restablecida la ubicación, podrá ser usada en productos',
            type: 'info',
            onConfirm: () => {
                router.patch(route('ubicaciones.restore', ubicacion.id), {}, {
                    preserveScroll: true,
                });
            },
        });
    };

    const handleForceDelete = (ubicacion: Ubicaciones) => {
        confirm({
            icon: 'error',
            title: 'Eliminar ubicación permanentemente',
            message: `¿Eliminar permanentemente la ubicación ${ubicacion.codigo_barras}?`,
            description: 'Esta acción no se puede deshacer.',
            type: 'error',
            onConfirm: () => {
                router.delete(route('ubicaciones.force-delete', ubicacion.id), {
                    preserveScroll: true,
                    // No pongas onSuccess ni onError aquí, deja que el flash del servidor se encargue
                });
            },
        });
    };

    const columns = useMemo(
        () => TrashColumns(handleRestore, handleForceDelete),
        [handleRestore, handleForceDelete]
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Ubicaciones eliminadas" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-3">
                            <Link
                                href={route('ubicaciones.index')}
                                className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Volver
                            </Link>
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Ubicaciones eliminadas</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            {ubicaciones.length} {ubicaciones.length === 1 ? 'ubicación eliminada' : 'ubicaciones eliminadas'}
                        </p>
                    </div>
                </div>

                <div className="mt-4">
                    <DataTable
                        data={ubicaciones}
                        columns={columns}
                        searchPlaceholder='Buscar ubicación eliminada...'
                    />
                </div>
            </div>
        </AppLayout>
    );
}