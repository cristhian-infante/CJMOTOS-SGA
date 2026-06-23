import { Loader2, MapPin } from 'lucide-react';

interface Props {
    processing: boolean;
    disabled: boolean;
    onCancel: () => void;
}

export function UbicarActions({
    processing,
    disabled,
    onCancel,
}: Props) {
    return (
        <div className="flex justify-end gap-3 pt-6">
            <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
            >
                Cancelar
            </button>

            <button
                type="submit"
                disabled={processing || disabled}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg disabled:opacity-50"
            >
                {processing ? (
                    <Loader2
                        size={16}
                        className="animate-spin"
                    />
                ) : (
                    <MapPin size={16} />
                )}

                Asignar Ubicación
            </button>
        </div>
    );
}