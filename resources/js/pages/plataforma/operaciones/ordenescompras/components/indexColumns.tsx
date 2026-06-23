import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "date-fns";
import { ArrowUpDown, Calendar, User } from "lucide-react";
import { OrdenCompra } from "../types";
import { router } from "@inertiajs/react";
import { IndexAction } from "./indexAction";

const estados: Record<string, { label: string; color: string; bg: string }> = {
    'pendiente': { label: 'Pendiente', color: 'text-yellow-700', bg: 'bg-yellow-50 dark:bg-yellow-950/30' },
    'confirmado': { label: 'Confirmado', color: 'text-blue-700', bg: 'bg-blue-50 dark:bg-blue-950/30' },
    'en_transito': { label: 'En Tránsito', color: 'text-green-700', bg: 'bg-green-50 dark:bg-green-950/30' },
    'en_recepcion': { label: 'En Recepción', color: 'text-green-700', bg: 'bg-green-50 dark:bg-green-950/30' },
    'recibido_parcial': { label: 'Recibido Parcial', color: 'text-green-700', bg: 'bg-green-50 dark:bg-green-950/30' },
    'recibido': { label: 'Recibido', color: 'text-green-700', bg: 'bg-green-50 dark:bg-green-950/30' },
    'cancelado': { label: 'Cancelado', color: 'text-red-700', bg: 'bg-red-50 dark:bg-red-950/30' },
}
const estadoPago: Record<string, { label: string; color: string; bg: string }> = {
    'pendiente': { label: 'Pendiente', color: 'text-yellow-700', bg: 'bg-yellow-50 dark:bg-yellow-950/30' },
    'parcial': { label: 'Parcial', color: 'text-yellow-700', bg: 'bg-yellow-50 dark:bg-yellow-950/30' },
    'pagado': { label: 'Pagado', color: 'text-green-700', bg: 'bg-green-50 dark:bg-green-950/30' },
}

const SortableHeader = ({ column, children }: { column: any; children: React.ReactNode }) => {
    const sorted = column.getIsSorted();
    return (
        <div
            className="flex items-center gap-1 cursor-pointer select-none hover:text-zinc-900 dark:hover:text-zinc-100"
            onClick={() => column.toggleSorting()}
        >
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {children}
            </span>
            <span className="text-xs">
                {!sorted && ' ⬍'}
                {sorted === 'asc' && ' 🔼'}
                {sorted === 'desc' && ' 🔽'}
            </span>
        </div>
    );
};

export const indexColumns = (onPrintLabel?:(numero_orden:any)=>void, showOrdenesCompra?: boolean): ColumnDef<OrdenCompra>[] => [
    {
        id: 'numero_orden',
        accessorKey: 'numero_orden',
        header: ({ column }) => (
            <SortableHeader column={column}>
                Numero de Orden
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const { numero_orden, id } = row.original;
            return (
                <>
                    {showOrdenesCompra ? (
                        <span 
                            className="max-w-[100px] sm:max-w-[150px] md:max-w-[200px] truncate cursor-pointer text-blue-600 hover:text-blue-800 hover:underline"
                            onClick={() => router.get(route('ordenes-compras.show', { numero_orden }))}
                        >
                            {numero_orden}
                        </span>
                    ) : (
                        <span className="max-w-[100px] sm:max-w-[150px] md:max-w-[200px] truncate">
                            {numero_orden}
                        </span>
                    )}
                </>
            );
        },
    },
    {
        id:'proveedor',
        accessorKey:'proveedor.razon_social',
        header: ({ column }) => (
                <SortableHeader column={column}>
                    Proveedor
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const { proveedor } = row.original;
                return (
                    <span className="max-w-[100px] sm:max-w-[150px] md:max-w-[200px] truncate">
                        {proveedor?.razon_social}
                    </span>
                )
        },
    },
    {
        id: ' Sucursal Destino',
        accessorKey:'sucursal_destino',
        header: ({ column }) => (
            <SortableHeader column={column}>
                Sucursal Destino
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const { sucursal_destino } = row.original;
            return (
                <span className="max-w-[100px] sm:max-w-[150px] md:max-w-[200px] truncate">
                    {sucursal_destino?.nombre}
                </span>
            )
        },
    },
    {
        id: 'fecha_emision',
        accessorKey: 'fecha_emision',
        header: ({ column }) => (
            <SortableHeader column={column}>
                Fecha de Emision
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const { fecha_compra } = row.original;
            
            if (!fecha_compra) {
                return <span>-</span>;
            }
            
            const fechaEmision = formatDate(fecha_compra, 'dd/MM/yyyy hh:mm:ss a');
            return (
                <span className="max-w-[100px] sm:max-w-[150px] md:max-w-[200px] truncate">
                    {fechaEmision}
                </span>
            );
        },
    },
    {
        id: 'fecha_llegada_estimada',
        accessorKey: 'fecha_emision',
        header: ({ column }) => (
            <SortableHeader column={column}>
                FECHA RECEPCIÓN
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const { fecha_llegada_real } = row.original;
            
            if (!fecha_llegada_real) {
                return <span>-</span>;
            }
            
            const fechaRecepcion = formatDate(fecha_llegada_real, 'dd/MM/yyyy hh:mm:ss a');
            return (
                <span className="max-w-[100px] sm:max-w-[150px] md:max-w-[200px] truncate">
                    {fechaRecepcion}
                </span>
            );
        },
    },
    {
        id:'total_cantidad',
        accessorKey:'total_cantidad',
        header: ({ column }) => (
                <SortableHeader column={column}>
                    Cantidad de Unidades
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const { numero_orden } = row.original;
                const total_cantidad = row.original.detalles_compra?.reduce(
                    (total, detalle) => total + detalle.cantidad_pedida, 0
                ) || 0;
                return (
                    <div className="flex justify-center">
                        {showOrdenesCompra &&(
                        <span className="max-w-[100px] sm:max-w-[150px] md:max-w-[200px] truncate cursor-pointer text-blue-600 hover:text-blue-800 hover:underline"
                        onClick={() => router.get(route('ordenes-compras.showProducts',{orden:numero_orden}))}>
                            {total_cantidad} und
                        </span>
                        )}
                        {!showOrdenesCompra && (
                            <span className="max-w-[100px] sm:max-w-[150px] md:max-w-[200px] truncate">
                                {total_cantidad} und
                            </span>
                        )}
                    </div>
                )
        },
    },
    {
        id:'estado_orden',
        accessorKey:'estado_orden',
        header: ({ column }) => (
                <SortableHeader column={column}>
                    Estado
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const estado_orden  = row.original.estado;
                const config = estados[estado_orden] || { label: estado_orden, color: 'text-zinc-600', bg: 'bg-zinc-100 dark:bg-zinc-800' };
                return (
                    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", config.bg, config.color)}>
                        {estado_orden}
                    </span>
                )
        },
    },
    {
        id: 'registrado_por',
            header: ({ column }) => (
                <SortableHeader column={column}>
                    REGISTRADO POR
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const usuario = row.original.creado_por;
                const fecha = row.original.created_at;
                if (!fecha) return <span className="text-zinc-400 text-xs">—</span>;

                const date = new Date(fecha);
                const dateString = date.toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });

                return (
                    <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                            <User size={12} className="text-zinc-400" />
                            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                                @{usuario?.username || 'SISTEMA'}
                            </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-zinc-400">
                            <Calendar size={10} />
                            <span>{dateString}</span>
                        </div>
                    </div>
                );
            },
            enableGrouping: false,
    },
    {
            id: 'actualizado_por',
            header: ({ column }) => (
                <SortableHeader column={column}>
                    ACTUALIZADO POR
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const usuario = row.original.actualizado_por;
                const fecha = row.original.updated_at;
                if (!fecha) return <span className="text-zinc-400 text-xs">—</span>;

                const date = new Date(fecha);
                const dateString = date.toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });

                return (
                    <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                            <User size={12} className="text-zinc-400" />
                            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                                @{usuario?.username || 'SISTEMA'}
                            </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-zinc-400">
                            <Calendar size={10} />
                            <span>{dateString}</span>
                        </div>
                    </div>
                );
            },
            enableGrouping: false,
    },
    {
        id: 'actions',
        header: 'ACCIONES',
        cell: ({ row }) => (
            <div className="flex justify-end pr-2">
                <IndexAction row={row} />
            </div>
        ),
    },
];