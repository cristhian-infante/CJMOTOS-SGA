import { useEffect, useState } from 'react';
import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    // Obtenemos el nombre de la app desde el entorno de Vite
    const appName = import.meta.env.VITE_APP_NAME || 'Sistemas';
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        // Detectar el tema actual
        const checkTheme = () => {
            const dark = document.documentElement.classList.contains('dark');
            setIsDark(dark);
        };

        checkTheme();

        // Observar cambios en el tema
        const observer = new MutationObserver(checkTheme);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class']
        });

        return () => observer.disconnect();
    }, []);

    return (
        <div className="flex items-center gap-3">
            <div>
                <AppLogoIcon />
            </div>
            <div className="flex flex-col justify-center">
                <span className={`truncate text-sm leading-none font-bold tracking-tight ${
                    isDark ? 'text-white' : 'text-gray-900'
                }`}>
                    {appName}
                </span>
            </div>
        </div>
    );
}