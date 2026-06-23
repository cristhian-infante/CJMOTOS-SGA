import { Checkbox } from '@/components/ui/checkbox';
import { PERMISSION_LABELS } from '../utils/constants';
import { usePermission } from '@/hooks/usePermission';
import { cn } from '@/lib/utils';

interface MobilePermissionCardProps {
    permName: string;
    active: boolean;
    onToggle: () => void;
}

export const MobilePermissionCard = ({ permName, active, onToggle }: MobilePermissionCardProps) => {
    const { hasPerm } = usePermission();
    const canEdit = hasPerm('roles-permisos.edit');

    const action = permName.split('.').pop() || '';
    const info = PERMISSION_LABELS[action] || {
        label: action.toUpperCase(),
        description: 'SIN DESCRIPCIÓN DISPONIBLE.'
    };

    return (
        <div
            onClick={canEdit ? onToggle : undefined}
            className={cn(
                "flex items-center justify-between py-2 px-1 border-b border-zinc-100 dark:border-zinc-800 last:border-0",
                canEdit && "cursor-pointer active:bg-zinc-50 dark:active:bg-zinc-800/50"
            )}
        >
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <div className={cn(
                        "w-1.5 h-1.5 rounded-full",
                        active ? "bg-blue-500" : "bg-zinc-300 dark:bg-zinc-600"
                    )} />
                    <h4 className="text-[11px] font-bold uppercase truncate">
                        {info.label}
                    </h4>
                </div>
                <p className="text-[9px] text-zinc-500 ml-2.5 truncate">
                    {info.description}
                </p>
            </div>
            <Checkbox
                checked={active}
                onCheckedChange={canEdit ? onToggle : undefined}
                disabled={!canEdit}
                className={cn(
                    "h-4 w-4 shrink-0 ml-2",
                    active && "border-blue-500 bg-blue-500"
                )}
            />
        </div>
    );
};