// resources/js/components/toast-provider.tsx
import { Toaster } from '@/components/ui/sonner';
import { ReactNode } from 'react';

interface ToastProviderProps {
    children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
    return (
        <>
            {children}
            <Toaster
                position="bottom-right"
                richColors
                closeButton
                duration={3000}
                expand={false}
                visibleToasts={3}
                theme="system" // o 'light', 'dark'
            />
        </>
    );
}
