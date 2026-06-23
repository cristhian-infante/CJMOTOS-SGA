// body-show.tsx (con espaciado mejorado)
import { useState } from "react";
import StockSucursalDialog from "./components/stock-sucursal-dialog";
import ProductoHeader from "./components/producto-header";
import ProductoInventarioSucursal from "./components/producto-inventario-sucursal";
import ProductoAuditoria from "./components/producto-auditoria";
import ProductoFichaTecnica from "./components/producto-ficha-tecnica";
import ProductoResumenCards from "./components/producto-resumen-cards";

interface Props {
    producto: any;
    resumen: any;
    sucursales: any[];
    unidades: any[];
    sucursal_actual_id: number;
}

export default function BodyShow({
    producto,
    resumen,
    sucursales,
    unidades,
    sucursal_actual_id,
}: Props) {
    const [sucursalSeleccionada, setSucursalSeleccionada] = useState(
        sucursal_actual_id.toString()
    );
    const [open, setOpen] = useState(false);

    const unidadesFiltradas = unidades.filter(
        (u) => String(u.sucursal_id) === sucursalSeleccionada
    );

    const sucursalActual = sucursales.find(
        (s) => String(s.id) === sucursalSeleccionada
    );

    return (
        <div className="space-y-6">
            {/* Header del producto */}
            <ProductoHeader producto={producto} />

            {/* Tarjetas de resumen */}
            <ProductoResumenCards resumen={resumen} />

            {/* Inventario por sucursal */}
            <ProductoInventarioSucursal
                sucursales={sucursales}
                sucursalSeleccionada={sucursalSeleccionada}
                setSucursalSeleccionada={setSucursalSeleccionada}
                stockSucursal={sucursalActual?.stock ?? 0}
                nombreSucursal={sucursalActual?.nombre ?? "-"}
                onVerDetalle={() => setOpen(true)}
            />

            {/* Ficha Técnica (solo vehículos) */}
            {producto.es_vehiculo === 1 && producto.especificaciones && (
                <ProductoFichaTecnica especificaciones={producto.especificaciones} />
            )}

            {/* Auditoría */}
            <ProductoAuditoria producto={producto} />

            {/* Modal de detalle */}
            <StockSucursalDialog
                open={open}
                onOpenChange={setOpen}
                producto={producto}
                unidades={unidadesFiltradas}
                titulo={`Detalle de stock - ${sucursalActual?.nombre}`}
            />
        </div>
    );
}