// components/StepView.tsx
import { Button } from '@/components/ui/button';
import { ReactNode } from 'react';

interface StepViewProps {
    title: string;
    icon: ReactNode;
    color: string;
    onStart: () => void;
}

export const StepView = ({ title, icon, color, onStart }: StepViewProps) => (
    <div className="w-full space-y-6 text-center text-zinc-800 dark:text-zinc-100">
        <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${color} text-white shadow-lg`}>
            {icon}
        </div>
        <h2 className="text-xl font-black uppercase italic">{title}</h2>
        <Button onClick={onStart} className={`h-16 w-full rounded-2xl ${color} text-lg font-black text-white`}>
            ESCANEAR CÓDIGO
        </Button>
    </div>
);