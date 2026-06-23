
import { usePermission } from "@/hooks/usePermission";

export const usePerms = () => {
    const { hasPerm } = usePermission();

    return {
        indexLpns: hasPerm('contenedores-lpn.index'),
        createLpns: hasPerm('contenedores-lpn.create'),
        showLpns: hasPerm('contenedores-lpn.show'),
        packingListLpns: hasPerm('contenedores-lpn.packing-list'),
    };
}