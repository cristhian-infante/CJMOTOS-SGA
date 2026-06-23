import { ColumnDef } from '@tanstack/react-table';
import { Ubicaciones } from '../../../types';
import { TrashAction } from '../actions/TrashAction';
import { User } from 'lucide-react';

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

export const TrashColumns = (
    onRestore: (ubicacion: Ubicaciones) => void,
    onForceDelete: (ubicacion: Ubicaciones) => void
): ColumnDef<Ubicaciones>[] => [
        {
            header: ({ column }) => (
                <SortableHeader column={column}>
                    SUCURSAL
                </SortableHeader>
            ),
            accessorKey: 'sucursal',
            cell: ({ row }) => row.original.sucursal?.nombre || '—'
        },
        {
            accessorKey: 'codigo_barras',
            header: ({ column }) => (
                <SortableHeader column={column}>
                    CODIGO DE BARRAS
                </SortableHeader>
            ),
            cell: ({ row }) => (
                <div className="flex items-center gap-2">
                    <span className="rounded border px-2 py-1 text-xs font-mono">{row.original.codigo_barras}</span>
                </div>
            )
        },
        {
            accessorKey: 'ubicacion',
            header: ({ column }) => (
                <SortableHeader column={column}>
                    UBICACIÓN
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const { pasillo, rack, nivel } = row.original;
                const parts: string[] = [];
                if (pasillo) parts.push(`Pasillo: ${pasillo}`);
                if (rack) parts.push(`Rack: ${rack}`);
                if (nivel !== null && nivel !== undefined) parts.push(`Nivel: ${nivel}`);
                return parts.length > 0 ? parts.join(' / ') : '—';
            }
        },
        {
            accessorKey: 'estado',
            header: ({ column }) => (
                <SortableHeader column={column}>
                    ESTADO FÍSICO
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const estado = row.original.estado;
                const estadoConfig = {
                    'LIBRE': { color: 'text-green-600 bg-green-100', label: 'Libre' },
                    'OCUPADO': { color: 'text-red-600 bg-red-100', label: 'Ocupado' },
                    'RESERVADO': { color: 'text-yellow-600 bg-yellow-100', label: 'Reservado' },
                    'BLOQUEADO': { color: 'text-gray-600 bg-gray-100', label: 'Bloqueado' }
                };
                const config = estadoConfig[estado as keyof typeof estadoConfig] || {
                    color: 'text-gray-600 bg-gray-100',
                    label: estado
                };
                return (
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.color}`}>
                        {config.label}
                    </span>
                );
            }
        },
        {
            accessorKey: 'tipo_almacenamiento',
            header: ({ column }) => (
                <SortableHeader column={column}>
                    TIPO ALMACENAMIENTO
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const tipo = row.original.tipo_almacenamiento;
                return tipo ? tipo.charAt(0).toUpperCase() + tipo.slice(1).toLowerCase() : '—';
            }
        },
        {
            accessorKey: 'capacidad_volumetrica',
            header: ({ column }) => (
                <SortableHeader column={column}>
                    CAPACIDAD VOLUMÉTRICA (M³)
                </SortableHeader>
            ),
            cell: ({ row }) => row.original.capacidad_volumetrica ? `${row.original.capacidad_volumetrica.toFixed(2)} m³` : '—'
        },
        {
            id: 'eliminado_por',
            header: ({ column }) => (
                <SortableHeader column={column}>
                    ELIMINADO POR
                </SortableHeader>
            ),
            cell: ({ row }) => {
                const ubicacion = row.original;

                // Buscamos el usuario en todas sus posibles variantes de nombre
                const usuario = ubicacion.eliminado_por || (ubicacion as any).eliminado_por;

                return (
                    <div className="flex items-center gap-2 py-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        <User size={13} className="text-zinc-400 dark:text-zinc-500" />
                        <span className="max-w-[120px] truncate">
                            {usuario && usuario.username ? (
                                <span className="font-bold text-blue-600 dark:text-blue-400">@{usuario.username}</span>
                            ) : (
                                <span className="font-bold text-blue-600 dark:text-blue-400">@SISTEMA</span>
                            )}
                        </span>
                    </div>
                );
            },
        },
        {
            id: 'actions',
            cell: ({ row }) => (
                <div className="flex justify-end">
                    <TrashAction
                        row={row}
                        onRestore={onRestore}
                        onForceDelete={onForceDelete}
                    />
                </div>
            ),
        }
    ];