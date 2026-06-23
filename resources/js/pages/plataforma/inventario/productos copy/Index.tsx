import { DataTable } from '@/components/data-table';
import { Button, buttonVariants } from '@/components/ui/button'; // Importamos Button
import { usePermission } from '@/hooks/usePermission';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { FileUp, Plus, Trash2 } from 'lucide-react'; // Importamos Plus
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Producto } from './types/producto';
import { productsColumns } from './components/datatable/columns/productsColumns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import ImportProductosModal from './components/modals/ImportProductosModal';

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
    const { hasPerm } = usePermission();
    const createProducto = hasPerm('productos.create');
    const viewTrashProducto = hasPerm('productos.view-trash');
    const { props } = usePage();
    const flash = props.flash as unknown as FlashProps;

    // Estados para controlar el Dialog de forma externa
    const [selectedProducto, setSelectedProducto] = useState<Producto | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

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

    // Función para Editar (Pasa la categoría al Dialog)
    const handleEdit = (producto: Producto) => {
        setSelectedProducto(producto);
        setIsModalOpen(true);
    };

    // Función para Crear (Asegura que el formulario esté vacío)
    const handleCreate = () => {
        router.visit(route('productos.create'));
    };

    const columns = useMemo(() => productsColumns(handleEdit), []);

    const [isImportModalOpen, setIsImportModalOpen] = useState(false);

    return (
        <AppLayout breadcrumbs={breadCrumbs}>
            <Head title="Productos" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Productos</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Gestión de productos del sistema.</p>
                    </div>

                    <div className="flex flex-row items-center justify-center gap-3">
                        {viewTrashProducto && deletedCount > 0 && (
                            <Link
                                href={route('productos.trash')}
                                className={cn(
                                    buttonVariants({ variant: 'outline', size: 'sm' }),
                                    'border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-600',
                                )}
                            >
                                <Trash2 className="mr-2 h-4 w-4" /> Papelera ({deletedCount})
                            </Link>
                        )}

                        {/* Botón nativo para crear */}
                        {createProducto && (
                            <DropdownMenu modal={false}>
                                <DropdownMenuTrigger asChild>
                                    <Button className="h-9 gap-1.5 bg-blue-600 text-white hover:bg-blue-700">
                                        <Plus size={16} /> Productos
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48">
                                    <DropdownMenuItem onClick={handleCreate}>
                                        <Plus className="mr-2 h-4 w-4" /> Crear Producto
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setIsImportModalOpen(true)}>
                                        <FileUp className="mr-2 h-4 w-4" /> Importar Productos
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                </div>

                <div className="mt-4">
                    <DataTable data={productos} columns={columns} />
                </div>
            </div>
            <ImportProductosModal
                open={isImportModalOpen}
                onOpenChange={setIsImportModalOpen}
            />
        </AppLayout>
    );
}
