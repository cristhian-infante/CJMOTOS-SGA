import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { usePermission } from '@/hooks/usePermission';
import { useConfirmStore } from '@/stores/useConfirmStore';
import { router } from '@inertiajs/react';
import { DropdownMenuTrigger } from '@radix-ui/react-dropdown-menu';
import { Row } from '@tanstack/react-table';
import { Edit, MoreHorizontal, Trash2, Unlock, UserX } from 'lucide-react';
import { useState } from 'react';
import { Categorias } from './Columns';

export interface DataTableRowActionsProps {
    row: Row<Categorias>;
    onEdit: (categoria: Categorias) => void;
}

export const DataTableRowActions = ({ row, onEdit }: DataTableRowActionsProps) => {
    const { hasPerm } = usePermission();
    const canUpdateStatus = hasPerm('categorias.status');
    const canDelete = hasPerm('categorias.delete');
    const canUpdate = hasPerm('categorias.edit');

    const categoria = row.original;
    const estaActivo = !!categoria.esta_activo;
    const nombreCompleto = `${categoria.nombre}`;

    const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
    const confirm = useConfirmStore((state) => state.confirm);

    // Verificar si tiene al menos un permiso de acción
    const hasAnyActionPerm = canUpdateStatus || canUpdate || canDelete;

    // Si no tiene ningún permiso, no renderizar nada
    if (!hasAnyActionPerm) return null;

    const onDeactivate = () => {
        confirm({
            icon: 'info',
            title: estaActivo ? 'Inhabilitar categoria' : 'Habilitar categoria',
            message: `¿Estás seguro de ${estaActivo ? 'inhabilitar' : 'habilitar'} la categoria ${nombreCompleto}?`,
            description: estaActivo
                ? 'Una vez inhabilitado la categoria no podrá ser usada en productos'
                : 'Una vez habilitado la categoria podrá ser usada en productos',
            type: estaActivo ? 'warning' : 'info',
            onConfirm: () => {
                router.patch(route('categorias.status-update', { categoria: categoria.id }), {}, { preserveScroll: true });
            },
        });
    };

    const onDelete = () => {
        confirm({
            icon: 'warning',
            title: 'Eliminar categoria',
            message: `¿Estás seguro de eliminar la categoria ${nombreCompleto}?`,
            description: 'Una vez eliminada la categoria, podrás recuperarla desde la papelera.',
            type: 'warning',
            onConfirm: () => {
                router.delete(route('categorias.delete', { categoria: categoria.id }), {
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
                    <DropdownMenuLabel className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
                        Acciones de Categoria
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-zinc-800" />

                    {/* Editar categoria */}
                    {canUpdate && (
                        <DropdownMenuItem onClick={() => onEdit(categoria)} className="cursor-pointer focus:bg-zinc-900" disabled={!estaActivo}>
                            <Edit className="mr-2 h-4 w-4 text-emerald-400" />
                            <div className="flex flex-col">
                                <span>Editar categoria</span>
                                {!estaActivo && <span className="text-[9px] text-zinc-500">No se puede editar categoria inactiva</span>}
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
                                    <span>Reactivar categoria</span>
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
                                    <span>Eliminar categoria</span>
                                    <span className="text-[9px] text-zinc-500">Podra ser recuperada desde la papelera de categorias</span>
                                </div>
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
};
