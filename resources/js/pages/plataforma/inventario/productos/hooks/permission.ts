
import { usePermission } from "@/hooks/usePermission";

export const usePerms = () => {
    const { hasPerm } = usePermission();

    return {
        indexProductos: hasPerm('productos.index'),
        viewProductos: hasPerm('productos.view'),
        createProductos: hasPerm('productos.create'),
        editProductos: hasPerm('productos.edit'),
        updateProductos: hasPerm('productos.update'),
        deleteProductos: hasPerm('productos.delete'),
        restoreProductos: hasPerm('productos.restore'),
        forceDeleteProductos: hasPerm('productos.force-delete'),
        statusProductos: hasPerm('productos.status'),
        viewTrashProductos: hasPerm('productos.view-trash'),
        storeProductos: hasPerm('productos.store'),

        //ficha tecnica
        indexFichaTecnica: hasPerm('ficha-tecnica.index'),
        viewFichaTecnica: hasPerm('ficha-tecnica.view'),
        createFichaTecnica: hasPerm('ficha-tecnica.create'),
        editFichaTecnica: hasPerm('ficha-tecnica.edit'),
        updateFichaTecnica: hasPerm('ficha-tecnica.update'),
        deleteFichaTecnica: hasPerm('ficha-tecnica.delete'),
        restoreFichaTecnica: hasPerm('ficha-tecnica.restore'),
        forceDeleteFichaTecnica: hasPerm('ficha-tecnica.force-delete'),
        viewTrashFichaTecnica: hasPerm('ficha-tecnica.view-trash'),
        storeFichaTecnica: hasPerm('ficha-tecnica.store'),
    };
}