import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { usePermission } from '@/hooks/usePermission';
import { useConfirmStore } from '@/stores/useConfirmStore';
import { router } from '@inertiajs/react';
import { DropdownMenuTrigger } from '@radix-ui/react-dropdown-menu';
import { Row } from '@tanstack/react-table';
import { Edit, ExternalLink, Eye, MoreHorizontal, Trash2, Unlock, UserX } from 'lucide-react';
import type { Proveedor } from '../types/proveedores';

export interface DataTableRowActionsProps {
    row: Row<Proveedor>;
    // Eliminamos onEdit si ya no usaremos un modal, o lo mantenemos si el Index lo requiere
    onEdit?: (proveedor: Proveedor) => void;
}

export const DataTableRowActions = ({ row }: DataTableRowActionsProps) => {
    const { hasPerm } = usePermission();
    const canUpdateStatus = hasPerm('proveedores.status');
    const canDelete = hasPerm('proveedores.delete');
    const canUpdate = hasPerm('proveedores.edit');
    const canView = hasPerm('proveedores.show');

    const proveedor = row.original;
    const estaActivo = !!proveedor.esta_activo;
    const razonSocial = `${proveedor.razon_social}`;

    const confirm = useConfirmStore((state) => state.confirm);

    const hasAnyActionPerm = canUpdateStatus || canUpdate || canDelete || canView;

    if (!hasAnyActionPerm) return null;

    // NUEVA FUNCIÓN DE REDIRECCIÓN
    const handleEditRedirect = () => {
        // Redirige a la ruta de edición definida en tu Web.php de Laravel
        router.get(route('proveedores.edit', { proveedor: proveedor.slug }));
    };

    const onDeactivate = () => {
        confirm({
            icon: 'info',
            title: estaActivo ? 'Inhabilitar proveedor' : 'Habilitar proveedor',
            message: `¿Estás seguro de ${estaActivo ? 'inhabilitar' : 'habilitar'} el proveedor ${razonSocial}?`,
            description: estaActivo
                ? 'Una vez inhabilitado el proveedor no podrá ser usada en productos'
                : 'Una vez habilitado el proveedor podrá ser usada en productos',
            type: estaActivo ? 'warning' : 'info',
            onConfirm: () => {
                router.patch(route('proveedores.status-update', { proveedor: proveedor.id }), {}, { preserveScroll: true });
            },
        });
    };

    const onDelete = () => {
        confirm({
            icon: 'warning',
            title: 'Eliminar proveedor',
            message: `¿Estás seguro de eliminar el proveedor ${razonSocial}?`,
            description: 'Una vez eliminado el proveedor, podrás recuperarla desde la papelera.',
            type: 'warning',
            onConfirm: () => {
                router.delete(route('proveedores.delete', { proveedor: proveedor.slug }), {
                    preserveScroll: true,
                });
            },
        });
    };

    const handleViewRedirect = () => {
        router.get(route('proveedores.show', { proveedor: proveedor.slug }));
    };

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0 text-zinc-400 hover:bg-zinc-800 hover:text-white">
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-64 border-zinc-800 bg-zinc-950 text-white shadow-2xl">
                <DropdownMenuLabel className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase">Gestión de Expediente</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-zinc-800" />
                {/**VISUALIZAR: Ver la ficha del proveedor */}
                {canView && (
                    <DropdownMenuItem onClick={handleViewRedirect} className="group cursor-pointer focus:bg-zinc-900">
                        <Eye className="mr-2 h-4 w-4 text-blue-400 transition-transform group-hover:scale-110" />
                        <div className="flex flex-col">
                            <span className="font-bold">Ver ficha del proveedor</span>
                            <span className="text-[9px] text-zinc-500 italic">Ver información del proveedor</span>
                        </div>
                    </DropdownMenuItem>
                )}

                {/* EDITAR: Ahora redirige a la nueva interfaz */}
                {canUpdate && (
                    <DropdownMenuItem onClick={handleEditRedirect} className="group cursor-pointer focus:bg-zinc-900" disabled={!estaActivo}>
                        <Edit className="mr-2 h-4 w-4 text-blue-400 transition-transform group-hover:scale-110" />
                        <div className="flex flex-col">
                            <span className="font-bold">Editar información completa</span>
                            <span className="text-[9px] text-zinc-500 italic">Abrir editor de alto rendimiento</span>
                            {!estaActivo && <span className="mt-1 text-[9px] font-bold text-rose-500">Requiere proveedor activo</span>}
                        </div>
                        <ExternalLink className="ml-auto h-3 w-3 text-zinc-600" />
                    </DropdownMenuItem>
                )}

                {canUpdateStatus && (
                    <DropdownMenuItem
                        onClick={onDeactivate}
                        className={`mt-1 cursor-pointer focus:bg-zinc-900 ${estaActivo ? 'text-orange-400' : 'text-emerald-400'}`}
                    >
                        {estaActivo ? (
                            <>
                                <UserX className="mr-2 h-4 w-4" />
                                <span className="font-medium">Dar de baja</span>
                            </>
                        ) : (
                            <>
                                <Unlock className="mr-2 h-4 w-4" />
                                <span className="font-medium">Reactivar proveedor</span>
                            </>
                        )}
                    </DropdownMenuItem>
                )}

                {canDelete && !estaActivo && (
                    <>
                        <DropdownMenuSeparator className="bg-zinc-800" />
                        <DropdownMenuItem onClick={onDelete} className="cursor-pointer text-rose-500 focus:bg-rose-500/10 focus:text-rose-500">
                            <Trash2 className="mr-2 h-4 w-4" />
                            <div className="flex flex-col">
                                <span className="font-bold">Mover a papelera</span>
                                <span className="text-[9px] opacity-70">Podrá ser recuperado posteriormente</span>
                            </div>
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
