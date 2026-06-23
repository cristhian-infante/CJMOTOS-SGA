// resources/js/components/global-confirm-dialog.tsx
import { useConfirmStore } from '@/stores/useConfirmStore';
import { Edit, Info, Lock, Trash2, TriangleAlert } from 'lucide-react';

const IconMap = {
    warning: <TriangleAlert className="h-6 w-6 text-amber-400" />,
    trash: <Trash2 className="h-6 w-6 text-rose-500" />,
    edit: <Edit className="h-6 w-6 text-blue-400" />,
    lock: <Lock className="h-6 w-6 text-amber-400" />,
    info: <Info className="h-6 w-6 text-blue-400" />,
};

export function GlobalConfirmDialog() {
    const { isOpen, options, close } = useConfirmStore();

    if (!isOpen || !options) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm transition-opacity">
            <div className="mx-4 w-full max-w-sm rounded-xl border border-zinc-800 bg-[#09090b] p-6 text-white shadow-2xl">
                <div className="mb-4 flex items-center gap-3">
                    {options.icon && IconMap[options.icon]}
                    <h2 className="text-xl font-bold tracking-tight">{options.title}</h2>
                </div>

                <div className="space-y-2">
                    <p className="leading-snug font-medium text-zinc-200">{options.message}</p>

                    {/* Descripción con estilo atenuado */}
                    {options.description && <p className="text-sm leading-relaxed text-zinc-400">{options.description}</p>}
                </div>

                <div className="mt-8 flex justify-end gap-3">
                    <button
                        onClick={close}
                        className="flex-1 rounded-lg border border-transparent px-4 py-2.5 text-sm font-semibold text-zinc-400 transition hover:border-zinc-800 hover:bg-zinc-900 hover:text-white"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={() => {
                            options.onConfirm();
                            close();
                        }}
                        className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold text-white shadow-lg transition active:scale-95 ${
                            options.type === 'danger' || options.type === 'warning'
                                ? 'bg-orange-600 shadow-orange-900/20 hover:bg-orange-700'
                                : 'bg-blue-600 shadow-blue-900/20 hover:bg-blue-700'
                        }`}
                    >
                        Confirmar
                    </button>
                </div>
            </div>
        </div>
    );
}
