import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { usePermission } from '@/hooks/usePermission';
import { useConfirmStore } from '@/stores/useConfirmStore';
import { router } from '@inertiajs/react';
import { Row } from '@tanstack/react-table';
import { Edit, MoreHorizontal, Trash2, Power } from 'lucide-react';
import { Producto } from '../../../types/producto-index';

export interface DataTableRowActionsProps {
    row: Row<Producto>;
    onEdit: (producto: Producto) => void;
}

export const ProductsAction = ({ row, onEdit }: DataTableRowActionsProps) => {
    const { hasPerm } = usePermission();

    // Definición de permisos
    const canUpdateStatus = hasPerm('productos.status');
    const canDelete = hasPerm('productos.delete');
    const canUpdate = hasPerm('productos.edit');

    const producto = row.original;
    const estaActivo = !!producto.esta_activo;
    const confirm = useConfirmStore((state) => state.confirm);

    const showEliminar = canDelete && !estaActivo;
    const tieneAlgúnPermiso = canUpdate || canUpdateStatus || showEliminar;

    if (!tieneAlgúnPermiso) return null;

    const onDeactivate = () => {
        confirm({
            icon: estaActivo ? 'warning' : 'info',
            title: estaActivo ? 'Inhabilitar producto' : 'Reactivar producto',
            message: `¿Estás seguro de ${estaActivo ? 'inhabilitar' : 'reactivar'} "${producto.nombre}"?`,
            onConfirm: () => router.patch(route('productos.status-update', { producto: producto.id }), {}, { preserveScroll: true }),
        });
    };

    const onDelete = () => {
        confirm({
            icon: 'danger',
            title: 'Eliminar producto',
            message: `¿Eliminar permanentemente "${producto.nombre}"?`,
            type: 'danger',
            onConfirm: () => router.delete(route('productos.delete', { producto: producto.id }), { preserveScroll: true }),
        });
    };

    const handleEditProduct = () => router.get(route('productos.edit-product', { producto: producto.slug }));

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0 text-zinc-500">
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="text-[10px] uppercase text-zinc-400">Opciones</DropdownMenuLabel>
                <DropdownMenuSeparator />

                {canUpdate && (
                    <DropdownMenuItem onClick={handleEditProduct} className="gap-2.5 py-2 cursor-pointer" disabled={!estaActivo}>
                        <Edit className="h-4 w-4" /> <span className="text-sm">Editar Producto</span>
                    </DropdownMenuItem>
                )}

                {canUpdateStatus && (
                    <DropdownMenuItem onClick={onDeactivate} className={`gap-2.5 py-2 cursor-pointer ${estaActivo ? 'text-orange-600' : 'text-emerald-600'}`}>
                        <Power className="h-4 w-4" />
                        <span className="text-sm">{estaActivo ? 'Dar de baja' : 'Reactivar'}</span>
                    </DropdownMenuItem>
                )}

                {showEliminar && (
                    <DropdownMenuItem onClick={onDelete} className="gap-2.5 py-2 cursor-pointer text-rose-600">
                        <Trash2 className="h-4 w-4" /> <span className="text-sm">Eliminar registro</span>
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};