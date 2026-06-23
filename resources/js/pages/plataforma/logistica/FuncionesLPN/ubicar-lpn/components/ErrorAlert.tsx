import { AlertCircle } from 'lucide-react';

interface Props {
    message: string;
}

export function ErrorAlert({ message }: Props) {
    return (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
            <AlertCircle
                className="text-red-500 shrink-0 mt-0.5"
                size={18}
            />

            <p className="text-red-700 dark:text-red-300 text-sm">
                {message}
            </p>
        </div>
    );
}