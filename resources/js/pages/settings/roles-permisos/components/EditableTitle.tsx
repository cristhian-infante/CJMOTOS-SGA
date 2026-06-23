import { usePermission } from '@/hooks/usePermission';
import { Edit3 } from 'lucide-react';


interface EditableTitleProps {
    isEditing: boolean;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
}

export const EditableTitle = ({ isEditing, value, onChange, onBlur }: EditableTitleProps) => {
    const { hasPerm } = usePermission();

    if (hasPerm('roles-permisos.edit')) {
        if (isEditing) {
            return (
                <input
                    autoFocus
                    className="w-full border-b border-blue-600 bg-transparent text-base font-bold uppercase outline-none md:text-xl dark:border-blue-500 dark:text-white"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onBlur={onBlur}
                    onKeyDown={(e) => e.key === 'Enter' && onBlur()}
                />
            );
        }

        return (
            <div
                className="group flex cursor-pointer items-center gap-2 w-full"
                onClick={onBlur}
            >
                <h1 className="text-base font-black tracking-tighter text-zinc-900 uppercase md:text-xl dark:text-zinc-100 break-words flex-1">
                    {value}
                </h1>
                <Edit3 size={14} className="text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100 shrink-0" />
            </div>
        );
    }

    return (
        <h1 className="text-base font-black tracking-tighter text-zinc-900 uppercase md:text-xl dark:text-zinc-100 break-words">
            {value}
        </h1>
    );
};