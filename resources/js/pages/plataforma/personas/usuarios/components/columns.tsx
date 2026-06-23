import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { Building2, Calendar, Fingerprint, Mail, MapPin, Phone, Shield, User as UserIcon } from 'lucide-react';
import { DataTableRowActions } from './ActionsCell'; // Asumiendo que crearás este componente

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
    id: number;
    sucursal?: Sucursal;
    roles: Roles[];
    tipo_documento: string;
    documento: string;
    nombres: string;
    apellidos: string;
    email: string;
    username: string;
    password?: string;
    telefono: string;
    direccion: string;
    sexo: string;
    esta_activo: boolean;
    created_at: string;
    updated_at: string;
    deleted_at?: string | null;
}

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

export const Columns = (onEdit: (usuario: Usuario) => void, canViewAll: boolean): ColumnDef<Usuario>[] => [
    // 1. USUARIO PRINCIPAL (Agrupa Nombre, Apellido y Username)
    {
        id: 'usuario',
        accessorFn: (row) => `${row.nombres} ${row.apellidos}`,
        header: ({ column }) => (
            <SortableHeader column={column}>
                USUARIO
            </SortableHeader>
        ),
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

    // 2. IDENTIFICACIÓN (Tipo y Número)
    {
        accessorKey: 'documento',
        header: ({ column }) => (
            <SortableHeader column={column}>
                IDENTIFICACIÓN
            </SortableHeader>
        ),
        cell: ({ row }) => (
            <div className="flex flex-col">
                <div className="flex items-center gap-1 text-[11px] font-bold text-zinc-400">
                    <Fingerprint size={12} /> {row.original.tipo_documento}
                </div>
                <span className="text-sm font-medium">{row.original.documento}</span>
            </div>
        ),
    },

    // 3. CONTACTO (Email y Teléfono)
    {
        accessorKey: 'email',
        header: ({ column }) => (
            <SortableHeader column={column}>
                CONTACTO
            </SortableHeader>
        ),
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

    // 4. UBICACIÓN (Dirección y Ciudad/Sucursal)
    {
        accessorKey: 'sucursal.nombre',
        header: ({ column }) => (
            <SortableHeader column={column}>
                SUCURSAL
            </SortableHeader>
        ),
        cell: ({ row }) => (
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-xs font-medium">
                    <Building2 size={12} className="text-blue-500" />
                    {row.original.sucursal?.nombre || 'Sin Sucursal'}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                    <MapPin size={11} />
                    <span className="max-w-[120px] truncate">{row.original.sucursal?.direccion}</span>
                </div>
            </div>
        ),
    },

    // 5. ROL (Badges estilizados)
    {
        id: 'roles', // Mantenemos el id para la columna
        accessorFn: (row) => row.roles.map(r => r.name).join(' '), // Une los nombres de los roles en un solo string
        header: ({ column }) => (
            <SortableHeader column={column}>
                ROL
            </SortableHeader>
        ),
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
        // Agregamos filterFn para asegurar que sea insensible a mayúsculas
        filterFn: (row, columnId, filterValue) => {
            const rolesText = row.original.roles.map(r => r.name).join(' ').toLowerCase();
            return rolesText.includes(filterValue.toLowerCase());
        },
    },

    // 6. ESTADO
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
                    className={`rounded-full border-none px-2.5 py-0.5 text-[11px] font-semibold ${activo
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                        : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                        } `}
                >
                    <div className={`mr-1.5 h-1.5 w-1.5 rounded-full ${activo ? 'bg-emerald-500' : 'bg-zinc-400'}`} />
                    {activo ? 'Activo' : 'Inactivo'}
                </Badge>
            );
        },
    },

    // 7. FECHAS (Formato compacto con íconos)
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <SortableHeader column={column}>
                REGISTRO
            </SortableHeader>
        ),
        cell: ({ row }) => (
            <div className="flex items-center gap-2 text-xs text-zinc-500">
                <Calendar size={12} />
                {new Date(row.original.created_at).toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                })}
            </div>
        ),
    },

    // 8. ACCIONES (El botón para editar)
    {
        id: 'actions',
        cell: ({ row }) => (
            <div className="flex justify-end">
                <DataTableRowActions row={row} onEdit={onEdit} />
            </div>
        ),
    },
];
