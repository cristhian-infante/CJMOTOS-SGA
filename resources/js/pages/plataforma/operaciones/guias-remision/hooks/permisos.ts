import { usePermission } from "@/hooks/usePermission";

export function usePermisosGuiasRemision() {
    const Perms = usePermission();
    return {
        canCreate: Perms.hasPerm('guias-remision.create'),
    };
}
