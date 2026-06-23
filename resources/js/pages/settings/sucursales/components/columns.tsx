import { Badge } from '@/components/ui/badge';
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
import { Mail, MoreHorizontal, Pencil, Phone, Tag, Trash2 } from 'lucide-react';
import { Sucursal } from '../types';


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
export const Columns = (onEdit: (sucursal: Sucursal) => void): ColumnDef<Sucursal>[] => [
    //Código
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
    //Ruc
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
    //Nombre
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
    //Dirección
    {
        accessorKey: 'direccion',
        header: ({ column }) => (
            <SortableHeader column={column}>
                DIRECCIÓN
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const sucursal = row.original;
            return <span className="font-semibold">{sucursal.direccion}</span>;
        },
    },
    //Ciudad
    {
        accessorKey: 'ciudad',
        header: ({ column }) => (
            <SortableHeader column={column}>
                CIUDAD
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const sucursal = row.original;
            return <span className="font-semibold">{sucursal.ciudad}</span>;
        },
    },
    //ubigeo
    {
        accessorKey: 'ubigeo',
        header: ({ column }) => (
            <SortableHeader column={column}>
                UBIGEO
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const ubigeo = row.original.ubigeo;
            return <span className="font-mono text-xs">{ubigeo || '-'}</span>;
        },
    },
    //Estado
    {
        accessorKey: 'estado',
        header: ({ column }) => (
            <SortableHeader column={column}>
                ESTADO
            </SortableHeader>
        ),
        cell: ({ row }) => {
            return (
                <div className="flex flex-col gap-1">
                    <Badge
                        className={`w-fit border-none font-semibold ${row.original.esta_activo ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                            }`}
                    >
                        {row.original.esta_activo ? 'Activo' : 'Inactivo'}
                    </Badge>
                </div>
            );
        },
    },
    //Fecha de creación
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <SortableHeader column={column}>
                FECHA DE CREACIÓN
            </SortableHeader>
        ),
        cell: ({ row }) => {
            const fecha = new Date(row.original.created_at);
            const fechaFormateada = fecha.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
            return fechaFormateada;
        },
    },
    //Acciones
    {
        accessorKey: 'actions',
        header: 'ACCIONES',
        cell: ({ row }) => {
            const { hasPerm } = usePermission();
            const sucursal = row.original;
            const confirm = useConfirmStore((state) => state.confirm);

            const statusSucursal = hasPerm('sucursales.status');
            const deleteSucursal = hasPerm('sucursales.delete');
            const editSucursal = hasPerm('sucursales.edit');
            const isPrincipal = sucursal.es_principal;
            const estaActivo = sucursal.esta_activo;

            const handleConfirmStatus = () => {
                confirm({
                    icon: 'info',
                    title: sucursal.esta_activo ? 'Inhabilitar Sucursal' : 'Habilitar Sucursal',
                    message: `¿Estás seguro de ${sucursal.esta_activo ? 'inhabilitar' : 'habilitar'} la sucursal ${sucursal.nombre}?`,
                    type: sucursal.esta_activo ? 'warning' : 'success',
                    onConfirm: () => {
                        router.patch(
                            route('sucursales.status-update', { sucursal: sucursal.id }),
                            {},
                            {
                                preserveScroll: true,
                                onSuccess: () => { },
                            },
                        );
                    },
                });
            };

            const handleConfirmDelete = () => {
                confirm({
                    title: 'Eliminar Sucursal',
                    message: `¿Estás seguro de eliminar la sucursal ${sucursal.nombre}?`,
                    type: 'warning',
                    onConfirm: () => {
                        router.delete(route('sucursales.delete', { sucursal: sucursal.id }), {
                            preserveScroll: true,
                        });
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

                        {/* Habilitar/Inhabilitar - solo si tiene permiso y NO es principal */}
                        {statusSucursal && !isPrincipal && (
                            <DropdownMenuItem
                                onClick={handleConfirmStatus}
                                className={`cursor-pointer focus:bg-zinc-900 ${sucursal.esta_activo ? 'text-orange-400' : 'text-emerald-400'}`}
                            >
                                <Tag className="mr-2 h-4 w-4" />
                                <span>{sucursal.esta_activo ? 'Inhabilitar' : 'Habilitar'}</span>
                            </DropdownMenuItem>
                        )}

                        {/* Editar - siempre que tenga permiso */}
                        {editSucursal && (
                            <DropdownMenuItem onClick={() => onEdit(sucursal)} className="cursor-pointer focus:bg-zinc-900">
                                <Pencil className="mr-2 h-4 w-4 text-blue-400" />
                                <span>Editar Sucursal</span>
                            </DropdownMenuItem>
                        )}

                        {/* Eliminar - solo si tiene permiso y NO es principal */}
                        {deleteSucursal && !isPrincipal && (
                            <DropdownMenuItem
                                className="cursor-pointer text-rose-500 focus:bg-rose-500/10 focus:text-rose-500"
                                onClick={handleConfirmDelete}
                                disabled={estaActivo}
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                <div className="flex flex-col">
                                    <span>Mover a Papelera</span>
                                    {estaActivo && <span className="text-[9px] text-zinc-500">Debes inhabilitar primero</span>}
                                </div>
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
