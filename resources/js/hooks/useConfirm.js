// resources/js/Hooks/useConfirm.js
import { useState } from 'react';

export function useConfirm() {
    const [config, setConfig] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => {},
        type: 'info'
    });

    const confirm = (options) => {
        return new Promise((resolve) => {
            setConfig({
                isOpen: true,
                title: options.title || '¿Estás seguro?',
                message: options.message || '',
                type: options.type || 'info',
                onConfirm: () => {
                    setConfig(prev => ({ ...prev, isOpen: false }));
                    resolve(true);
                },
                onCancel: () => {
                    setConfig(prev => ({ ...prev, isOpen: false }));
                    resolve(false);
                }
            });
        });
    };

    return { confirm, config };
}