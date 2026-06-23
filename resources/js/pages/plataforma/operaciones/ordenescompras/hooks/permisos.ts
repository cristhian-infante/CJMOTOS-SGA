import { usePermission } from "@/hooks/usePermission";


export const usePerms = () => {
    const { hasPerm } = usePermission();

    return {
        indexOrdenesCompra: hasPerm('ordenesCompras.index'),
        createOrdenesCompra: hasPerm('ordenesCompras.create'),
        storeOrdenesCompra: hasPerm('ordenesCompras.store'),
        showOrdenesCompra: hasPerm('ordenesCompras.show'),
        editOrdenesCompra: hasPerm('ordenesCompras.edit'),
        updateOrdenesCompra: hasPerm('ordenesCompras.update'),
        importOrdenesCompra: hasPerm('ordenesCompras.import'),
        prepararRecepcionOrdenesCompra: hasPerm('ordenesCompras.prepararRecepcion'),
        recepcionarOrdenesCompra: hasPerm('ordenesCompras.recepcionar'),
        printOrdenesCompra: hasPerm('ordenesCompras.print'),
        exportOrdenesCompra: hasPerm('ordenesCompras.export'),
        anularOrdenesCompra: hasPerm('ordenesCompras.anular-oc'),
        verificarOrdenesCompra: hasPerm('ordenesCompras.verificar-oc'),
        cambiarEstadoOrdenesCompra: hasPerm('ordenesCompras.cambiar-estado'),
    };
}