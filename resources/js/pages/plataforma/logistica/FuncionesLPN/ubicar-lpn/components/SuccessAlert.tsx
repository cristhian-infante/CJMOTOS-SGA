import { CheckCircle } from 'lucide-react';

interface Props {
    message: string;
}

export function SuccessAlert({ message }: Props) {
    return (
        <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
            <CheckCircle
                className="text-green-500 shrink-0 mt-0.5"
                size={18}
            />

            <p className="text-green-700 dark:text-green-300 text-sm">
                {message}
            </p>
        </div>
    );
}