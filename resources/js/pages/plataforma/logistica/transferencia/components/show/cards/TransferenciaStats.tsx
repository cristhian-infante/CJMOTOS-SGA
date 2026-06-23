import { Card, CardContent } from "@/components/ui/card";
import { TransferenciaShow } from "../../../types/transferencia-show";
import { Calendar, ClipboardList, Package, Truck } from "lucide-react";


interface Props {
    detalle_transferencia: TransferenciaShow;
}

export default function TransferenciaStats({ detalle_transferencia,
}: Props) {
    return (
        <>
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardContent className="flex items-center gap-4 p-5">
                        <Package className="h-8 w-8 text-blue-600" />

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Productos
                            </p>

                            <p className="text-2xl font-bold">
                                {
                                    detalle_transferencia
                                        .detalle_transferencia.length
                                }
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-5">
                        <ClipboardList className="h-8 w-8 text-green-600" />

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Tipo
                            </p>

                            <p className="font-semibold">
                                {detalle_transferencia.tipo_solicitud}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-5">
                        <Truck className="h-8 w-8 text-orange-600" />

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Motivo
                            </p>

                            <p className="font-semibold capitalize">
                                {detalle_transferencia.motivo}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-5">
                        <Calendar className="h-8 w-8 text-purple-600" />

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Creado
                            </p>

                            <p className="font-semibold">
                                {new Date(
                                    detalle_transferencia.created_at
                                ).toLocaleDateString()}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    )
}