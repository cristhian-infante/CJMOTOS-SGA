import { Loader2 } from 'lucide-react';

export function LoadingState() {
    return (
        <div className="flex items-center justify-center py-12">
            <Loader2
                className="animate-spin text-indigo-500"
                size={32}
            />

            <span className="ml-3 text-gray-600 dark:text-gray-400">
                Consultando...
            </span>
        </div>
    );
}