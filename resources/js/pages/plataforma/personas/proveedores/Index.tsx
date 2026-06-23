import { DataTable } from '@/components/data-table';
import { buttonVariants } from '@/components/ui/button'; // Importamos Button
import { usePermission } from '@/hooks/usePermission';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react'; // Importamos Plus
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Columns, Proveedor } from './components/Columns';

const breadCrumbs = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Personas', href: '#' },
    { title: 'Proveedores', href: 'personas/proveedores' },
];

interface FlashProps {
    success?: string;
    error?: string;
}

interface Props {
    proveedores: Proveedor[];
    deletedCount: number;
}

export default function Index({ proveedores, deletedCount }: Props) {
    const { hasPerm } = usePermission();
    const createProveedor = hasPerm('proveedores.create');
    const viewTrashProveedor = hasPerm('proveedores.view-trash');
    const { props } = usePage();
    const flash = props.flash as unknown as FlashProps;

    // Estados para controlar el Dialog de forma externa
    const [selectedProveedor, setSelectedProveedor] = useState<Proveedor | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);

        const timer = setTimeout(() => {
            if (typeof window !== 'undefined') {
                router.reload({
                    only: ['proveedores', 'deletedCount'],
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
    const handleEdit = (marcas: Proveedor) => {
        setSelectedProveedor(marcas);
        setIsModalOpen(true);
    };

    // Función para Crear (Asegura que el formulario esté vacío)
    const handleCreate = () => {
        setSelectedProveedor(null);
        setIsModalOpen(true);
    };

    const columns = useMemo(() => Columns(handleEdit), []);

    return (
        <AppLayout breadcrumbs={breadCrumbs}>
            <Head title="Proveedores" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Proveedores</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Gestión de proveedores.</p>
                    </div>

                    <div className="flex flex-row items-center justify-center gap-3">
                        {viewTrashProveedor && deletedCount > 0 && (
                            <Link
                                href={route('proveedores.trash')}
                                className={cn(
                                    buttonVariants({ variant: 'outline', size: 'sm' }),
                                    'border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-600',
                                )}
                            >
                                <Trash2 className="mr-2 h-4 w-4" /> Papelera ({deletedCount})
                            </Link>
                        )}

                        {/* Botón nativo para crear */}
                        {createProveedor && (
                            <Link
                                href={route('proveedores.create')}
                                className={cn(
                                    buttonVariants({ variant: 'outline', size: 'sm' }),
                                    'border-blue-500/30 text-blue-500 hover:bg-blue-500/10 hover:text-blue-600',
                                )}
                            >
                                <Plus size={16} className="stroke-[2.5]" />
                                Nuevo proveedor
                            </Link>
                        )}
                    </div>
                </div>

                <div className="mt-4">
                    <DataTable data={proveedores} columns={columns} />
                </div>
            </div>
        </AppLayout>
    );
}
