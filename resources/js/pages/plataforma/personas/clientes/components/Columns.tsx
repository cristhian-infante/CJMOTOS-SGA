import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { Calendar, User, Mail, Phone, MapPin } from 'lucide-react';
import { ActionsTable } from './actionsTable';

export interface Clientes {
    id: number;
    tipo_documento: string;
    numero_documento: string;
    nombre_razon_social: string;
    apellido_paterno: string;
    apellido_materno: string;
    nombre_completo: string;
    correo: string | null;
    telefono: string | null;
    direccion: string | null;
    ciudad: string;
    esta_activo: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    creado_por?: { nombres?: string; username?: string } | null;
    actualizado_por?: { nombres?: string; username?: string } | null;
    eliminado_por?: { nombres?: string; username?: string } | null;
}

// Función auxiliar para obtener las iniciales del cliente
const obtenerIniciales = (nombre: string) => {
    return nombre
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(n => n[0])
        .join('')
        .toUpperCase();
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

export const Columns = (onEdit: (cliente: Clientes) => void): ColumnDef<Clientes>[] => [
    {
        accessorKey: 'nombre_completo',
        header: ({ column }) => (
            <SortableHeader column={column}>
                CLIENTE
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const { nombre_completo, tipo_documento, numero_documento } = row.original;
            return (
                <div className="flex items-center gap-3 max-w-[300px]">
                    {/* Avatar con Iniciales dinámicas */}
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-xs font-bold text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                        {obtenerIniciales(nombre_completo) || <User size={14} />}
                    </div>
                    {/* Nombre + Documento combinado */}
                    <div className="flex flex-col min-w-0">
                        <span className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            {nombre_completo}
                        </span>
                        <span className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">
                            {tipo_documento}: {numero_documento}
                        </span>
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: 'contacto',
        header: ({ column }) => (
            <SortableHeader column={column}>
                CONTACTO
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const { correo, telefono } = row.original;
            if (!correo && !telefono) {
                return <span className="text-xs text-zinc-400 italic opacity-60">Sin datos</span>;
            }
            return (
                <div className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-400 font-medium">
                    {correo && (
                        <div className="flex items-center gap-1.5 truncate max-w-[200px]">
                            <Mail size={12} className="text-zinc-400 shrink-0" />
                            <span className="truncate">{correo}</span>
                        </div>
                    )}
                    {telefono && (
                        <div className="flex items-center gap-1.5">
                            <Phone size={12} className="text-zinc-400 shrink-0" />
                            <span>{telefono}</span>
                        </div>
                    )}
                </div>
            );
        },
    },
    {
        accessorKey: 'ciudad',
        header: ({ column }) => (
            <SortableHeader column={column}>
                UBICACIÓN
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const { ciudad, direccion } = row.original;
            return (
                <div className="flex flex-col min-w-[120px] max-w-[200px]">
                    <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200 truncate">{ciudad || 'No especificada'}</span>
                    {direccion && (
                        <span className="text-xs text-zinc-400 dark:text-zinc-500 truncate" title={direccion}>
                            {direccion}
                        </span>
                    )}
                </div>
            );
        },
    },
    {
        accessorKey: 'esta_activo',
        header: ({ column }) => (
            <SortableHeader column={column}>
                ESTADO
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const activo = row.original.esta_activo;
            return (
                <Badge
                    variant="outline"
                    className={`gap-1.5 rounded-full border-none px-2.5 py-0.5 text-[11px] font-semibold ${activo
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'bg-zinc-500/10 text-zinc-500 dark:text-zinc-400'
                        }`}
                >
                    <span className={`h-1.5 w-1.5 rounded-full ${activo ? 'bg-emerald-500' : 'bg-zinc-400'}`} />
                    {activo ? 'Activo' : 'Inactivo'}
                </Badge>
            );
        },
    },
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <SortableHeader column={column}>
                REGISTRADO POR
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const date = new Date(row.original.created_at);
            const usuario = row.original.creado_por;
            return (
                <div className="flex flex-col gap-1 text-xs">
                    <div className="flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400">
                        <Calendar size={13} className="text-zinc-400 shrink-0" />
                        <span className="capitalize">
                            {date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace('.', '')}
                        </span>
                    </div>
                    <div>
                        <span className="inline-flex px-1.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded text-[10px] font-bold tracking-wide uppercase">
                            @{usuario?.username || usuario?.nombres || 'SISTEMA'}
                        </span>
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: 'updated_at',
        header: ({ column }) => (
            <SortableHeader column={column}>
                ÚLTIMA ACTUALIZACIÓN
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const date = new Date(row.original.updated_at);
            const usuario = row.original.actualizado_por;
            return (
                <div className="flex flex-col gap-1 text-xs">
                    <div className="flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400">
                        <Calendar size={13} className="text-zinc-400 shrink-0" />
                        <span className="capitalize">
                            {date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace('.', '')}
                        </span>
                    </div>
                    <div>
                        {usuario?.username ? (
                            <span className="inline-flex px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded text-[10px] font-bold tracking-wide uppercase">
                                @{usuario.username}
                            </span>
                        ) : (
                            <span className="text-zinc-400 italic opacity-50 text-[11px]">Sin modificaciones</span>
                        )}
                    </div>
                </div>
            );
        },
    },
    {
        id: 'actions',
        cell: ({ row }) => (
            <div className="flex justify-end pr-2">
                <ActionsTable row={row} onEdit={onEdit} />
            </div>
        ),
    },
];