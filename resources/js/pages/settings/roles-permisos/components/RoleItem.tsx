import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { usePermission } from '@/hooks/usePermission';
import { useConfirmStore } from '@/stores/useConfirmStore';
import { cn } from '@/lib/utils';
import { Shield, Circle, Trash2 } from 'lucide-react';
import { router } from '@inertiajs/react';

interface RoleItemProps {
    role: {
        id: number;
        name: string;
        permissions: Array<{ name: string }>;
    };
    isSelected: boolean;
    onSelect: () => void;
    isBulkSelected: boolean;
    onBulkToggle: (value: boolean) => void;
    onRoleDeleted: (id: number) => void;
}

export const RoleItem = ({ role, isSelected, onSelect, isBulkSelected, onBulkToggle, onRoleDeleted }: RoleItemProps) => {
    const { hasPerm } = usePermission();
    const confirm = useConfirmStore((state) => state.confirm);

    const hasDeletePerm = hasPerm('roles-permisos.delete');
    const hasEditPerm = hasPerm('roles-permisos.edit');

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();

        confirm({
            title: '¿Eliminar rol?',
            message: `Estás a punto de eliminar el rol "${role.name}". Esta acción no se puede deshacer.`,
            onConfirm: () => {
                router.delete(route('roles-permisos.destroy', role.id), {
                    onSuccess: () => {
                        if (onRoleDeleted) onRoleDeleted(role.id);
                    },
                });
            },
        });
    };

    // Si no tiene permiso de eliminar ni de editar (para checkbox), mostrar versión simple
    if (!hasDeletePerm && !hasEditPerm) {
        return (
            <div
                className={cn(
                    'group relative flex cursor-pointer items-center justify-between rounded-md transition-all duration-200',
                    isSelected
                        ? 'bg-gradient-to-r from-blue-50 to-white dark:from-blue-950/30 dark:to-transparent border-l-4 border-l-blue-600 dark:border-l-blue-500'
                        : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/50 border-l-4 border-l-transparent',
                    'pl-3 pr-2 py-2'
                )}
                onClick={onSelect}
            >
                <div className="flex items-center gap-3 flex-1">
                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <p className={cn(
                                'text-[11px] font-bold tracking-tight uppercase transition-colors',
                                isSelected
                                    ? 'text-blue-700 dark:text-blue-400'
                                    : 'text-zinc-700 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-200'
                            )}>
                                {role.name}
                            </p>
                            {isSelected && (
                                <Circle className="h-1.5 w-1.5 fill-blue-600 text-blue-600 dark:fill-blue-500 dark:text-blue-500" />
                            )}
                        </div>
                        <div className="flex items-center gap-1 opacity-60">
                            <Shield size={10} className={isSelected ? 'text-blue-600 dark:text-blue-400' : ''} />
                            <span className={cn(
                                'text-[9px]',
                                isSelected ? 'text-blue-600 dark:text-blue-400' : ''
                            )}>
                                {role.permissions.length} PERMISOS
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Versión completa con checkbox y botón de eliminar
    return (
        <div
            className={cn(
                'group relative flex cursor-pointer items-center justify-between rounded-md transition-all duration-200',
                isSelected
                    ? 'bg-gradient-to-r from-blue-50 to-white dark:from-blue-950/30 dark:to-transparent border-l-4 border-l-blue-600 dark:border-l-blue-500'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/50 border-l-4 border-l-transparent',
                'pl-3 pr-2 py-2'
            )}
            onClick={onSelect}
        >
            <div className="flex items-center gap-3 flex-1">
                <div onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                        checked={isBulkSelected}
                        onCheckedChange={onBulkToggle}
                        className="border-zinc-300 dark:border-zinc-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                    />
                </div>

                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <p className={cn(
                            'text-[11px] font-bold tracking-tight uppercase transition-colors',
                            isSelected
                                ? 'text-blue-700 dark:text-blue-400'
                                : 'text-zinc-700 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-200'
                        )}>
                            {role.name}
                        </p>
                        {isSelected && (
                            <Circle className="h-1.5 w-1.5 fill-blue-600 text-blue-600 dark:fill-blue-500 dark:text-blue-500" />
                        )}
                    </div>
                    <div className="flex items-center gap-1 opacity-60">
                        <Shield size={10} className={isSelected ? 'text-blue-600 dark:text-blue-400' : ''} />
                        <span className={cn(
                            'text-[9px]',
                            isSelected ? 'text-blue-600 dark:text-blue-400' : ''
                        )}>
                            {role.permissions.length} PERMISOS
                        </span>
                    </div>
                </div>

                {/* Botón de eliminar individual - solo visible con permiso */}
                {hasDeletePerm && (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 shrink-0"
                        onClick={handleDelete}
                    >
                        <Trash2 size={14} />
                    </Button>
                )}
            </div>
        </div>
    );
};