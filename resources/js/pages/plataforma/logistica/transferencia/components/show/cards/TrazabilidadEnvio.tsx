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

export default function TrazabilidadEnvio({ detalle_transferencia }: Props) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    Trazabilidad de la Transferencia
                </CardTitle>
            </CardHeader>

            <CardContent>
                <div className="space-y-6">

                    {/* Creación */}

                    <div className="relative pl-6">

                        <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-slate-500" />

                        <p className="font-medium">
                            Transferencia creada
                        </p>

                        {detalle_transferencia.creado_por && (
                            <p className="text-sm text-muted-foreground">
                                {detalle_transferencia.creado_por.nombres}{" "}
                                {detalle_transferencia.creado_por.apellidos}
                            </p>
                        )}

                        <p className="text-xs text-muted-foreground">
                            {new Date(
                                detalle_transferencia.created_at
                            ).toLocaleString("es-PE")}
                        </p>

                    </div>

                    {/* Carga */}

                    {detalle_transferencia.cargado_por ? (

                        <div className="relative pl-6">

                            <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-blue-500" />

                            <p className="font-medium">
                                Transferencia cargada
                            </p>

                            <p className="text-sm text-muted-foreground">
                                {detalle_transferencia.cargado_por.nombres}{" "}
                                {detalle_transferencia.cargado_por.apellidos}
                            </p>

                            {detalle_transferencia.fecha_cargado && (
                                <p className="text-xs text-muted-foreground">
                                    {new Date(
                                        detalle_transferencia.fecha_cargado
                                    ).toLocaleString("es-PE")}
                                </p>
                            )}

                        </div>

                    ) : (

                        <div className="relative pl-6 opacity-50">

                            <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full border-2 border-dashed border-zinc-400" />

                            <p className="font-medium">
                                Pendiente de carga
                            </p>

                        </div>

                    )}

                    {/* Envío */}

                    {detalle_transferencia.enviado_por ? (

                        <div className="relative pl-6">

                            <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-amber-500" />

                            <p className="font-medium">
                                Transferencia enviada
                            </p>

                            <p className="text-sm text-muted-foreground">
                                {detalle_transferencia.enviado_por.nombres}{" "}
                                {detalle_transferencia.enviado_por.apellidos}
                            </p>

                            {detalle_transferencia.fecha_envio && (
                                <p className="text-xs text-muted-foreground">
                                    {new Date(
                                        detalle_transferencia.fecha_envio
                                    ).toLocaleString("es-PE")}
                                </p>
                            )}

                        </div>

                    ) : (

                        <div className="relative pl-6 opacity-50">

                            <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full border-2 border-dashed border-zinc-400" />

                            <p className="font-medium">
                                Pendiente de envío
                            </p>

                        </div>

                    )}

                    {/* Recepción */}

                    {detalle_transferencia.recibido_por ? (

                        <div className="relative pl-6">

                            <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-green-600" />

                            <p className="font-medium">
                                Transferencia recibida
                            </p>

                            <p className="text-sm text-muted-foreground">
                                {detalle_transferencia.recibido_por.nombres}{" "}
                                {detalle_transferencia.recibido_por.apellidos}
                            </p>

                            {detalle_transferencia.fecha_recepcion && (
                                <p className="text-xs text-muted-foreground">
                                    {new Date(
                                        detalle_transferencia.fecha_recepcion
                                    ).toLocaleString("es-PE")}
                                </p>
                            )}

                        </div>

                    ) : (

                        <div className="relative pl-6 opacity-50">

                            <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full border-2 border-dashed border-zinc-400" />

                            <p className="font-medium">
                                Pendiente de recepción
                            </p>

                        </div>

                    )}

                </div>
            </CardContent>
        </Card>
    );
}