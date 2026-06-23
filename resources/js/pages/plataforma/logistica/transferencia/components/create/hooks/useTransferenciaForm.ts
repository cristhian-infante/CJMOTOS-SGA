import { router } from "@inertiajs/react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export interface ProductoSeleccionado {
    id: string;
    producto_id: number;
    producto_nombre: string;
    producto_sku: string;
    producto_unidad: string;
    cantidad: number;
    lote_id: number | null;
    unidad_fisica_id: number | null;
}

interface Props {
    userSucursalId: number;
    initialData?: any;
    isEditing?: boolean;
}

export default function useTransferenciaForm({
    userSucursalId,
    initialData,
    isEditing = false,
}: Props) {
    const [tipoSolicitud, setTipoSolicitud] = useState<"ENVIO" | "SOLICITUD">(
        initialData?.tipo_solicitud || "SOLICITUD"
    );

    const [sucursalDestinoId, setSucursalDestinoId] = useState(
        initialData?.sucursal_sin_stock_id?.toString() || ""
    );

    const [motivo, setMotivo] = useState(initialData?.motivo || "reposicion");

    const [observaciones, setObservaciones] = useState(initialData?.observaciones || "");

    const [fechaRequerida, setFechaRequerida] = useState(
        initialData?.fecha_requerida?.split('T')[0] || ""
    );

    const [productosSeleccionados, setProductosSeleccionados] = useState<ProductoSeleccionado[]>([]);

    const [isSubmitting, setIsSubmitting] = useState(false);

    // ✅ Cargar productos cuando se edita
    useEffect(() => {
        if (isEditing && initialData?.detalle_transferencia) {
            const mapeados = initialData.detalle_transferencia.map((detalle: any) => ({
                id: detalle.id?.toString() || crypto.randomUUID(),
                producto_id: detalle.producto_id,
                producto_nombre: detalle.producto?.nombre || "",
                producto_sku: detalle.producto?.codigo_sku || "",
                producto_unidad: detalle.producto?.unidad_medida || "unidad",
                cantidad: detalle.cantidad,
                lote_id: detalle.lote_id,
                unidad_fisica_id: detalle.unidad_fisica_id,
            }));
            setProductosSeleccionados(mapeados);
        }
    }, [isEditing, initialData]);

    const validar = () => {
        if (!sucursalDestinoId) {
            toast.error("Seleccione una sucursal destino");
            return false;
        }

        if (Number(sucursalDestinoId) === userSucursalId && !isEditing) {
            toast.error("No puede seleccionar la misma sucursal");
            return false;
        }

        if (productosSeleccionados.length === 0) {
            toast.error("Debe agregar al menos un producto");
            return false;
        }

        if (tipoSolicitud === "SOLICITUD" && !fechaRequerida && !isEditing) {
            toast.error("Debe indicar una fecha requerida");
            return false;
        }

        for (const producto of productosSeleccionados) {
            if (producto.cantidad <= 0) {
                toast.error(`La cantidad de ${producto.producto_nombre} debe ser mayor a 0`);
                return false;
            }
        }

        return true;
    };

    const submit = () => {
        if (!validar()) return;

        setIsSubmitting(true);

        const detalles = productosSeleccionados.map((item) => ({
            producto_id: item.producto_id,
            lote_id: item.lote_id || null,
            unidad_fisica_id: item.unidad_fisica_id || null,
            cantidad: item.cantidad,
        }));

        let payload: any = {
            tipo_solicitud: tipoSolicitud,
            motivo,
            observaciones,
            detalles: detalles,
        };

        if (tipoSolicitud === "ENVIO") {
            payload = {
                ...payload,
                sucursal_con_stock_id: userSucursalId,
                sucursal_sin_stock_id: Number(sucursalDestinoId),
                sucursal_solicitante_id: null,
                fecha_requerida: null,
            };
        }

        if (tipoSolicitud === "SOLICITUD") {
            payload = {
                ...payload,
                sucursal_con_stock_id: Number(sucursalDestinoId),
                sucursal_solicitante_id: userSucursalId,
                sucursal_sin_stock_id: userSucursalId,
                fecha_requerida: fechaRequerida,
            };
        }

        const url = isEditing
            ? route("transferencias.update", { codigo_transferencia: initialData.codigo_transferencia })
            : route("transferencias.store");

        const method = isEditing ? "put" : "post";

        router[method](url, payload, {
            onSuccess: () => {
                router.visit(route("transferencias.index"));
            },
            onError: (errors) => {
                console.error("Error response:", errors);
                toast.error(isEditing ? "Error al actualizar" : "Error al crear");
            },
            onFinish: () => {
                setIsSubmitting(false);
            },
        });
    };

    return {
        tipoSolicitud,
        setTipoSolicitud,
        sucursalDestinoId,
        setSucursalDestinoId,
        motivo,
        setMotivo,
        observaciones,
        setObservaciones,
        fechaRequerida,
        setFechaRequerida,
        productosSeleccionados,
        setProductosSeleccionados,
        isSubmitting,
        submit,
        isEditing,
    };
}