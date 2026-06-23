import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { BoxIcon, Calendar, User } from 'lucide-react';
import { DataTableRowActions } from './ActionsCell';

export interface Categorias {
    id: number;
    nombre: string;
    descripcion: string;
    productos_count?: number;
    esta_activo: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    creado_por?: { nombres?: string; username?: string } | null;
    actualizado_por?: { nombres?: string; username?: string } | null;
    eliminado_por?: { nombres?: string; username?: string } | null;
}

export const Columns = (onEdit: (categoria: Categorias) => void): ColumnDef<Categorias>[] => [
    {
        accessorKey: 'nombre',
        header: 'CATEGORÍA',
        cell: ({ row }) => (
            <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                    <BoxIcon size={16} strokeWidth={2.5} />
                </div>
                <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{row.original.nombre}</span>
                    <div className="flex items-center">
                        <Badge
                            variant="secondary"
                            className="h-4 bg-zinc-100 px-1.5 text-[10px] leading-none font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                        >
                            {row.original.productos_count || 0} productos
                        </Badge>
                    </div>
                </div>
            </div>
        ),
    },
    {
        accessorKey: 'descripcion',
        header: 'DESCRIPCIÓN',
        cell: ({ row }) => (
            <div className="max-w-[250px]">
                <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">
                    {row.original.descripcion || <span className="italic opacity-50">Sin descripción</span>}
                </p>
            </div>
        ),
    },
    {
        accessorKey: 'esta_activo',
        header: 'ESTADO',
        cell: ({ row }) => {
            const activo = row.original.esta_activo;
            return (
                <Badge
                    variant="outline"
                    className={`gap-1.5 rounded-full border-none px-2.5 py-0.5 text-[11px] font-semibold ${
                        activo ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-zinc-500/10 text-zinc-500'
                    }`}
                >
                    <span className={`h-1.5 w-1.5 rounded-full ${activo ? 'bg-emerald-500' : 'bg-zinc-500'}`} />
                    {activo ? 'Activo' : 'Inactivo'}
                </Badge>
            );
        },
    },
    {
        accessorKey: 'created_at',
        header: 'FECHA CREACIÓN',
        cell: ({ row }) => {
            const date = new Date(row.original.created_at);
            return (
                <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    <Calendar size={14} className="opacity-70" />
                    <span className="capitalize">
                        {date
                            .toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                            .replace('.', '')}
                    </span>
                </div>
            );
        },
    },
    {
        id: 'registrado_por',
        header: 'REGISTRADO POR',
        cell: ({ row }) => {
            // Accedemos usando snake_case
            const usuario = row.original.creado_por;
            return (
                <div className="flex items-center gap-2 text-xs font-bold tracking-tight uppercase">
                    <User size={14} className="text-zinc-400" />
                    <span className="text-blue-600 dark:text-blue-400">@{usuario?.username || usuario?.nombres || 'SISTEMA'}</span>
                </div>
            );
        },
    },
    {
        accessorKey: 'updated_at',
        header: 'ULTIMA ACTUALIZACIÓN',
        cell: ({ row }) => {
            const date = new Date(row.original.updated_at);
            return (
                <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    <Calendar size={14} className="opacity-70" />
                    <span className="capitalize">
                        {date
                            .toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                            .replace('.', '')}
                    </span>
                </div>
            );
        },
    },
    {
        accessorKey: 'actualizado_por',
        header: 'ACTUALIZADO POR',
        cell: ({ row }) => {
            const usuario = row.original.actualizado_por;
            return (
                <div className="flex items-center gap-2 text-xs font-bold tracking-tight uppercase">
                    {usuario?.username ? (
                        <>
                            <User size={14} className="text-zinc-400" />
                            <span className="text-blue-600 dark:text-blue-400">@{usuario?.username}</span>
                        </>
                    ) : (
                        <span className="text-blue-600 dark:text-blue-400"></span>
                    )}
                </div>
            );
        },
    },
    {
        id: 'actions',
        cell: ({ row }) => (
            <div className="flex justify-end">
                <DataTableRowActions row={row} onEdit={onEdit} />
            </div>
        ),
    },
];
