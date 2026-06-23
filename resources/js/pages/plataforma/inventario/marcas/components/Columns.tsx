import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { Calendar, User } from 'lucide-react';
import { DataTableRowActions } from './ActionsCell';
import { RUTE_PRODUCTS_PATHS } from '@/lib/paths';

export interface Marcas {
    id: number;
    nombre: string;
    descripcion: string;
    esta_activo: boolean;
    logo: string;
    created_at: string | null;
    updated_at: string | null;
    creado_por?: { nombres?: string; username?: string } | null;
    actualizado_por?: { nombres?: string; username?: string } | null;
    eliminado_por?: { nombres?: string; username?: string } | null;
}

export const Columns = (onEdit: (marcas: Marcas) => void): ColumnDef<Marcas>[] => [
    {
        accessorKey: 'nombre',
        header: 'MARCA',
        cell: ({ row }) => {
            const logoPath = row.original.logo;
            const subPath = RUTE_PRODUCTS_PATHS['Marcas'] || RUTE_PRODUCTS_PATHS['Default']
            const url = logoPath ? `/storage/${subPath}/${logoPath}` : '/storage/images/no-image.png';
            const fallbackUrl = '/storage/images/no-image.png';
            return (
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-white p-1 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                        {url ? (
                            <img
                                src={url}
                                alt={row.original.nombre}
                                className="h-full w-full object-contain"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = fallbackUrl;
                                }}
                            />
                        ) : (
                            <div className="text-[10px] text-zinc-400">Sin Logo</div>
                        )}
                    </div>

                    <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{row.original.nombre}</span>
                    </div>
                </div>
            );
        },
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
                    className={`gap-1.5 rounded-full border-none px-2.5 py-0.5 text-[11px] font-semibold ${activo ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-zinc-500/10 text-zinc-500'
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
            const date = new Date(row.original.created_at ?? '');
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
            const date = new Date(row.original.updated_at ?? '');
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
