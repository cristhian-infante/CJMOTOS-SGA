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
import {
    Edit, Eye, MoreHorizontal, Trash2, Power,
    PlusCircle, Car, PackagePlus
} from 'lucide-react';
import { Producto } from '../../../types/producto';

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
    const canRegisterVehicle = hasPerm('unidades-fisicas.create');
    const canCompletarFTecnica = hasPerm('ficha-tecnica.create');
    const canAdjustStock = hasPerm('ajustes-stock.create');
    const canViewDetail = hasPerm('productos.show');

    const producto = row.original;
    const estaActivo = !!producto.esta_activo;
    const esVehiculo = !!producto.es_vehiculo;
    const tieneEspecificaciones = !!producto.especificaciones;
    const confirm = useConfirmStore((state) => state.confirm);

    // ============================================================
    // EVALUACIÓN DE CONDICIONES COMPLEJAS DE RENDERIZADO INTERNO
    // ============================================================
    const showFichaTecnica = esVehiculo && canCompletarFTecnica;
    const showIngresarVehiculo = esVehiculo && canRegisterVehicle;
    const showAjustarStock = !esVehiculo && canAdjustStock;
    const showEliminar = canDelete && !estaActivo;

    // DETERMINAR SI TIENE AL MENOS UN PERMISO ACTIVO PARA ESTE REGISTRO
    const tieneAlgúnPermiso =
        showFichaTecnica ||
        showIngresarVehiculo ||
        showAjustarStock ||
        canViewDetail ||
        canUpdate ||
        canUpdateStatus ||
        showEliminar;

    // 🛑 CLÁUSULA DE GUARDIA: Si no tiene permisos válidos, oculta todo el componente.
    if (!tieneAlgúnPermiso) return null;

    const handleViewDetail = () => router.get(route('productos.show', { producto: producto.slug }));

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
            onConfirm: () => router.delete(route('productos.destroy', { producto: producto.id }), { preserveScroll: true }),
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

                {/* 1. Gestión de Ficha Técnica */}
                {showFichaTecnica && (
                    <DropdownMenuItem
                        onClick={() => router.get(route('productos.especificaciones.edit', producto.slug))}
                        className="gap-2.5 py-2 cursor-pointer"
                    >
                        {tieneEspecificaciones ? <Edit className="h-4 w-4" /> : <PlusCircle className="h-4 w-4 text-indigo-500" />}
                        <span className="text-sm">{tieneEspecificaciones ? 'Editar ficha técnica' : 'Completar ficha técnica'}</span>
                    </DropdownMenuItem>
                )}

                {/* 2. Inventario Dinámico */}
                {showIngresarVehiculo && (
                    <DropdownMenuItem
                        onClick={() => router.get(route('unidades-fisicas.create', { producto: producto.id }))}
                        className="gap-2.5 py-2 cursor-pointer text-emerald-600"
                        disabled={!estaActivo}
                    >
                        <Car className="h-4 w-4" /> <span className="text-sm">Ingresar Vehículo</span>
                    </DropdownMenuItem>
                )}

                {showAjustarStock && (
                    <DropdownMenuItem
                        onClick={() => router.get(route('ajustes-stock.create', { producto: producto.id }))}
                        className="gap-2.5 py-2 cursor-pointer text-sky-600"
                        disabled={!estaActivo}
                    >
                        <PackagePlus className="h-4 w-4" /> <span className="text-sm">Ajustar Stock</span>
                    </DropdownMenuItem>
                )}

                {(showFichaTecnica || showIngresarVehiculo || showAjustarStock) && <DropdownMenuSeparator />}

                {/* 3. Acciones Estándar */}
                {canViewDetail && (
                    <DropdownMenuItem onClick={handleViewDetail} className="gap-2.5 py-2 cursor-pointer">
                        <Eye className="h-4 w-4 text-blue-500" /> <span className="text-sm">Detalle Completo</span>
                    </DropdownMenuItem>
                )}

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