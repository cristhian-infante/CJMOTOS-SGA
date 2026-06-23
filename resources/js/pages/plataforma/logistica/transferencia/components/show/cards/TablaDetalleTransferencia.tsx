import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TransferenciaShow } from "../../../types/transferencia-show";

interface Props {
    detalle_transferencia: TransferenciaShow;
}

export default function TablaDetalleTransferencia({
    detalle_transferencia,
}: Props) {
    const esSolicitud =
        detalle_transferencia.tipo_solicitud === "SOLICITUD";

    const esTransferencia =
        detalle_transferencia.tipo_solicitud === "ENVIO";

    const productosGenerales =
        detalle_transferencia.detalle_transferencia.filter(
            (item) => !item.producto.es_vehiculo
        );

    const vehiculos =
        detalle_transferencia.detalle_transferencia.filter(
            (item) => item.producto.es_vehiculo
        );

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    {esSolicitud
                        ? "Detalle de Solicitud"
                        : "Detalle de Transferencia"}

                    <Badge
                        variant={
                            esSolicitud ? "secondary" : "outline"
                        }
                    >
                        {esSolicitud ? "Solicitud" : "Transferencia"}
                    </Badge>
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-8">
                {/* PRODUCTOS GENERALES */}
                {productosGenerales.length > 0 && (
                    <div>
                        <h3 className="mb-3 text-sm font-semibold">
                            📦 Productos Generales
                        </h3>

                        <div className="rounded-md border overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-muted">
                                    <tr>
                                        <th className="p-3 text-left">
                                            SKU
                                        </th>

                                        <th className="p-3 text-left">
                                            Producto
                                        </th>

                                        {!esSolicitud && (
                                            <>
                                                <th className="p-3 text-left">
                                                    Lote
                                                </th>

                                                <th className="p-3 text-left">
                                                    LPN
                                                </th>
                                            </>
                                        )}

                                        <th className="p-3 text-center">
                                            Cantidad
                                        </th>

                                        {esTransferencia && (
                                            <th className="p-3 text-center">
                                                Recibido
                                            </th>
                                        )}
                                    </tr>
                                </thead>

                                <tbody>
                                    {productosGenerales.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="border-t"
                                        >
                                            <td className="p-3 font-mono">
                                                {
                                                    item.producto
                                                        .codigo_sku
                                                }
                                            </td>

                                            <td className="p-3">
                                                {item.producto.nombre}
                                            </td>

                                            {!esSolicitud && (
                                                <>
                                                    <td className="p-3">
                                                        {item.lote
                                                            ?.numero_lote ??
                                                            "-"}
                                                    </td>

                                                    <td className="p-3 font-mono">
                                                        {item
                                                            .contenedor_lpn
                                                            ?.codigo_lpn ??
                                                            "-"}
                                                    </td>
                                                </>
                                            )}

                                            <td className="p-3 text-center font-medium">
                                                {item.cantidad}
                                            </td>

                                            {esTransferencia && (
                                                <td className="p-3 text-center">
                                                    {item.cantidad_recibida ??
                                                        0}
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* VEHICULOS */}
                {vehiculos.length > 0 && (
                    <div>
                        <h3 className="mb-3 text-sm font-semibold">
                            🏍️ Vehículos
                        </h3>

                        <div className="rounded-md border overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-muted">
                                    <tr>
                                        <th className="p-3 text-left">
                                            SKU
                                        </th>

                                        <th className="p-3 text-left">
                                            Producto
                                        </th>

                                        {esSolicitud ? (
                                            <th className="p-3 text-center">
                                                Cantidad
                                            </th>
                                        ) : (
                                            <>
                                                <th className="p-3 text-left">
                                                    Lote
                                                </th>

                                                <th className="p-3 text-left">
                                                    Chasis
                                                </th>

                                                <th className="p-3 text-left">
                                                    Motor
                                                </th>

                                                <th className="p-3 text-left">
                                                    Color
                                                </th>

                                                <th className="p-3 text-left">
                                                    LPN
                                                </th>

                                                <th className="p-3 text-center">
                                                    Cantidad
                                                </th>

                                                <th className="p-3 text-center">
                                                    Recibido
                                                </th>
                                            </>
                                        )}
                                    </tr>
                                </thead>

                                <tbody>
                                    {vehiculos.map((item) => {
                                        if (esSolicitud) {
                                            return (
                                                <tr
                                                    key={item.id}
                                                    className="border-t"
                                                >
                                                    <td className="p-3 font-mono">
                                                        {
                                                            item
                                                                .producto
                                                                .codigo_sku
                                                        }
                                                    </td>

                                                    <td className="p-3">
                                                        {
                                                            item
                                                                .producto
                                                                .nombre
                                                        }
                                                    </td>

                                                    <td className="p-3 text-center font-medium">
                                                        {
                                                            item.cantidad
                                                        }
                                                    </td>
                                                </tr>
                                            );
                                        }

                                        const unidades =
                                            item.unidades_fisicas ?? [];

                                        return unidades.map(
                                            (unidad, index) => (
                                                <tr
                                                    key={`${item.id}-${unidad.id}`}
                                                    className="border-t"
                                                >
                                                    {index === 0 && (
                                                        <>
                                                            <td
                                                                rowSpan={
                                                                    unidades.length
                                                                }
                                                                className="p-3 font-mono align-top"
                                                            >
                                                                {
                                                                    item
                                                                        .producto
                                                                        .codigo_sku
                                                                }
                                                            </td>

                                                            <td
                                                                rowSpan={
                                                                    unidades.length
                                                                }
                                                                className="p-3 align-top"
                                                            >
                                                                {
                                                                    item
                                                                        .producto
                                                                        .nombre
                                                                }
                                                            </td>

                                                            <td
                                                                rowSpan={
                                                                    unidades.length
                                                                }
                                                                className="p-3 align-top"
                                                            >
                                                                {item
                                                                    .lote
                                                                    ?.numero_lote ??
                                                                    "-"}
                                                            </td>
                                                        </>
                                                    )}

                                                    <td className="p-3 font-mono">
                                                        {
                                                            unidad.nro_serie_chasis
                                                        }
                                                    </td>

                                                    <td className="p-3 font-mono">
                                                        {
                                                            unidad.nro_motor
                                                        }
                                                    </td>

                                                    <td className="p-3">
                                                        {unidad.color_nombre ??
                                                            "-"}
                                                    </td>

                                                    {index === 0 && (
                                                        <>
                                                            <td
                                                                rowSpan={
                                                                    unidades.length
                                                                }
                                                                className="p-3 font-mono align-top"
                                                            >
                                                                {item
                                                                    .contenedor_lpn
                                                                    ?.codigo_lpn ??
                                                                    "-"}
                                                            </td>

                                                            <td
                                                                rowSpan={
                                                                    unidades.length
                                                                }
                                                                className="p-3 text-center align-top"
                                                            >
                                                                {
                                                                    item.cantidad
                                                                }
                                                            </td>

                                                            <td
                                                                rowSpan={
                                                                    unidades.length
                                                                }
                                                                className="p-3 text-center align-top"
                                                            >
                                                                {item.cantidad_recibida ??
                                                                    0}
                                                            </td>
                                                        </>
                                                    )}
                                                </tr>
                                            )
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {detalle_transferencia.detalle_transferencia
                    .length === 0 && (
                        <div className="py-10 text-center text-muted-foreground">
                            No hay productos registrados.
                        </div>
                    )}
            </CardContent>
        </Card>
    );
}