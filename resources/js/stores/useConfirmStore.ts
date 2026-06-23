// resources/js/stores/useConfirmStore.ts
import { create } from 'zustand';

interface ConfirmOptions {
    icon?: 'trash' | 'edit' | 'lock' | 'info' | 'warning' | 'danger' | 'question';
    title: string;
    message: string;
    description?: React.ReactNode;
    onConfirm: () => void;
    onCancel?: () => void;
    type?: 'danger' | 'info' | 'success' | 'warning' | 'question';
}

interface ConfirmState {
    isOpen: boolean;
    options: ConfirmOptions | null;
    confirm: (options: ConfirmOptions) => void;
    close: () => void;
}

export const useConfirmStore = create<ConfirmState>((set) => ({
    isOpen: false,
    options: null,
    confirm: (options) => set({ isOpen: true, options }),
    close: () => set({ isOpen: false, options: null }),
}));