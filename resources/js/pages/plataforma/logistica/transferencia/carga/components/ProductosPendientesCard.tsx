import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import {
    TransferenciaCargaDetalle,
} from "../../types/transferencia-carga";

import { Button } from "@/components/ui/button";

interface Props {
    detalles: TransferenciaCargaDetalle[];
}

export default function ProductosPendientesCard({
    detalles,
}: Props) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    Productos Pendientes de Carga
                </CardTitle>
            </CardHeader>

            <CardContent>

                <div className="overflow-x-auto">

                    <table className="w-full text-sm">

                        <thead>
                            <tr className="border-b">
                                <th className="py-3 text-left">
                                    SKU
                                </th>

                                <th className="py-3 text-left">
                                    Producto
                                </th>

                                <th className="py-3 text-center">
                                    Solicitado
                                </th>

                                <th className="py-3 text-center">
                                    Tipo
                                </th>

                                <th className="py-3 text-right">
                                    Acción
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {detalles.map((detalle) => (
                                <tr
                                    key={detalle.id}
                                    className="border-b"
                                >
                                    <td className="py-3">
                                        {detalle.sku}
                                    </td>

                                    <td className="py-3">
                                        {detalle.producto}
                                    </td>

                                    <td className="py-3 text-center">
                                        {detalle.cantidad_solicitada}
                                    </td>

                                    <td className="py-3 text-center">
                                        {detalle.es_vehiculo
                                            ? "Vehículo"
                                            : detalle.maneja_lote
                                                ? "Lote"
                                                : "General"}
                                    </td>

                                    <td className="py-3 text-right">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                        >
                                            Cargar
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>

                </div>

            </CardContent>
        </Card>
    );
}