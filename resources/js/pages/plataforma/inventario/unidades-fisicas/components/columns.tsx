import { ColumnDef } from "@tanstack/react-table";
import { UnidadesFisicas } from "../types/unidades-fisicas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, Package, MapPin, Calendar, DollarSign } from "lucide-react";

// Helper para formatear fechas
const formatDate = (date: string | null) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('es-PE', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

// Helper para obtener el color del estado
const getEstadoBadgeVariant = (estado: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
        disponible: 'default',
        vendido: 'secondary',
        en_transito: 'outline',
        separado: 'secondary',
        defectuoso: 'destructive',
    };
    return variants[estado] || 'secondary';
};

const getEstadoText = (estado: string) => {
    const texts: Record<string, string> = {
        disponible: 'Disponible',
        vendido: 'Vendido',
        en_transito: 'En Tránsito',
        separado: 'Separado',
        defectuoso: 'Defectuoso',
        pendiente: 'Pendiente',
        en_recepcion: 'En Recepción',
        faltante: 'Faltante',
        cancelado: 'Cancelado',
        liberado: 'Liberado',
    };
    return texts[estado] || estado;
};

// Helper para obtener sucursal de forma segura
const getSucursalNombre = (unidad: UnidadesFisicas): string => {
    // Prioridad 1: LPN actual
    if (unidad.lpn_contenidos && unidad.lpn_contenidos.length > 0) {
        const lpn = unidad.lpn_contenidos[0]?.contenedor_lpn;
        if (lpn?.sucursal?.nombre) {
            return lpn.sucursal.nombre;
        }
        if (lpn?.estado === 'EN_TRANSITO') {
            return '🚚 En Tránsito';
        }
    }
    // Prioridad 2: Orden de compra (stock inicial)
    if (unidad.orden_compra?.sucursal_destino?.nombre) {
        return unidad.orden_compra.sucursal_destino.nombre + ' (Stock Inicial)';
    }
    // Prioridad 3: Estado en tránsito directo
    if (unidad.estado_stock === 'en_transito') {
        return '🚚 En Tránsito';
    }
    return 'Sin Asignar';
};

export const ColumnsUnidadesFisicas = (): ColumnDef<UnidadesFisicas>[] => [
    {
        id: 'sku',
        header: ({ column }) => (
            <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                className="p-0 hover:bg-transparent"
            >
                SKU
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        accessorFn: (row) => row.producto?.codigo_sku || '',
        cell: ({ row }) => (
            <div className="font-mono text-xs">
                {row.original.producto?.codigo_sku || 'N/A'}
            </div>
        ),
    },
    {
        id: 'producto',
        header: ({ column }) => (
            <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                className="p-0 hover:bg-transparent"
            >
                Producto
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        accessorFn: (row) => row.producto?.nombre || '',
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="font-medium text-sm">{row.original.producto?.nombre || 'N/A'}</span>
                <span className="text-xs text-zinc-500">{row.original.producto?.marca?.nombre || 'N/A'}</span>
            </div>
        ),
    },
    {
        id: 'sucursal',
        header: ({ column }) => (
            <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                className="p-0 hover:bg-transparent"
            >
                Sucursal
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        accessorFn: (row) => getSucursalNombre(row),
        cell: ({ row }) => {
            const sucursal = getSucursalNombre(row.original);
            return (
                <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-zinc-400" />
                    <span className="text-sm">{sucursal}</span>
                </div>
            );
        },
    },
    {
        id: 'nro_serie_chasis',
        header: ({ column }) => (
            <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                className="p-0 hover:bg-transparent"
            >
                N° Chasis
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        accessorFn: (row) => row.nro_serie_chasis || '',
        cell: ({ row }) => (
            <div className="font-mono text-xs">
                {row.original.nro_serie_chasis || 'N/A'}
            </div>
        ),
    },
    {
        id: 'nro_motor',
        header: "N° Motor",
        accessorFn: (row) => row.nro_motor || '',
        cell: ({ row }) => (
            <div className="font-mono text-xs">
                {row.original.nro_motor || 'N/A'}
            </div>
        ),
    },
    {
        id: 'color_nombre',
        header: "Color",
        accessorFn: (row) => row.color_nombre || '',
        cell: ({ row }) => (
            <div className="flex items-center gap-2">
                <div 
                    className="h-3 w-3 rounded-full border"
                    style={{ backgroundColor: row.original.color_nombre?.toLowerCase() || '#gray' }}
                />
                <span className="text-sm capitalize">{row.original.color_nombre || 'N/A'}</span>
            </div>
        ),
    },
    {
        id: 'precio',
        header: ({ column }) => (
            <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                className="p-0 hover:bg-transparent"
            >
                Precio
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        accessorFn: (row) => row.lote?.precio_venta_publico || 0,
        cell: ({ row }) => (
            <div className="flex items-center gap-1">
                <DollarSign className="h-3 w-3 text-emerald-600" />
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2 }).format(row.original.lote?.precio_venta_publico || 0)}
                </span>
            </div>
        ),
    },
    {
        id: 'lote',
        header: "Lote",
        accessorFn: (row) => row.lote?.numero_lote || '',
        cell: ({ row }) => (
            <Badge variant="outline" className="font-mono text-xs">
                {row.original.lote?.numero_lote || 'Sin Lote'}
            </Badge>
        ),
    },
    {
        id: 'fecha_ingreso',
        header: ({ column }) => (
            <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                className="p-0 hover:bg-transparent"
            >
                Fecha Ingreso
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        accessorFn: (row) => row.orden_compra?.fecha_llegada_real || '',
        cell: ({ row }) => (
            <div className="flex items-center gap-1 text-sm">
                <Calendar className="h-3 w-3 text-zinc-400" />
                {formatDate(row.original.orden_compra?.fecha_llegada_real || null)}
            </div>
        ),
    },
    {
        id: 'estado_stock',
        header: "Estado",
        accessorFn: (row) => row.estado_stock || '',
        cell: ({ row }) => (
            <Badge variant={getEstadoBadgeVariant(row.original.estado_stock)}>
                {getEstadoText(row.original.estado_stock)}
            </Badge>
        ),
    },
    {
        id: 'lpn',
        header: "LPN",
        accessorFn: (row) => row.lpn_contenidos?.map(l => l.contenedor_lpn?.codigo_lpn).join(', ') || '',
        cell: ({ row }) => (
            <div className="flex flex-col gap-1">
                {row.original.lpn_contenidos && row.original.lpn_contenidos.length > 0 ? (
                    row.original.lpn_contenidos.map((lpn, idx) => (
                        <Badge key={idx} variant="secondary" className="font-mono text-xs">
                            <Package className="mr-1 h-3 w-3" />
                            {lpn.contenedor_lpn?.codigo_lpn || 'N/A'}
                        </Badge>
                    ))
                ) : (
                    <span className="text-xs text-zinc-400">Sin LPN</span>
                )}
            </div>
        ),
    },
];