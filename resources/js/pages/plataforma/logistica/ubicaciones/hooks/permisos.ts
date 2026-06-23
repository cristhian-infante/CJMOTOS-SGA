// hooks/usePerms.ts
import { usePermission } from "@/hooks/usePermission";

export const usePerms = () => {
    const { hasPerm } = usePermission();

    return {
        indexUbicaciones: hasPerm('ubicaciones.index'), //ver en el nav
        trashUbicaciones: hasPerm('ubicaciones.view-trash'), //ver papelera
        createUbicaciones: hasPerm('ubicaciones.create'), //crear ubicaciones
        editUbicaciones: hasPerm('ubicaciones.edit'), //editar ubicaciones
        deleteUbicaciones: hasPerm('ubicaciones.delete'), //eliminar ubicaciones
        showUbicaciones: hasPerm('ubicaciones.show'), //mostrar ubicaciones
        updateUbicaciones: hasPerm('ubicaciones.update'), //actualizar ubicaciones
        restoreUbicaciones: hasPerm('ubicaciones.restore'), //restaurar ubicaciones
        forceDeleteUbicaciones: hasPerm('ubicaciones.force-delete'), //eliminar definitivamente ubicaciones
    };
};