import { DataTable } from '@/components/data-table';
import { Button, buttonVariants } from '@/components/ui/button'; // Importamos Button
import { usePermission } from '@/hooks/usePermission';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react'; // Importamos Plus
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Clientes, Columns } from './components/columns';
import { ClienteSheet } from './components/clienteSheet';

const breadCrumbs = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Personas', href: '#' },
    { title: 'Clientes', href: '/plataforma/personas/clientes' },
];

interface FlashProps {
    success?: string;
    error?: string;
}

interface Props {
    clientes: Clientes[];
    deletedCount: number;
}

export default function Index({ clientes, deletedCount }: Props) {
    const { hasPerm } = usePermission();
    const createCliente = hasPerm('clientes.create');
    const viewTrashCliente = hasPerm('clientes.view-trash');
    const { props } = usePage();
    const flash = props.flash as unknown as FlashProps;

    // Estados para controlar el Dialog de forma externa
    const [selectedCliente, setSelectedCliente] = useState<Clientes | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);

        const timer = setTimeout(() => {
            if (typeof window !== 'undefined') {
                router.reload({
                    only: ['clientes', 'deletedCount'],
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
    const handleEdit = (cliente: Clientes) => {
        setSelectedCliente(cliente);
        setIsModalOpen(true);
    };

    // Función para Crear (Asegura que el formulario esté vacío)
    const handleCreate = () => {
        setSelectedCliente(null);
        setIsModalOpen(true);
    };

    const columns = useMemo(() => Columns(handleEdit), []);

    return (
        <AppLayout breadcrumbs={breadCrumbs}>
            <Head title="Clientes" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Clientes</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Gestión de clientes del sistema.</p>
                    </div>

                    <div className="flex flex-row items-center justify-center gap-3">
                        {viewTrashCliente && deletedCount > 0 && (
                            <Link
                                href={route('clientes.trash')}
                                className={cn(
                                    buttonVariants({ variant: 'outline', size: 'sm' }),
                                    'border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-600',
                                )}
                            >
                                <Trash2 className="mr-2 h-4 w-4" /> Papelera ({deletedCount})
                            </Link>
                        )}

                        {/* Botón nativo para crear */}
                        {createCliente && (
                            <Button
                                onClick={handleCreate}
                                className="h-9 gap-1.5 bg-blue-600 font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
                            >
                                <Plus size={16} className="stroke-[2.5]" />
                                Nuevo cliente
                            </Button>
                        )}
                    </div>
                </div>

                <div className="mt-4">
                    <DataTable data={clientes} columns={columns} searchPlaceholder="Buscar clientes..." />
                </div>
            </div>

            {/* Renderizamos el Dialog inyectándole los estados controlados */}
            <ClienteSheet
                open={isModalOpen}
                setOpen={setIsModalOpen}
                cliente={selectedCliente}
            />
        </AppLayout>
    );
}
