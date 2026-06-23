import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { usePermission } from '@/hooks/usePermission';
import { useConfirmStore } from '@/stores/useConfirmStore';
import { router } from '@inertiajs/react';
import { ColumnDef } from '@tanstack/react-table';
import { Mail, MoreHorizontal, Phone, RotateCcw, Trash2 } from 'lucide-react';

export interface Sucursal {
    id: number;
    codigo: string;
    ruc: string;
    nombre: string;
    direccion: string;
    telefono: string;
    email_contacto: string;
    ciudad: string;
    es_principal: boolean;
    esta_activo: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string;
    eliminado_por?: {
        id: number;
        username: string;
    };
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

export const ColumnsTrash = (onEdit: (sucursal: Sucursal) => void): ColumnDef<Sucursal>[] => [
    {
        accessorKey: 'codigo',
        header: ({ column }) => (
            <SortableHeader column={column}>
                CODIGO
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const sucursal = row.original;
            return <span className="font-semibold">{sucursal.codigo}</span>;
        },
    },
    {
        accessorKey: 'ruc',
        header: ({ column }) => (
            <SortableHeader column={column}>
                RUC
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const sucursal = row.original;
            return <span className="font-semibold">{sucursal.ruc}</span>;
        },
    },
    {
        accessorKey: 'nombre',
        header: ({ column }) => (
            <SortableHeader column={column}>
                NOMBRE
            </SortableHeader>
        ),
        cell: ({ row }) => (
            <div className="flex flex-col py-1">
                <span className="mb-1 font-semibold text-zinc-900 dark:text-zinc-100">{row.original.nombre}</span>
                <div className="flex flex-col gap-0.5">
                    <div className="flex items-center text-[11px] text-zinc-500">
                        <Phone className="mr-1.5 h-3 w-3" />
                        {row.original.telefono}
                    </div>
                    <div className="flex items-center text-[11px] text-zinc-500">
                        <Mail className="mr-1.5 h-3 w-3" />
                        <span className="max-w-[150px] truncate">{row.original.email_contacto}</span>
                    </div>
                </div>
            </div>
        ),
    },
    {
        accessorKey: 'eliminado_por',
        header: ({ column }) => (
            <SortableHeader column={column}>
                ELIMINADO POR
            </SortableHeader>
        ),
        accessorFn: (row) => row.eliminado_por?.username,
        cell: ({ row }) => {
            const usuario = row.original.eliminado_por?.username;
            return <span className="font-medium text-zinc-700 dark:text-zinc-300">{usuario ?? 'Sistema'}</span>;
        },
    },
    {
        accessorKey: 'deleted_at',
        header: ({ column }) => (
            <SortableHeader column={column}>
                FECHA DE ELIMINACIÓN
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const fecha = new Date(row.original.deleted_at);
            const fechaFormateada = fecha.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true,
            });
            return fechaFormateada;
        },
    },
    {
        accessorKey: 'actions',
        header: 'ACCIONES',
        cell: ({ row }) => {
            const { hasPerm } = usePermission();
            const sucursal = row.original;
            const confirm = useConfirmStore((state) => state.confirm);
            const forceDeleteSucursal = hasPerm('sucursales.force-delete');
            const restoreSucursal = hasPerm('sucursales.restore');

            const handleConfirmRestore = () => {
                confirm({
                    title: 'Restaurar Sucursal',
                    message: `¿Estás seguro de restaurar la sucursal ${sucursal.nombre}?`,
                    type: 'success',
                    onConfirm: () => {
                        router.patch(route('sucursales.restore', { sucursal: sucursal.id }), {}, { preserveScroll: true });
                    },
                });
            };

            const handleConfirmForceDelete = () => {
                confirm({
                    title: 'Eliminar permanentemente',
                    message: `¿Estás seguro de eliminar permanentemente la sucursal ${sucursal.nombre}?`,
                    description: 'Esta acción no se puede deshacer',
                    type: 'warning',
                    onConfirm: () => {
                        router.delete(route('sucursales.force-delete', { sucursal: sucursal.id }), { preserveScroll: true });
                    },
                });
            };

            return (
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 text-zinc-400 hover:text-white">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64 border-zinc-800 bg-zinc-950 text-white shadow-2xl">
                        <DropdownMenuLabel className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
                            Opciones de sucursal
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-zinc-800" />

                        {restoreSucursal && (
                            <DropdownMenuItem
                                className="cursor-pointer text-green-500 focus:bg-green-500/10 focus:text-green-500"
                                onClick={handleConfirmRestore}
                            >
                                <RotateCcw className="mr-2 h-4 w-4" />
                                <div className="flex flex-col">
                                    <span>Restaurar Sucursal</span>
                                </div>
                            </DropdownMenuItem>
                        )}

                        {forceDeleteSucursal && (
                            <DropdownMenuItem
                                className="cursor-pointer text-rose-500 focus:bg-rose-500/10 focus:text-rose-500"
                                onClick={handleConfirmForceDelete}
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                <div className="flex flex-col">
                                    <span>Eliminar permanentemente</span>
                                </div>
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
