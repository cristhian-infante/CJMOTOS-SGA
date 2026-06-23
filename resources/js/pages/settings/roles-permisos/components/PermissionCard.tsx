import { Checkbox } from '@/components/ui/checkbox';
import { PERMISSION_LABELS } from '../utils/constants';
import { usePermission } from '@/hooks/usePermission';

interface PermissionCardProps {
    permName: string;
    active: boolean;
    onToggle: () => void;
}

export const PermissionCard = ({ permName, active, onToggle }: PermissionCardProps) => {
    const { hasPerm } = usePermission();
    const canEdit = hasPerm('roles-permisos.edit');

    const action = permName.split('.').pop() || '';
    const info = PERMISSION_LABELS[action] || {
        label: action.toUpperCase(),
        description: 'SIN DESCRIPCIÓN DISPONIBLE.'
    };

    // Estilos dinámicos según el estado
    const cardStyles = active
        ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500/20 dark:border-blue-500 dark:bg-blue-900/20'
        : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950/20';

    const interactiveStyles = canEdit
        ? 'cursor-pointer hover:shadow-md hover:scale-[1.02] active:scale-[0.98] hover:border-zinc-300 dark:hover:border-zinc-700'
        : 'cursor-default opacity-80'; // Un poco de transparencia si es solo lectura

    return (
        <div
            onClick={canEdit ? onToggle : undefined}
            className={`
                group relative rounded-xl border p-4 
                transition-all duration-200 ease-in-out 
                ${cardStyles} ${interactiveStyles}
            `}
        >
            {/* Indicador lateral sutil para activos */}
            {active && (
                <div className={`absolute left-0 top-1/2 -translate-y-1/2 h-1/2 w-1 rounded-r-full 
                    ${canEdit ? 'bg-blue-500' : 'bg-zinc-400'}`}
                />
            )}

            <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 pl-1">
                    <h3 className={`
                        text-[11px] leading-none font-bold tracking-wider uppercase transition-colors
                        ${active
                            ? 'text-blue-700 dark:text-blue-300'
                            : 'text-zinc-500 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-200'
                        }
                        ${!canEdit && 'text-zinc-400 dark:text-zinc-500'}
                    `}>
                        {info.label}
                    </h3>
                    <p className={`
                        text-[10px] leading-tight transition-colors line-clamp-2
                        ${active
                            ? 'text-blue-900/60 dark:text-blue-300/60'
                            : 'text-zinc-400 group-hover:text-zinc-600 dark:text-zinc-500'
                        }
                    `}>
                        {info.description}
                    </p>
                </div>

                {/* Solo renderizamos el Checkbox si puede editar, o lo mostramos deshabilitado */}
                <div className="flex items-center justify-center">
                    <Checkbox
                        checked={active}
                        onCheckedChange={canEdit ? onToggle : undefined}
                        disabled={!canEdit}
                        className={`
                            h-5 w-5 transition-all duration-300
                            ${active
                                ? 'border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                                : 'border-zinc-300 bg-transparent dark:border-zinc-600'
                            }
                            ${!canEdit && 'opacity-50 cursor-not-allowed'}
                        `}
                    />
                </div>
            </div>
        </div>
    );
};