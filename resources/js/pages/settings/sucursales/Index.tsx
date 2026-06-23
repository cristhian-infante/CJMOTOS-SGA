import { DataTable } from '@/components/data-table';
import { Button, buttonVariants } from '@/components/ui/button';
import { usePermission } from '@/hooks/usePermission';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Columns } from './components/columns';
import { SucursalSheet } from './components/SucursalSheet';
import { SucursalCards } from './components/cards'; // Importar las cards
import { SucursalStatsCards } from './components/cards-stats'; // Opcional: stats
import { Sucursal } from './types';

const breadCrumbs = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Ajustes', href: '#' },
    { title: 'Sucursales', href: '/settings/sucursales' },
];

interface FlashProps {
    success?: string;
    error?: string;
}

interface Props {
    sucursales: Sucursal[];
    deletedCount: number;
}

export default function Index({ sucursales, deletedCount }: Props) {
    const { hasPerm } = usePermission();
    const createSucursal = hasPerm('sucursales.create');
    const viewTrashSucursal = hasPerm('sucursales.view-trash');
    const { props } = usePage();
    const flash = props.flash as unknown as FlashProps;
    const [selectedSucursal, setSelectedSucursal] = useState<Sucursal | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Calcular estadísticas para las cards
    const totalUsuarios = sucursales.reduce((total, suc) => total + (suc.users_count || 0), 0);
    const sucursalesActivas = sucursales.filter(suc => suc.esta_activo).length;
    const sucursalPrincipal = sucursales.find(suc => suc.es_principal)?.nombre || 'No definida';

    useEffect(() => {
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);

        const timer = setTimeout(() => {
            if (typeof window !== 'undefined') {
                router.reload({
                    only: ['sucursales', 'deletedCount'],
                    preserveScroll: true,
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

    const handleEdit = (sucursal: Sucursal) => {
        setSelectedSucursal(sucursal);
        setIsModalOpen(true);
    };
    
    const columns = useMemo(() => Columns(handleEdit), []);

    return (
        <AppLayout breadcrumbs={breadCrumbs}>
            <Head title="Sucursales" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Sucursales</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Gestión de sedes de la empresa.</p>
                    </div>

                    <div className="flex flex-row items-center justify-center gap-3">
                        {viewTrashSucursal && deletedCount > 0 && (
                            <Link
                                href={route('sucursales.trash')}
                                className={cn(
                                    buttonVariants({ variant: 'outline', size: 'sm' }),
                                    'border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-600',
                                )}
                            >
                                <Trash2 className="mr-2 h-4 w-4" /> Papelera ({deletedCount})
                            </Link>
                        )}
                        {createSucursal && (
                            <Button
                                onClick={() => {
                                    setSelectedSucursal(null);
                                    setIsModalOpen(true);
                                }}
                                size="sm"
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                <Plus className="mr-2 h-4 w-4" /> Nueva Sucursal
                            </Button>
                        )}

                        <SucursalSheet open={isModalOpen} setOpen={setIsModalOpen} sucursal={selectedSucursal} />
                    </div>
                </div>

                {/* Cards de estadísticas generales (opcional) */}
                <SucursalStatsCards 
                    totalSucursales={sucursales.length}
                    totalUsuarios={totalUsuarios}
                    sucursalesActivas={sucursalesActivas}
                    sucursalPrincipal={sucursalPrincipal}
                />

                {/* Cards con usuarios por sucursal */}
                <div className="mt-4">
                    <h3 className="text-lg font-semibold mb-3">Usuarios por Sucursal</h3>
                    <SucursalCards sucursales={sucursales} />
                </div>

                {/* Tabla de sucursales */}
                <div className="mt-4">
                    <DataTable data={sucursales} columns={columns} />
                </div>
            </div>
        </AppLayout>
    );
}