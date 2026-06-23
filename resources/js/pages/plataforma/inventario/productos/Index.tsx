import { DataTable } from '@/components/data-table';
import { Button, buttonVariants } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { toast } from 'sonner';

import { Producto } from './types/producto-index';
import { productsColumns } from './components/datatable/columns/productsColumns';
import { usePerms } from './hooks/permission';

const breadCrumbs = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Inventario', href: '#' },
    { title: 'Productos', href: '/plataforma/inventario/productos' },
];

interface FlashProps {
    success?: string;
    error?: string;
}

interface Props {
    productos: Producto[];
    deletedCount: number;
}

export default function Index({ productos, deletedCount }: Props) {
    const { props } = usePage();
    const flash = props.flash as FlashProps;

    const {
        createProductos,
        viewTrashProductos,
    } = usePerms();

    useEffect(() => {
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);

        const timer = setTimeout(() => {
            router.reload({
                only: ['productos', 'deletedCount'],
            });
        }, 10);

        return () => clearTimeout(timer);
    }, [flash.success, flash.error]);

    const handleCreate = () => {
        router.visit(route('productos.create'));
    };

    const columns = useMemo(() => productsColumns(() => {}), []);

    return (
        <AppLayout breadcrumbs={breadCrumbs}>
            <Head title="Productos" />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">
                            Productos
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            Gestión de productos del sistema.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {viewTrashProductos && deletedCount > 0 && (
                            <Link
                                href={route('productos.trash')}
                                className={cn(
                                    buttonVariants({
                                        variant: 'outline',
                                        size: 'sm',
                                    }),
                                    'border-red-500/30 text-red-500 hover:bg-red-500/10',
                                )}
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Papelera ({deletedCount})
                            </Link>
                        )}

                        {createProductos && (
                            <Button
                                onClick={handleCreate}
                                className="h-9 gap-1.5"
                            >
                                <Plus size={16} />
                                Nuevo Producto
                            </Button>
                        )}
                    </div>
                </div>

                <DataTable
                    columns={columns}
                    data={productos}
                />
            </div>
        </AppLayout>
    );
}