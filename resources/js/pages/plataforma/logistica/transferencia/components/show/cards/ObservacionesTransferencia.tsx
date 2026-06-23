import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TransferenciaShow } from "../../../types/transferencia-show";
import { AlertCircle, CheckCircle2, FileText } from "lucide-react";

interface Props {
    detalle_transferencia: TransferenciaShow;
}

export default function ObservacionesTransferencia({
    detalle_transferencia,
}: Props) {
    const observacionesRecepcion =
        detalle_transferencia.detalle_transferencia?.filter(
            (detalle) => detalle.observaciones_recepcion
        ) ?? [];

    return (
        <Card>
            <CardHeader>
                <CardTitle>Observaciones y seguimiento</CardTitle>
            </CardHeader>

            <CardContent>
                <div className="relative space-y-6 border-l pl-6 ml-2">

                    {/* Observaciones solicitud */}
                    <div className="relative">
                        <div className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <FileText className="h-3.5 w-3.5" />
                        </div>

                        <div>
                            <p className="font-medium">
                                Observaciones de la solicitud
                            </p>

                            <p className="mt-1 text-sm text-muted-foreground">
                                {detalle_transferencia.observaciones ||
                                    "Sin observaciones registradas"}
                            </p>
                        </div>
                    </div>

                    {/* Observaciones recepción */}
                    <div className="relative">
                        <div className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full bg-green-600 text-white">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                        </div>

                        <div>
                            <p className="font-medium">
                                Observaciones de recepción
                            </p>

                            {observacionesRecepcion.length > 0 ? (
                                <div className="mt-2 space-y-2">
                                    {observacionesRecepcion.map((detalle) => (
                                        <div
                                            key={detalle.id}
                                            className="rounded-md border bg-muted/30 p-3 text-sm"
                                        >
                                            {detalle.observaciones_recepcion}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Sin observaciones registradas
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Rechazo */}
                    {detalle_transferencia.estado === "cancelado" &&
                        detalle_transferencia.motivo_cancelacion && (
                            <div className="relative">
                                <div className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white">
                                    <AlertCircle className="h-3.5 w-3.5" />
                                </div>

                                <div>
                                    <p className="font-medium text-red-600">
                                        Transferencia cancelada
                                    </p>

                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {detalle_transferencia.motivo_cancelacion}
                                    </p>
                                </div>
                            </div>
                        )}

                    {detalle_transferencia.estado === "cancelado" &&
                        detalle_transferencia.motivo_rechazo && (
                            <div className="relative">
                                <div className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white">
                                    <AlertCircle className="h-3.5 w-3.5" />
                                </div>

                                <div>
                                    <p className="font-medium text-red-600">
                                        Solicitud rechazada
                                    </p>

                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {detalle_transferencia.motivo_rechazo}
                                    </p>
                                </div>
                            </div>
                        )}
                </div>
            </CardContent>
        </Card>
    );
}