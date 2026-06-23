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
import { MoreHorizontal, RotateCcw, Trash2 } from 'lucide-react';

export const ActionsCellTrash = ({ row }: { row: any }) => {
    const { hasPerm } = usePermission();
    const canRestore = hasPerm('categorias.restore');
    const canDelete = hasPerm('categorias.delete');
    const confirm = useConfirmStore((state) => state.confirm);

    const handleRestore = (id: number) => {
        confirm({
            icon: 'info',
            title: 'Restaurar categoria',
            message: `¿Estás seguro de restaurar la categoria ${row.original.nombre}?`,
            type: 'success',
            onConfirm: () => {
                router.patch(route('categorias.restore', { categoria: row.original.id }), {}, { preserveScroll: true });
            },
        });
    };
    const handleDelete = (id: number) => {
        confirm({
            icon: 'warning',
            title: 'Eliminar permanentemente',
            message: `¿Estás seguro de eliminar permanentemente la categoria ${row.original.nombre}?`,
            description: 'Esta acción no se puede deshacer',
            type: 'warning',
            onConfirm: () => {
                router.delete(route('categorias.force-delete', { categoria: row.original.id }), { preserveScroll: true });
            },
        });
    };
    return (
        <div>
            <>
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 text-zinc-400 hover:bg-zinc-800 hover:text-white">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 border-zinc-800 bg-zinc-950 text-white shadow-2xl">
                        <DropdownMenuLabel className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
                            Acciones de categorias eliminadas
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-zinc-800" />

                        {/* Restaurar categoria */}
                        {canRestore && (
                            <DropdownMenuItem
                                onClick={() => handleRestore(row.original.id)}
                                className={`cursor-pointer text-emerald-400 focus:bg-zinc-900`}
                            >
                                <RotateCcw className="mr-2 h-4 w-4" />
                                <span>Reactivar categoria</span>
                            </DropdownMenuItem>
                        )}

                        {/* Eliminar categoria */}
                        {canDelete && (
                            <DropdownMenuItem
                                onClick={() => handleDelete(row.original.id)}
                                className="cursor-pointer text-rose-500 focus:bg-rose-500/10 focus:text-rose-500"
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                <div className="flex flex-col">
                                    <span>Eliminar permanentemente</span>
                                </div>
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </>
        </div>
    );
};
