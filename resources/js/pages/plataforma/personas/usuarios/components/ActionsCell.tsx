import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { usePermission } from '@/hooks/usePermission';
import { useConfirmStore } from '@/stores/useConfirmStore';
import { router } from '@inertiajs/react';
import { DropdownMenuTrigger } from '@radix-ui/react-dropdown-menu';
import { Row } from '@tanstack/react-table';
import { Edit, Lock, MoreHorizontal, Trash2, Unlock, UserX } from 'lucide-react';
import { useState } from 'react';
import { Usuario } from './columns';
import { ResetPassDialog } from './resetPassDialog';

export interface DataTableRowActionsProps {
    row: Row<Usuario>;
    onEdit: (usuario: Usuario) => void;
}

export const DataTableRowActions = ({ row, onEdit }: DataTableRowActionsProps) => {
    const { hasPerm } = usePermission();
    const canUpdateStatus = hasPerm('usuarios.status');
    const canUpdatePassword = hasPerm('usuarios.update-password');
    const canDelete = hasPerm('usuarios.delete');
    const canUpdate = hasPerm('usuarios.edit');

    const usuario = row.original;
    const estaActivo = !!usuario.esta_activo;
    const nombreCompleto = `${usuario.nombres} ${usuario.apellidos}`;

    const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
    const confirm = useConfirmStore((state) => state.confirm);

    // Verificar si tiene al menos un permiso de acción
    const hasAnyActionPerm = canUpdateStatus || canUpdate || canDelete || canUpdatePassword;

    // Si no tiene ningún permiso, no renderizar nada
    if (!hasAnyActionPerm) return null;

    const onDeactivate = () => {
        confirm({
            icon: 'info',
            title: estaActivo ? 'Inhabilitar Usuario' : 'Habilitar Usuario',
            message: `¿Estás seguro de ${estaActivo ? 'inhabilitar' : 'habilitar'} el usuario ${nombreCompleto}?`,
            description: estaActivo
                ? 'Una vez inhabilitado el usuario no podrá iniciar sesión'
                : 'Una vez habilitado el usuario podrá iniciar sesión',
            type: estaActivo ? 'warning' : 'info',
            onConfirm: () => {
                router.patch(route('usuarios.status-update', { usuario: usuario.id }), {}, { preserveScroll: true });
            },
        });
    };

    const onResetPassword = () => {
        setIsResetDialogOpen(true);
    };

    const onDelete = () => {
        confirm({
            icon: 'warning',
            title: 'Eliminar usuario',
            message: `¿Estás seguro de eliminar el usuario ${nombreCompleto}?`,
            description: 'Una vez eliminado el usuario, podrás recuperarlo desde la papelera.',
            type: 'warning',
            onConfirm: () => {
                router.delete(route('usuarios.delete', { usuario: usuario.id }), {
                    preserveScroll: true,
                });
            },
        });
    };

    return (
        <>
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0 text-zinc-400 hover:bg-zinc-800 hover:text-white">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-56 border-zinc-800 bg-zinc-950 text-white shadow-2xl">
                    <DropdownMenuLabel className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
                        Acciones de Usuario
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-zinc-800" />

                    {/* Editar usuario */}
                    {canUpdate && (
                        <DropdownMenuItem onClick={() => onEdit(usuario)} className="cursor-pointer focus:bg-zinc-900" disabled={!estaActivo}>
                            <Edit className="mr-2 h-4 w-4 text-emerald-400" />
                            <div className="flex flex-col">
                                <span>Editar usuario</span>
                                {!estaActivo && <span className="text-[9px] text-zinc-500">No se puede editar usuario inactivo</span>}
                            </div>
                        </DropdownMenuItem>
                    )}

                    {/* Resetear contraseña */}
                    {canUpdatePassword && (
                        <DropdownMenuItem onClick={onResetPassword} className="cursor-pointer focus:bg-zinc-900" disabled={!estaActivo}>
                            <Lock className="mr-2 h-4 w-4 text-amber-400" />
                            <div className="flex flex-col">
                                <span>Resetear contraseña</span>
                                {!estaActivo && <span className="text-[9px] text-zinc-500">No se puede resetear contraseña de usuario inactivo</span>}
                            </div>
                        </DropdownMenuItem>
                    )}

                    {/* Activar/Desactivar */}
                    {canUpdateStatus && (
                        <DropdownMenuItem
                            onClick={onDeactivate}
                            className={`cursor-pointer focus:bg-zinc-900 ${estaActivo ? 'text-orange-400' : 'text-emerald-400'}`}
                        >
                            {estaActivo ? (
                                <>
                                    <UserX className="mr-2 h-4 w-4" />
                                    <span>Dar de baja</span>
                                </>
                            ) : (
                                <>
                                    <Unlock className="mr-2 h-4 w-4" />
                                    <span>Reactivar usuario</span>
                                </>
                            )}
                        </DropdownMenuItem>
                    )}

                    {/* Eliminar usuario - Solo visible si tiene permiso y el usuario está inactivo */}
                    {canDelete && !estaActivo && (
                        <>
                            <DropdownMenuSeparator className="bg-zinc-800" />
                            <DropdownMenuItem onClick={onDelete} className="cursor-pointer text-rose-500 focus:bg-rose-500/10 focus:text-rose-500">
                                <Trash2 className="mr-2 h-4 w-4" />
                                <div className="flex flex-col">
                                    <span>Eliminar usuario</span>
                                    <span className="text-[9px] text-zinc-500">Esta acción es permanente</span>
                                </div>
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

            <ResetPassDialog
                userId={usuario.id}
                userName={nombreCompleto}
                open={isResetDialogOpen}
                onOpenChange={setIsResetDialogOpen}
                onSuccess={() => setIsResetDialogOpen(false)}
            />
        </>
    );
};
