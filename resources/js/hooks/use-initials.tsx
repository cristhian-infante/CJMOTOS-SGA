// hooks/use-initials.tsx
import { type User } from '@/types';

export function useInitials() {
    const getInitials = (user: User | string): string => {
        // Si es un string (para compatibilidad)
        if (typeof user === 'string') {
            const names = user.trim().split(' ');
            if (names.length === 0) return '';
            if (names.length === 1) return names[0].charAt(0).toUpperCase();
            // Tomar primera letra del primer nombre y primera letra del segundo nombre/apellido
            return `${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase();
        }

        // Si es un objeto User, usar nombre y apellido
        if (!user) return '';

        const nombre = user.nombre?.trim() || '';
        const apellido = user.apellido?.trim() || '';

        // Si tiene nombre y apellido
        if (nombre && apellido) {
            // Tomar primera letra del nombre y primera letra del apellido
            return `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase();
        }

        // Si solo tiene nombre
        if (nombre) {
            const nombreParts = nombre.split(' ');
            if (nombreParts.length >= 2) {
                return `${nombreParts[0].charAt(0)}${nombreParts[1].charAt(0)}`.toUpperCase();
            }
            return nombre.charAt(0).toUpperCase();
        }

        // Si solo tiene apellido
        if (apellido) {
            return apellido.charAt(0).toUpperCase();
        }

        // Fallback: usar username o email
        return (user.username || user.email || '?').charAt(0).toUpperCase();
    };

    return getInitials;
}
