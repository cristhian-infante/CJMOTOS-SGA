import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { Vehiculo } from "../../../types/unidadesRecebidas";

// Componente para header con ordenamiento
const SortableHeader = ({ column, title }: { column: any; title: string }) => {
    return (
        <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="hover:bg-primary/10 hover:text-primary font-semibold whitespace-nowrap p-0 h-8"
            size="sm"
        >
            {title}
            <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
    );
};

export const columnsUnidadesRecebidas = (): ColumnDef<Vehiculo>[] => [
    {
        accessorKey: 'nro_serie_chasis',
        header: ({ column }) => <SortableHeader column={column} title="N° Serie / Chasis" />,
        cell: ({ row }) => (
            <div className="font-mono text-xs sm:text-sm font-medium whitespace-nowrap">
                {row.original.nro_serie_chasis || '—'}
            </div>
        ),
        enableSorting: true,
    },
    {
        accessorKey: 'nro_motor',
        header: ({ column }) => <SortableHeader column={column} title="N° Motor" />,
        cell: ({ row }) => (
            <div className="font-mono text-xs sm:text-sm">
                {row.original.nro_motor || '—'}
            </div>
        ),
        enableSorting: true,
    },
    {
        accessorKey: 'color_nombre',
        header: ({ column }) => <SortableHeader column={column} title="Color" />,
        cell: ({ row }) => (
            <div className="capitalize text-xs sm:text-sm">
                {row.original.color_nombre || '—'}
            </div>
        ),
        enableSorting: true,
    },
    {
        accessorKey: 'producto.nombre',
        header: ({ column }) => <SortableHeader column={column} title="Producto" />,
        cell: ({ row }) =>
            <div className="text-xs sm:text-sm">
                {row.original.producto.nombre || '—'}
            </div>
        ,
        enableSorting: true,
    },
    {
        accessorKey: 'lote.numero_lote',
        header: ({ column }) => <SortableHeader column={column} title="Lote" />,
        cell: ({ row }) => {

            return (
                <div className="font-mono text-xs">
                    {row.original.lote?.numero_lote || 'Sin lote'}
                </div>
            );
        },
        enableSorting: true,
    },
    {
        accessorKey: 'empaquetado',
        header: ({ column }) => <SortableHeader column={column} title="Estado LPN" />,
        cell: ({ row }) => (
            <div className="whitespace-nowrap text-xs sm:text-sm">
                {row.original.empaquetado ? (
                    <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                        {row.original.lpn_codigo || 'Empaquetado'}
                    </span>
                ) : (
                    <span className="px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
                        Pendiente
                    </span>
                )}
            </div>
        ),
        enableSorting: true,
    },
    {
        accessorKey: 'estado_stock',
        header: ({ column }) => <SortableHeader column={column} title="Estado Stock" />,
        cell: ({ row }) => (
            <div className="flex justify-center min-w-[80px]">
                <span className={`px-2 py-1 rounded-full text-xs font-medium
                    ${row.original.estado_stock === 'disponible' ? 'bg-green-100 text-green-800' : ''}
                    ${row.original.estado_stock === 'vendido' ? 'bg-blue-100 text-blue-800' : ''}
                    ${row.original.estado_stock === 'reservado' ? 'bg-orange-100 text-orange-800' : ''}
                `}>
                    {row.original.estado_stock || '—'}
                </span>
            </div>
        ),
        enableSorting: true,
    },
];