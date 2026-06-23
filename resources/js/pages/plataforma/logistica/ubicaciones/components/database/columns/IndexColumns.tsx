import { Button } from '@/components/ui/button';
import { ColumnDef } from '@tanstack/react-table';
import { Edit, Eye, EyeOff, Printer, Trash2 } from 'lucide-react';
import { Ubicaciones } from '../../../types';
import { IndexAction } from '../actions/IndexAction';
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
export const IndexColumns = (
    handleEdit: (ubicaciones: Ubicaciones) => void,
    handleToggleStatus: (ubicaciones: Ubicaciones) => void,
    handleDelete: (ubicaciones: Ubicaciones) => void,
    handlePrintBarcode: (ubicaciones: Ubicaciones) => void
): ColumnDef<Ubicaciones>[] => [
        {
            accessorKey: 'sucursal',
            header: ({ column }) => (
                <SortableHeader column={column}>
                    SUCURSAL
                </SortableHeader>
            ),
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
                    <span className="rounded border px-2 py-1 text-xs">{row.original.codigo_barras}</span>
                    {handlePrintBarcode && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handlePrintBarcode(row.original)}
                            title="Imprimir código de barras"
                        >
                            <Printer className="h-4 w-4" />
                        </Button>
                    )}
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
                // Usando los valores reales de la BD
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
                const tipoUpper = tipo.charAt(0).toUpperCase() + tipo.slice(1).toLowerCase();
                return tipoUpper;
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
            accessorKey: 'creado_por',
            header: ({ column }) => (
                <SortableHeader column={column}>
                    CREADO POR
                </SortableHeader>
            ),
            cell: ({ row }) => row.original.creado_por?.nombres || row.original.creado_por?.username || '—'
        },
        {
            accessorKey: 'created_at',
            header: ({ column }) => (
                <SortableHeader column={column}>
                    FECHA CREACIÓN
                </SortableHeader>
            ),
            cell: ({ row }) => row.original.created_at ? new Date(row.original.created_at).toLocaleDateString('es-PE') : '—'
        },
        {
            id: 'actions',
            cell: ({ row }) => (
                <div className="flex justify-end">
                    <IndexAction
                        row={row}
                        onEdit={handleEdit}
                        onToggleStatus={handleToggleStatus}
                        onDelete={handleDelete}
                        onPrintBarcode={handlePrintBarcode}
                    />
                </div>
            ),
        }
    ];