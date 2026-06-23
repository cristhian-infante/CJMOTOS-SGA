import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { Calendar, User, Package, ArrowRightLeft, TrendingUp, TrendingDown } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { KardexMovimiento } from './types';

const movimientoLabels: Record<string, { label: string; variant: 'default' | 'destructive' | 'success' | 'warning' | 'info' }> = {
    ENTRADA_COMPRA: { label: 'Compra', variant: 'success' },
    SALIDA_VENTA: { label: 'Venta', variant: 'destructive' },
    TRANSFERENCIA_ENTRADA: { label: 'Transferencia +', variant: 'info' },
    TRANSFERENCIA_SALIDA: { label: 'Transferencia -', variant: 'warning' },
    AJUSTE_INVENTARIO: { label: 'Ajuste', variant: 'default' },
    DEVOLUCION_CLIENTE: { label: 'Devolución Cliente', variant: 'warning' },
    DEVOLUCION_PROVEEDOR: { label: 'Dev. Proveedor', variant: 'info' },
};

export const KardexColumns = (): ColumnDef<KardexMovimiento>[] => [
    {
        accessorKey: 'fecha_movimiento',
        header: 'FECHA',
        cell: ({ row }) => {
            const date = new Date(row.original.fecha_movimiento);
            return (
                <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                    <Calendar size={14} className="opacity-70" />
                    <span>
                        {format(date, 'dd/MM/yyyy HH:mm', { locale: es })}
                    </span>
                </div>
            );
        },
    },
    {
        accessorKey: 'producto_nombre',
        header: 'PRODUCTO',
        cell: ({ row }) => (
            <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                    <Package size={16} strokeWidth={2.5} />
                </div>
                <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {row.original.producto_nombre}
                    </span>
                </div>
            </div>
        ),
    },
    {
        accessorKey: 'sucursal_nombre',
        header: 'SUCURSAL',
        cell: ({ row }) => (
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
                {row.original.sucursal_nombre}
            </span>
        ),
    },
    {
        accessorKey: 'tipo_movimiento',
        header: 'TIPO MOVIMIENTO',
        cell: ({ row }) => {
            const config = movimientoLabels[row.original.tipo_movimiento] || { 
                label: row.original.tipo_movimiento, 
                variant: 'default' 
            };
            return (
                <Badge variant={config.variant as any}>
                    {config.label}
                </Badge>
            );
        },
    },
    {
        accessorKey: 'lote_vin',
        header: 'LOTE / VIN',
        cell: ({ row }) => (
            <span className="text-sm font-mono text-zinc-600 dark:text-zinc-400">
                {row.original.lote_numero || row.original.vin || '-'}
            </span>
        ),
    },
    {
        accessorKey: 'entrada',
        header: 'ENTRADA',
        cell: ({ row }) => {
            const cantidad = row.original.cantidad;
            const esEntrada = cantidad > 0;
            return esEntrada ? (
                <div className="flex items-center gap-1 text-green-600">
                    <TrendingUp size={14} />
                    <span className="font-medium">+{Math.abs(cantidad)}</span>
                </div>
            ) : <span className="text-zinc-400">-</span>;
        },
    },
    {
        accessorKey: 'salida',
        header: 'SALIDA',
        cell: ({ row }) => {
            const cantidad = row.original.cantidad;
            const esSalida = cantidad < 0;
            return esSalida ? (
                <div className="flex items-center gap-1 text-red-600">
                    <TrendingDown size={14} />
                    <span className="font-medium">-{Math.abs(cantidad)}</span>
                </div>
            ) : <span className="text-zinc-400">-</span>;
        },
    },
    {
        accessorKey: 'stock_nuevo',
        header: 'SALDO',
        cell: ({ row }) => (
            <div className="flex items-center gap-1">
                <ArrowRightLeft size={14} className="text-zinc-400" />
                <span className="font-bold text-zinc-900 dark:text-zinc-100">
                    {row.original.stock_nuevo}
                </span>
            </div>
        ),
    },
    {
        accessorKey: 'costo_unitario',
        header: 'COSTO UNIT.',
        cell: ({ row }) => (
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                S/ {row.original.costo_unitario?.toFixed(2) || '0.00'}
            </span>
        ),
    },
    {
        accessorKey: 'documento',
        header: 'DOCUMENTO',
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    {row.original.documento_tipo}
                </span>
                <span className="text-xs text-zinc-500">
                    #{row.original.documento_numero}
                </span>
            </div>
        ),
    },
    {
        accessorKey: 'usuario',
        header: 'USUARIO',
        cell: ({ row }) => (
            <div className="flex items-center gap-2">
                <User size={14} className="text-zinc-400" />
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    @{row.original.usuario?.split(' ')[0] || 'SISTEMA'}
                </span>
            </div>
        ),
    },
];