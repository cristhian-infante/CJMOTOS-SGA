import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { usePermission } from '@/hooks/usePermission';
import { useConfirmStore } from '@/stores/useConfirmStore';
import { router } from '@inertiajs/react';
import { DropdownMenuTrigger } from '@radix-ui/react-dropdown-menu';
import { Row } from '@tanstack/react-table';
import { Edit, MoreHorizontal, Trash2, Unlock, UserX } from 'lucide-react';
import { useState } from 'react';
import type { Marcas } from './Columns';

export interface DataTableRowActionsProps {
    row: Row<Marcas>;
    onEdit: (marca: Marcas) => void;
}

export const DataTableRowActions = ({ row, onEdit }: DataTableRowActionsProps) => {
    const { hasPerm } = usePermission();
    const canUpdateStatus = hasPerm('marcas.status');
    const canDelete = hasPerm('marcas.delete');
    const canUpdate = hasPerm('marcas.edit');

    const marca = row.original;
    const estaActivo = !!marca.esta_activo;
    const nombreCompleto = `${marca.nombre}`;

    const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
    const confirm = useConfirmStore((state) => state.confirm);

    // Verificar si tiene al menos un permiso de acción
    const hasAnyActionPerm = canUpdateStatus || canUpdate || canDelete;

    // Si no tiene ningún permiso, no renderizar nada
    if (!hasAnyActionPerm) return null;

    const onDeactivate = () => {
        confirm({
            icon: 'info',
            title: estaActivo ? 'Inhabilitar marca' : 'Habilitar marca',
            message: `¿Estás seguro de ${estaActivo ? 'inhabilitar' : 'habilitar'} la marca ${nombreCompleto}?`,
            description: estaActivo
                ? 'Una vez inhabilitado la marca no podrá ser usada en productos'
                : 'Una vez habilitado la marca podrá ser usada en productos',
            type: estaActivo ? 'warning' : 'info',
            onConfirm: () => {
                router.patch(route('marcas.status-update', { marca: marca.id }), {}, { preserveScroll: true });
            },
        });
    };

    const onDelete = () => {
        confirm({
            icon: 'warning',
            title: 'Eliminar marca',
            message: `¿Estás seguro de eliminar la marca ${nombreCompleto}?`,
            description: 'Una vez eliminada la marca, podrás recuperarla desde la papelera.',
            type: 'warning',
            onConfirm: () => {
                router.delete(route('marcas.delete', { marca: marca.id }), {
                    preserveScroll: true,
                });
            },
        });
    };

    return (
        <>
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0 text-zinc-400 hover:bg-zinc-800 hover:text-white">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-56 border-zinc-800 bg-zinc-950 text-white shadow-2xl">
                    <DropdownMenuLabel className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase">Acciones de Marca</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-zinc-800" />

                    {/* Editar marca */}
                    {canUpdate && (
                        <DropdownMenuItem onClick={() => onEdit(marca)} className="cursor-pointer focus:bg-zinc-900" disabled={!estaActivo}>
                            <Edit className="mr-2 h-4 w-4 text-emerald-400" />
                            <div className="flex flex-col">
                                <span>Editar marca</span>
                                {!estaActivo && <span className="text-[9px] text-zinc-500">No se puede editar marca inactiva</span>}
                            </div>
                        </DropdownMenuItem>
                    )}

                    {/* Activar/Desactivar */}
                    {canUpdateStatus && (
                        <DropdownMenuItem
                            onClick={onDeactivate}
                            className={`cursor-pointer focus:bg-zinc-900 ${estaActivo ? 'text-orange-400' : 'text-emerald-400'}`}
                        >
                            {estaActivo ? (
                                <>
                                    <UserX className="mr-2 h-4 w-4" />
                                    <span>Dar de baja</span>
                                </>
                            ) : (
                                <>
                                    <Unlock className="mr-2 h-4 w-4" />
                                    <span>Reactivar marca</span>
                                </>
                            )}
                        </DropdownMenuItem>
                    )}

                    {/* Eliminar categoria - Solo visible si tiene permiso y la categoria está inactiva */}
                    {canDelete && !estaActivo && (
                        <>
                            <DropdownMenuSeparator className="bg-zinc-800" />
                            <DropdownMenuItem onClick={onDelete} className="cursor-pointer text-rose-500 focus:bg-rose-500/10 focus:text-rose-500">
                                <Trash2 className="mr-2 h-4 w-4" />
                                <div className="flex flex-col">
                                    <span>Eliminar marca</span>
                                    <span className="text-[9px] text-zinc-500">Podra ser recuperada desde la papelera de marcas</span>
                                </div>
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
};
