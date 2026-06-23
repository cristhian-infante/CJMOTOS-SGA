import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { Building2, Calendar, Fingerprint, Mail, Phone, Shield, User as UserIcon } from 'lucide-react';
import { ActionsCellTrash } from './ActionsCellTrash';

export interface Sucursal {
    id: number;
    nombre: string;
    direccion: string;
}

export interface Roles {
    id: number;
    name: string;
}

export interface Usuario {
    sucursal?: Sucursal;
    roles?: Roles[];
    tipo_documento: string;
    documento: string;
    nombres: string;
    apellidos: string;
    email: string;
    username: string;
    password: string;
    telefono: string;
    direccion: string;
    sexo: string;
    esta_activo: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string;
    eliminado_por?: Usuario | null;
}
export const columnsTrash = (): ColumnDef<Usuario>[] => [
    // USUARIO PRINCIPAL (Agrupa Nombre, Apellido y Username)
    {
        accessorKey: 'nombres',
        header: 'USUARIO',
        cell: ({ row }) => (
            <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <UserIcon size={18} className="text-zinc-500" />
                </div>
                <div className="flex flex-col">
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                        {row.original.nombres} {row.original.apellidos}
                    </span>
                    <span className="text-xs text-zinc-500">@{row.original.username}</span>
                </div>
            </div>
        ),
    },

    // IDENTIFICACIÓN (Tipo y Número)
    {
        accessorKey: 'documento',
        header: 'IDENTIFICACIÓN',
        cell: ({ row }) => (
            <div className="flex flex-col">
                <div className="flex items-center gap-1 text-[11px] font-bold text-zinc-400">
                    <Fingerprint size={12} /> {row.original.tipo_documento}
                </div>
                <span className="text-sm font-medium">{row.original.documento}</span>
            </div>
        ),
    },

    // CONTACTO (Email y Teléfono)
    {
        accessorKey: 'email',
        header: 'CONTACTO',
        cell: ({ row }) => (
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                    <Mail size={12} className="shrink-0" />
                    <span className="max-w-[150px] truncate">{row.original.email}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                    <Phone size={12} className="shrink-0" />
                    <span>{row.original.telefono}</span>
                </div>
            </div>
        ),
    },

    // UBICACIÓN (Dirección y Ciudad/Sucursal)
    {
        accessorKey: 'sucursal',
        header: 'SUCURSAL',
        cell: ({ row }) => (
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-xs font-medium">
                    <Building2 size={12} className="text-blue-500" />
                    {row.original.sucursal?.nombre || 'Sin Sucursal'}
                </div>
            </div>
        ),
    },

    // ROL (Badges estilizados)
    {
        accessorKey: 'roles',
        header: 'ROL',
        cell: ({ row }) => {
            const roles = row.original.roles || [];
            return (
                <div className="flex flex-wrap gap-1">
                    {roles.map((role) => (
                        <Badge
                            key={role.id}
                            variant="outline"
                            className="border-blue-200 bg-blue-50/50 px-1.5 py-0 text-[10px] font-bold tracking-wider text-blue-600 uppercase dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
                        >
                            <Shield size={10} className="mr-1" />
                            {role.name.replace('_', ' ')}
                        </Badge>
                    ))}
                </div>
            );
        },
    },

    // Elimidado por
    {
        accessorKey: 'eliminado_por',
        header: 'ELIMINADO POR',
        accessorFn: (row) => row.eliminado_por?.username,
        cell: ({ row }) => {
            const usuario = row.original.eliminado_por?.username;
            return <span className="font-medium text-zinc-700 dark:text-zinc-300">{usuario ?? 'Sistema'}</span>;
        },
    },

    // FECHAS (Formato compacto con íconos)
    {
        accessorKey: 'deleted_at',
        header: 'FECHA DE ELIMINACIÓN',
        cell: ({ row }) => (
            <div className="flex items-center gap-2 text-xs text-zinc-500">
                <Calendar size={12} />
                {new Date(row.original.deleted_at).toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true,
                })}
            </div>
        ),
    },
    //Acciones
    {
        id: 'actions',
        cell: ({ row }) => <ActionsCellTrash row={row} />,
        maxSize: 80,
    },
    //Datos Personales
];
