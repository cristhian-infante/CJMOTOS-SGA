import { ColumnDef, GroupingState } from '@tanstack/react-table';
import { ArrowLeftRight, Box, User, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ColumnsAction } from './ColumnsActions';

// Mapeo de estados con colores neutros
const estadoConfig: Record<string, { label: string; color: string; bg: string }> = {
    EN_TRANSITO: { label: 'En Tránsito', color: 'text-blue-700', bg: 'bg-blue-50 dark:bg-blue-950/30' },
    CON_STOCK: { label: 'Con Stock', color: 'text-green-700', bg: 'bg-green-50 dark:bg-green-950/30' },
    VACIO: { label: 'Vacío', color: 'text-gray-600', bg: 'bg-gray-100 dark:bg-gray-800' },
    ACTIVO: { label: 'Activo', color: 'text-emerald-700', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
    INACTIVO: { label: 'Inactivo', color: 'text-red-700', bg: 'bg-red-50 dark:bg-red-950/30' },
};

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


export const Columns = (
    onPrintLabel?: (lpn: any) => void

): ColumnDef<any>[] => [
        {
            id: 'codigo_lpn',
            accessorKey: 'codigo_lpn',
            header: ({ column }) => (
                <SortableHeader column={column}>
                    LPN / CTN
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const codigo = row.original.codigo_lpn;
                const esLPN = codigo?.includes('-LPN-') || codigo?.startsWith('LPN');

                return (
                    <div className="flex items-center gap-2">
                        {esLPN ? (
                            <ArrowLeftRight size={14} className="text-zinc-400" />
                        ) : (
                            <Box size={14} className="text-zinc-400" />
                        )}
                        <span className="font-mono text-sm font-medium text-zinc-700 dark:text-zinc-300">
                            {codigo}
                        </span>
                    </div>
                );
            },
            enableGrouping: false,
        },
        {
            accessorKey: "sucursal.nombre",
            header: ({ column }) => (
                <SortableHeader column={column}>
                    SUCURSAL
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const sucursal = row.original.sucursal?.nombre;
                return (
                    <span className="text-sm text-zinc-700 dark:text-zinc-300">
                        {sucursal || '—'}
                    </span>
                );
            },
        },
        {
            accessorKey: "ubicacion.codigo_barras",
            header: ({ column }) => (
                <SortableHeader column={column}>
                    UBICACIÓN
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const ubicacion = row.original.ubicacion?.codigo_barras;
                return (
                    <span className="text-sm text-zinc-500 dark:text-zinc-400 font-mono">
                        {ubicacion || '—'}
                    </span>
                );
            },
        },
        {
            accessorKey: "estado",
            header: ({ column }) => (
                <SortableHeader column={column}>
                    ESTADO
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const estado = row.original.estado;
                const config = estadoConfig[estado] || { label: estado || '—', color: 'text-zinc-600', bg: 'bg-zinc-100 dark:bg-zinc-800' };

                return (
                    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", config.bg, config.color)}>
                        {config.label}
                    </span>
                );
            },
        },
        {
            accessorKey: "tipo_lpn",
            header: ({ column }) => (
                <SortableHeader column={column}>
                    TIPO
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const tipo = row.original.tipo_lpn;
                return (
                    <span className="text-sm text-zinc-600 dark:text-zinc-400">
                        {tipo || '—'}
                    </span>
                );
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
            id: "actions",
            cell: ({ row }) => <ColumnsAction row={row}
                onPrintLabel={onPrintLabel || (() => { })} />,
        }
    ];

