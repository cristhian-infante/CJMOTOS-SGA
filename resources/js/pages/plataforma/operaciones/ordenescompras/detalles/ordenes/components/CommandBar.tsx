import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CommandBarProps {
    numeroOrden: string;
    onPrint: () => void;
}

export default function CommandBar({ numeroOrden, onPrint }: CommandBarProps) {
    return (
        <div className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-3.5 rounded-xl shadow-sm print:hidden">
            <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                    Gestión Documentaria
                </span>
            </div>
            <div className="flex gap-2">
                <Button
                    onClick={onPrint}
                    variant="default"
                    size="sm"
                    className="h-9 font-bold bg-blue-600 text-white hover:bg-blue-700 gap-2 shadow-sm"
                >
                    <Printer className="h-4 w-4" />
                    Imprimir Orden de Compra
                </Button>
            </div>
        </div>
    );
}