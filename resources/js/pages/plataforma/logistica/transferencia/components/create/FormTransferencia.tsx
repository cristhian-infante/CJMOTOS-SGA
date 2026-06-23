import { router } from "@inertiajs/react";
import TipoOperacionSection from "./sections/TipoOperacionSection";
import InformacionTransferenciaSection from "./sections/InformacionTransferenciaSection";
import ProductosTransferenciaSection from "./sections/ProductosTransferenciaSection";
import AccionesTransferencia from "./sections/AccionesTransferencia";
import useTransferenciaForm from "./hooks/useTransferenciaForm";
import { Producto, Sucursal } from "../../types/transferencia-create";

interface Props {
    sucursales: Sucursal[];
    productos: Producto[];
    userSucursalId: number;
    initialData?: any;
    isEditing?: boolean;
}

export default function FormTransferencia({ sucursales, productos, userSucursalId, initialData, isEditing = false }: Props) {
    const form = useTransferenciaForm({ userSucursalId, initialData, isEditing });

    return (
        <form onSubmit={(e) => { e.preventDefault(); form.submit(); }} className="space-y-6">
            <TipoOperacionSection
                tipoSolicitud={form.tipoSolicitud}
                onChange={form.setTipoSolicitud}
                disabled={isEditing}
            />

            <InformacionTransferenciaSection
                sucursales={sucursales}
                userSucursalId={userSucursalId}
                tipoSolicitud={form.tipoSolicitud}
                sucursalDestinoId={form.sucursalDestinoId}
                setSucursalDestinoId={form.setSucursalDestinoId}
                motivo={form.motivo}
                setMotivo={form.setMotivo}
                observaciones={form.observaciones}
                setObservaciones={form.setObservaciones}
                fechaRequerida={form.fechaRequerida}
                setFechaRequerida={form.setFechaRequerida}
                isEditing={isEditing}
            />

            <ProductosTransferenciaSection
                productosCatalogo={productos}
                productosSeleccionados={form.productosSeleccionados}
                setProductosSeleccionados={form.setProductosSeleccionados}

            />

            <AccionesTransferencia
                isSubmitting={form.isSubmitting}
                onCancel={() => router.visit(route("transferencias.index"))}
                submitText={isEditing ? "Actualizar" : "Registrar"}
            />
        </form>
    );
}