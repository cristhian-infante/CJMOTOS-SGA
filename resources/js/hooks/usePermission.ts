// resources/js/Hooks/usePermission.ts
import { usePage } from '@inertiajs/react';
import { useMemo } from 'react';

// IDs fijos de roles del sistema (deben coincidir con tu base de datos)
const ROLE_IDS = {
    SUPER_ADMIN: 1,
    ADMIN: 2,
    GERENTE_SUCURSAL: 3,
    GERENTE_INVENTARIO: 4,
    VENDEDOR: 5,
    ALMACENERO: 6,
    USUARIO: 7,
} as const;

export function usePermission() {
    const { auth } = usePage().props;

    // Obtener permisos y IDs de roles del usuario
    const userPermissions = auth?.user?.permissions || [];
    const userRoleIds = auth?.user?.role_ids || []; // Array de IDs de roles
    const userRoleNames = auth?.user?.roles || []; // Mantenemos los nombres por si acaso

    // Verificar roles por ID (mucho más seguro)
    const isSuperAdmin = userRoleIds.includes(ROLE_IDS.SUPER_ADMIN);
    const isAdmin = userRoleIds.includes(ROLE_IDS.ADMIN);

    // Función para verificar si el usuario tiene un permiso específico
    const hasPerm = useMemo(() => {
        return (permission: string | string[]): boolean => {
            // SOLO Super Admin tiene acceso a todo (Admin ya no tiene poder total)
            if (isSuperAdmin) {
                return true;
            }

            // Si no hay permisos definidos
            if (!userPermissions.length) return false;

            // Verificar permiso (puede ser string o array)
            if (Array.isArray(permission)) {
                return permission.some(p => userPermissions.includes(p));
            }

            return userPermissions.includes(permission);
        };
    }, [userPermissions, isSuperAdmin]);

    // Función para verificar si el usuario tiene un rol específico (por nombre)
    const hasRole = useMemo(() => {
        return (role: string | string[]): boolean => {
            if (Array.isArray(role)) {
                return role.some(r => userRoleNames.includes(r));
            }
            return userRoleNames.includes(role);
        };
    }, [userRoleNames]);

    // Función para verificar si tiene cualquiera de los roles enviados (por nombre)
    const hasAnyRole = useMemo(() => {
        return (roles: string[]): boolean => {
            return roles.some(role => userRoleNames.includes(role));
        };
    }, [userRoleNames]);

    // Función para verificar por ID (más seguro)
    const hasRoleById = useMemo(() => {
        return (roleId: number | number[]): boolean => {
            if (Array.isArray(roleId)) {
                return roleId.some(id => userRoleIds.includes(id));
            }
            return userRoleIds.includes(roleId);
        };
    }, [userRoleIds]);

    return {
        hasPerm,
        hasRole,
        hasAnyRole,
        hasRoleById,
        isSuperAdmin,
        isAdmin,
        // Exponemos los IDs por si se necesitan
        roleIds: userRoleIds,
        ROLE_IDS
    };
}