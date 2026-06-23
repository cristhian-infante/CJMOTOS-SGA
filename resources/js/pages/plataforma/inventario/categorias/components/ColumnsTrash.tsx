import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { BoxIcon, Calendar, User } from 'lucide-react';
import { ActionsCellTrash } from './ActionsCellTrash';

export interface CategoriasTrash {
    id: number;
    nombre: string;
    descripcion: string;
    esta_activo: boolean;
    created_at?: string | null; // Cambiado de Date a string, Laravel envía strings
    updated_at?: string | null;
    deleted_at?: string | null;
    creadoPor?: { nombres: string; username?: string } | null; // Añadido username
    editadoPor?: { nombres: string; username?: string } | null;
    eliminadoPor?: { nombres: string; username?: string } | null;
}

export const ColumnsTrash = (onRestore: (categoria: CategoriasTrash) => void): ColumnDef<CategoriasTrash>[] => [
    // 1. COLUMNA: CATEGORÍA PRINCIPAL
    {
        accessorKey: 'nombre',
        header: 'CATEGORÍA',
        cell: ({ row }) => (
            <div className="flex items-center gap-3 py-1">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                    <BoxIcon size={15} />
                </div>
                <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{row.original.nombre}</span>
                </div>
            </div>
        ),
    },

    // 2. COLUMNA: DESCRIPCIÓN
    {
        accessorKey: 'descripcion',
        header: 'DESCRIPCIÓN',
        cell: ({ row }) => {
            const desc = row.original.descripcion;
            return (
                <div className="flex max-w-[300px] flex-col gap-0.5 py-1">
                    {desc ? (
                        <span className="truncate text-sm font-medium text-zinc-600 dark:text-zinc-400">{desc}</span>
                    ) : (
                        <span className="text-xs text-zinc-400 italic dark:text-zinc-500">Sin descripción</span>
                    )}
                </div>
            );
        },
    },

    // 3. COLUMNA: ESTADO
    {
        accessorKey: 'esta_activo',
        header: 'ESTADO',
        cell: ({ row }) => {
            const activo = row.original.esta_activo;
            return (
                <div className="py-1">
                    <Badge
                        variant="secondary"
                        className={`inline-flex items-center rounded-full border-none px-2.5 py-0.5 text-[11px] font-medium shadow-none ${
                            activo
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                                : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-400'
                        }`}
                    >
                        <span
                            className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                                activo ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-zinc-400 dark:bg-zinc-500'
                            }`}
                        />
                        {activo ? 'Activo' : 'Inactivo'}
                    </Badge>
                </div>
            );
        },
    },

    // 4. COLUMNA: FECHA DE REGISTRO
    {
        accessorKey: 'deleted_at',
        header: 'FECHA DE ELIMINACIÓN',
        cell: ({ row }) => {
            const date = new Date(row.original.deleted_at || '');
            const isValidDate = !isNaN(date.getTime());

            return (
                <div className="flex items-center gap-2 py-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    <Calendar size={13} className="text-zinc-400 dark:text-zinc-500" />
                    <span>
                        {isValidDate
                            ? date
                                  .toLocaleDateString('es-ES', {
                                      day: '2-digit',
                                      month: 'short',
                                      year: 'numeric',
                                  })
                                  .replace('.', '')
                            : '---'}
                    </span>
                </div>
            );
        },
    },

    // 5. COLUMNA: USUARIO DE REGISTRO
    // columns.tsx

    {
        id: 'eliminado_por',
        header: 'ELIMINADO POR',
        cell: ({ row }) => {
            const categoria = row.original;

            // Buscamos el usuario en todas sus posibles variantes de nombre
            const usuario = categoria.eliminadoPor || (categoria as any).eliminado_por;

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

    // 6. COLUMNA: ACCIONES
    {
        id: 'actions',
        cell: ({ row }) => (
            <div className="flex justify-end py-1">
                <ActionsCellTrash row={row} />
            </div>
        ),
    },
];
