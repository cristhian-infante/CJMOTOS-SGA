import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { BoxIcon, Calendar, Mail, Phone, User } from 'lucide-react';
import { ActionsTrash } from './actionsTrash';

export interface ClientesTrash {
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
    created_at?: Date | null;
    updated_at?: Date | null;
    deleted_at?: Date | null;
    creado_por?: { nombres: string; username?: string } | null;
    actualizado_por?: { nombres: string; username?: string } | null;
    eliminado_por?: { nombres: string; username?: string } | null;
}

const obtenerIniciales = (nombre: string) => {
    return nombre
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(n => n[0])
        .join('')
        .toUpperCase();
};

export const ColumnsTrash = (onRestore: (clientesTrash: ClientesTrash) => void): ColumnDef<ClientesTrash>[] => [
    {
        accessorKey: 'nombre_completo',
        header: 'CLIENTE',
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
        id: 'contacto',
        header: 'CONTACTO',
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
        header: 'UBICACIÓN',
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
        accessorKey: 'eliminado_at',
        header: 'ELIMINADO POR',
        cell: ({ row }) => {
            const date = new Date(row.original.deleted_at || '');
            const usuario = row.original.eliminado_por;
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
    // 6. COLUMNA: ACCIONES
    {
        id: 'actions',
        cell: ({ row }) => (
            <div className="flex justify-end py-1">
                <ActionsTrash row={row} />
            </div>
        ),
    },
];
