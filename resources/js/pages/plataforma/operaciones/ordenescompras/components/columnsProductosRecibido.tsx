import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { ProductoGeneral } from "../../../types/unidadesRecebidas";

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

export const columnsProductosGenerales = (): ColumnDef<ProductoGeneral>[] => [
    {
        accessorKey: 'codigo_sku',
        header: ({ column }) => <SortableHeader column={column} title="Código SKU" />,
        cell: ({ row }) => (
            <div className="font-mono text-xs sm:text-sm font-medium whitespace-nowrap">
                {row.original.codigo_sku || '—'}
            </div>
        ),
        enableSorting: true,
    },
    {
        accessorKey: 'codigo_barras',
        header: ({ column }) => <SortableHeader column={column} title="Código Barras" />,
        cell: ({ row }) => (
            <div className="font-mono text-xs sm:text-sm">
                {row.original.codigo_barras || '—'}
            </div>
        ),
        enableSorting: true,
    },
    {
        accessorKey: 'producto_nombre',
        header: ({ column }) => <SortableHeader column={column} title="Producto" />,
        cell: ({ row }) => (
            <div className="text-xs sm:text-sm">
                {row.original.producto_nombre || '—'}
            </div>
        ),
        enableSorting: true,
    },
    {
        accessorKey: 'lote_numero',
        header: ({ column }) => <SortableHeader column={column} title="Lote" />,
        cell: ({ row }) => (
            <div className="font-mono text-xs">
                {row.original.lote_numero || '—'}
            </div>
        ),
        enableSorting: true,
    },
    {
        accessorKey: 'cantidad_recibida',
        header: ({ column }) => <SortableHeader column={column} title="Cantidad Recibida" />,
        cell: ({ row }) => (
            <div className="text-center text-xs sm:text-sm">
                {row.original.cantidad_recibida}
            </div>
        ),
        enableSorting: true,
    },
    {
        accessorKey: 'cantidad_empaquetada',
        header: ({ column }) => <SortableHeader column={column} title="Empaquetado" />,
        cell: ({ row }) => (
            <div className="text-center">
                <span className={`px-2 py-1 rounded-full text-xs font-medium
                    ${row.original.cantidad_empaquetada === row.original.cantidad_recibida ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                `}>
                    {row.original.cantidad_empaquetada} / {row.original.cantidad_recibida}
                </span>
            </div>
        ),
        enableSorting: true,
    },
    {
        accessorKey: 'cantidad_pendiente',
        header: ({ column }) => <SortableHeader column={column} title="Pendiente" />,
        cell: ({ row }) => (
            <div className="text-center text-xs sm:text-sm font-medium">
                {row.original.cantidad_pendiente > 0 ? (
                    <span className="text-red-600">{row.original.cantidad_pendiente}</span>
                ) : (
                    <span className="text-green-600">0</span>
                )}
            </div>
        ),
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
];