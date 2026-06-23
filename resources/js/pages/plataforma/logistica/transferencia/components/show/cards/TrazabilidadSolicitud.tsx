import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { TransferenciaShow } from "../../../types/transferencia-show";

interface Props {
    detalle_transferencia: TransferenciaShow;
}

export default function TrazabilidadSolicitud({
    detalle_transferencia,
}: Props) {

    return (
        <Card>

            <CardHeader>
                <CardTitle>
                    Trazabilidad de la Solicitud
                </CardTitle>
            </CardHeader>

            <CardContent>

                <div className="space-y-6">

                    <div className="relative pl-6">

                        <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-slate-500" />

                        <p className="font-medium">
                            Solicitud creada
                        </p>

                        {detalle_transferencia.solicitante && (
                            <p className="text-sm text-muted-foreground">
                                {detalle_transferencia.solicitante.nombres}{" "}
                                {detalle_transferencia.solicitante.apellidos}
                            </p>
                        )}

                        {detalle_transferencia.fecha_solicitud && (
                            <p className="text-xs text-muted-foreground">
                                {new Date(
                                    detalle_transferencia.fecha_solicitud
                                ).toLocaleString("es-PE")}
                            </p>
                        )}

                    </div>

                    {detalle_transferencia.estado === "cancelado" ? (
                        <div className="relative pl-6">
                            <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-red-600" />
                            <p className="font-medium text-red-600">
                                Solicitud rechazada
                            </p>
                            {detalle_transferencia.rechazado_por && (
                                <p className="text-sm text-muted-foreground">
                                    {detalle_transferencia.rechazado_por.nombres}{" "}
                                    {detalle_transferencia.rechazado_por.apellidos}
                                </p>
                            )}

                            {detalle_transferencia.fecha_rechazo && (
                                <p className="text-xs text-muted-foreground">
                                    {new Date(
                                        detalle_transferencia.fecha_rechazo
                                    ).toLocaleString("es-PE")}
                                </p>
                            )}
                        </div>
                    ) : detalle_transferencia.aprobador ? (
                        <div className="relative pl-6">
                            <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-green-600" />
                            <p className="font-medium">
                                Solicitud aprobada
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {detalle_transferencia.aprobador.nombres}{" "}
                                {detalle_transferencia.aprobador.apellidos}
                            </p>
                            {detalle_transferencia.fecha_aprobacion && (
                                <p className="text-xs text-muted-foreground">
                                    {new Date(
                                        detalle_transferencia.fecha_aprobacion
                                    ).toLocaleString("es-PE")}
                                </p>
                            )}

                        </div>

                    ) : (

                        <div className="relative pl-6 opacity-50">

                            <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full border-2 border-dashed border-zinc-400" />

                            <p className="font-medium">
                                Pendiente de aprobación
                            </p>

                        </div>

                    )}

                </div>

            </CardContent>

        </Card>
    );
}