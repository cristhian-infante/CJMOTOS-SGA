import { DataTable } from '@/components/data-table';
import { Badge } from '@/components/ui/badge';
import { History, MapPin, Package, Truck, AlertCircle } from 'lucide-react';
import { LpnTrazabilidadItem } from '../../types/types';

const getMovimientoColor = (tipo: string): string => {
    const colors: Record<string, string> = {
        CREACION: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
        TRANSFERENCIA_SALIDA: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        TRANSFERENCIA_ENTRADA: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        REUBICACION: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
        VACIADO: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        ASIGNACION_UBICACION: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
        DESPACHO: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
    };
    return colors[tipo] || 'bg-gray-100 text-gray-700';
};

const getMovimientoIcon = (tipo: string) => {
    switch (tipo) {
        case 'CREACION': return <Package className="h-4 w-4" />;
        case 'TRANSFERENCIA_SALIDA': return <Truck className="h-4 w-4" />;
        case 'TRANSFERENCIA_ENTRADA': return <Truck className="h-4 w-4" />;
        case 'REUBICACION': return <MapPin className="h-4 w-4" />;
        case 'VACIADO': return <AlertCircle className="h-4 w-4" />;
        default: return <History className="h-4 w-4" />;
    }
};

const formatDate = (date: string) => {
    return new Date(date).toLocaleString('es-PE', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

interface LpnHistoryTableProps {
    data: LpnTrazabilidadItem[];
}

export function LpnHistoryTable({ data }: LpnHistoryTableProps) {
    const columns = [
        {
            header: 'Fecha',
            accessorKey: 'created_at',
            cell: ({ row }) => <span className="text-sm">{formatDate(row.original.created_at)}</span>,
        },
        {
            header: 'LPN',
            accessorKey: 'contenedor_lpn.codigo_lpn',
            cell: ({ row }) => (
                <span className="font-mono text-sm">{row.original.contenedor_lpn?.codigo_lpn}</span>
            ),
        },
        {
            header: 'Movimiento',
            accessorKey: 'tipo_movimiento',
            cell: ({ row }) => (
                <Badge className={getMovimientoColor(row.original.tipo_movimiento)}>
                    <div className="flex items-center gap-1">
                        {getMovimientoIcon(row.original.tipo_movimiento)}
                        {row.original.tipo_movimiento.replace(/_/g, ' ')}
                    </div>
                </Badge>
            ),
        },
        {
            header: 'Desde',
            accessorKey: 'sucursal_origen.nombre',
            cell: ({ row }) => row.original.sucursal_origen?.nombre || '-',
        },
        {
            header: 'Hacia',
            accessorKey: 'sucursal_destino.nombre',
            cell: ({ row }) => row.original.sucursal_destino?.nombre || '-',
        },
        {
            header: 'Transferencia',
            accessorKey: 'transferencia.codigo_transferencia',
            cell: ({ row }) => row.original.transferencia?.codigo_transferencia || '-',
        },
        {
            header: 'Usuario',
            accessorKey: 'creado_por.nombres',
            cell: ({ row }) => {
                const user = row.original.creado_por;
                return user ? `${user.nombres} ${user.apellidos || ''}` : '-';
            },
        },
    ];

    return <DataTable columns={columns} data={data} searchPlaceholder="Buscar por LPN..." />;
}