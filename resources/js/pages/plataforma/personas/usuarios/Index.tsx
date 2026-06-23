import { DataTable } from '@/components/data-table';
import { Button, buttonVariants } from '@/components/ui/button';
import { usePermission } from '@/hooks/usePermission';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Columns, Roles, Sucursal, Usuario } from './components/columns';
import { UsuarioSheet } from './components/usuarioSheet';

const breadCrumbs = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Personas', href: '#' },
    { title: 'Usuarios', href: '/plataforma/personas/usuarios' },
];

interface FlashProps {
    success?: string;
    error?: string;
}

interface Props {
    usuarios: Usuario[];
    sucursales: Sucursal[];
    roles: Roles[];
    deletedCount: number;
}

export default function Index({ usuarios, sucursales, roles, deletedCount }: Props) {
    const { hasPerm } = usePermission();
    const createUsuario = hasPerm('usuarios.create');
    const deleteUsuario = hasPerm('usuarios.delete');
    const viewTrashUsuario = hasPerm('usuarios.view-trash');
    const { props } = usePage();
    const flash = props.flash as unknown as FlashProps;
    const [selectedUsuario, setSelectedUsuario] = useState<Usuario | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        // 1. Mostrar Toasts
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);

        // 2. Unificar Reload y Limpieza con tipos seguros
        const timer = setTimeout(() => {
            if (typeof window !== 'undefined') {
                router.reload({
                    only: ['usuarios', 'sucursales', 'roles', 'deletedCount'],
                    //preserveScroll: true,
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

    const handleEdit = (usuario: Usuario) => {
        setSelectedUsuario(usuario);
        setIsModalOpen(true);
    };
    const columns = useMemo(() => Columns(handleEdit), []);
    return (
        <AppLayout breadcrumbs={breadCrumbs}>
            <Head title="Usuarios" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Usuarios</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Gestión de usuarios del sistema.</p>
                    </div>

                    <div className="flex flex-row items-center justify-center gap-3">
                        {viewTrashUsuario && deletedCount > 0 && (
                            <Link
                                href={route('usuarios.trash')}
                                className={cn(
                                    buttonVariants({ variant: 'outline', size: 'sm' }),
                                    'border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-600',
                                )}
                            >
                                <Trash2 className="mr-2 h-4 w-4" /> Papelera ({deletedCount})
                            </Link>
                        )}
                        {createUsuario && (
                            <Button
                                onClick={() => {
                                    setSelectedUsuario(null);
                                    setIsModalOpen(true);
                                }}
                                size="sm"
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                <Plus className="mr-2 h-4 w-4" /> Nuevo Usuario
                            </Button>
                        )}

                        <UsuarioSheet open={isModalOpen} setOpen={setIsModalOpen} usuario={selectedUsuario} sucursales={sucursales} roles={roles} />
                    </div>
                </div>
                <div className="mt-4">
                    <DataTable data={usuarios} columns={columns} />
                </div>
            </div>
        </AppLayout>
    );
}
