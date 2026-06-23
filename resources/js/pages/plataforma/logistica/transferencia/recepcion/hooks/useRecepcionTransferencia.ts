// hooks/useRecepcionTransferencia.ts

import { useState } from "react";
import { router } from "@inertiajs/react";
import { toast } from "sonner";
import { useConfirmStore } from "@/stores/useConfirmStore";
import { RecepcionTransferencia } from "../../types/transferencia-recepcion";

export function useRecepcionTransferencia(transferencia: RecepcionTransferencia) {
    const confirm = useConfirmStore((s) => s.confirm);

    const [editMode, setEditMode] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [productosRecibidos, setProductosRecibidos] = useState(
        transferencia.detalle_transferencia.map((detalle) => ({
            id: detalle.id,
            producto_id: detalle.producto_id,
            nombre: detalle.producto.nombre,
            codigo_sku: detalle.producto.codigo_sku,
            cantidad_solicitada: detalle.cantidad,
            cantidad_recibida: detalle.cantidad_recibida ?? detalle.cantidad,
            es_vehiculo: detalle.producto.es_vehiculo === 1,
            lote: detalle.lote?.numero_lote ?? "-",
            lpn: detalle.contenedor_lpn?.codigo_lpn ?? "-",
            unidades: detalle.unidades_fisicas?.map((u: any) => ({ ...u, selected: true })) || [],
            observaciones: detalle.observaciones_recepcion ?? "",
        }))
    );

    const toggleUnidad = (productoIndex: number, unidadIndex: number) => {
        if (!editMode) return;

        const nuevos = [...productosRecibidos];
        const producto = nuevos[productoIndex];

        if (producto.unidades && producto.unidades[unidadIndex]) {
            producto.unidades[unidadIndex].selected = !producto.unidades[unidadIndex].selected;
            producto.cantidad_recibida = producto.unidades.filter((u: any) => u.selected).length;
            setProductosRecibidos(nuevos);
        }
    };

    const seleccionarTodas = (productoIndex: number) => {
        if (!editMode) return;

        const nuevos = [...productosRecibidos];
        const producto = nuevos[productoIndex];

        if (producto.unidades) {
            producto.unidades.forEach((u: any) => u.selected = true);
            producto.cantidad_recibida = producto.unidades.length;
            setProductosRecibidos(nuevos);
        }
    };

    const deseleccionarTodas = (productoIndex: number) => {
        if (!editMode) return;

        const nuevos = [...productosRecibidos];
        const producto = nuevos[productoIndex];

        if (producto.unidades) {
            producto.unidades.forEach((u: any) => u.selected = false);
            producto.cantidad_recibida = 0;
            setProductosRecibidos(nuevos);
        }
    };

    const handleCantidadChange = (index: number, value: string) => {
        if (!editMode) return;

        const nuevos = [...productosRecibidos];
        const cantidad = parseInt(value) || 0;

        if (cantidad > nuevos[index].cantidad_solicitada) {
            toast.warning(`La cantidad no puede superar ${nuevos[index].cantidad_solicitada}`);
            return;
        }

        nuevos[index].cantidad_recibida = cantidad;
        setProductosRecibidos(nuevos);
    };

    const handleObservacionChange = (index: number, value: string) => {
        if (!editMode) return;

        const nuevos = [...productosRecibidos];
        nuevos[index].observaciones = value;
        setProductosRecibidos(nuevos);
    };

    const enviarRecepcion = () => {
        setIsSubmitting(true);

        const productosParaEnviar = productosRecibidos
            .filter(p => p.cantidad_recibida > 0)
            .map(p => ({
                id: p.id,
                cantidad_recibida: p.cantidad_recibida,
                observaciones: p.observaciones,
                ...(p.es_vehiculo && p.unidades && {
                    unidades_seleccionadas: p.unidades.filter((u: any) => u.selected).map((u: any) => u.id),
                }),
            }));

        if (productosParaEnviar.length === 0) {
            toast.error("Debe recibir al menos un producto");
            setIsSubmitting(false);
            return;
        }

        router.post(
            route("transferencias.finalizar-recepcion", {
                codigo_transferencia: transferencia.codigo_transferencia,
            }),
            { productos: productosParaEnviar },
            {
                onFinish: () => setIsSubmitting(false),
                onSuccess: () => { },
                onError: (errors) => { },
            }
        );
    };

    const confirmarRecepcion = () => {
        const productosCero = productosRecibidos.filter(p => p.cantidad_recibida === 0);
        let mensaje = "¿Desea confirmar la recepción?";

        if (productosCero.length > 0) {
            mensaje = `${productosCero.length} producto(s) no serán recibidos. ¿Desea continuar?`;
        }

        confirm({
            title: "Confirmar Recepción",
            message: mensaje,
            icon: "question",
            onConfirm: enviarRecepcion,
        });
    };

    const cancelar = () => {
        router.get(route("transferencias.index"));
    };

    return {
        editMode,
        isSubmitting,
        productosRecibidos,
        totalSolicitado: productosRecibidos.reduce((a, b) => a + b.cantidad_solicitada, 0),
        totalRecibido: productosRecibidos.reduce((a, b) => a + b.cantidad_recibida, 0),
        totalPendiente: productosRecibidos.reduce((a, b) => a + (b.cantidad_solicitada - b.cantidad_recibida), 0),
        handleCantidadChange,
        handleObservacionChange,
        toggleUnidad,
        seleccionarTodas,
        deseleccionarTodas,
        confirmarRecepcion,
        cancelar,
        onToggleEdit: () => setEditMode(!editMode),
    };
}