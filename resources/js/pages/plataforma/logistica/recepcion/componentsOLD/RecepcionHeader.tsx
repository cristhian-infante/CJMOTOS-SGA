// components/RecepcionHeader.tsx
import { Button } from '@/components/ui/button';
import { ArrowLeft, Truck } from 'lucide-react';

interface RecepcionHeaderProps {
    numeroOrden: string;
    onBack: () => void;
}

export const RecepcionHeader = ({ numeroOrden, onBack }: RecepcionHeaderProps) => (
    <header className="flex items-center justify-between border-b bg-white px-4 py-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="min-w-[140px] text-center">
            <span className="block text-[10px] font-black tracking-tighter text-blue-600 uppercase">RECEPCIÓN</span>
            <span className="text-xs font-bold text-gray-500">{numeroOrden}</span>
        </div>
        <Truck className="h-5 w-5 text-blue-500" />
    </header>
);