// components/ExpandedContent.tsx
import { GuiasRemision } from "../type";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ExpandedContentProps {
    guia: GuiasRemision;
}

export function ExpandedContent({ guia }: ExpandedContentProps) {
    return (
        <div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Información de fechas */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium">Fechas</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div>
                            <p className="text-xs text-zinc-500">Fecha de Emisión</p>
                            <p className="text-sm font-medium">{guia.fecha_emision}</p>
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500">Fecha de Traslado</p>
                            <p className="text-sm font-medium">{guia.fecha_inicio_traslado}</p>
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500">Fecha de Creación</p>
                            <p className="text-sm font-medium">
                                {new Date(guia.created_at).toLocaleString()}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Direcciones */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium">Direcciones</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div>
                            <p className="text-xs text-zinc-500">Dirección de Partida</p>
                            <p className="text-sm font-medium">{guia.direccion_partida}</p>
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500">Dirección de Llegada</p>
                            <p className="text-sm font-medium">{guia.direccion_llegada}</p>
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500">Sucursal Destino</p>
                            <p className="text-sm font-medium">{guia.sucursal_destino?.nombre || 'N/A'}</p>
                        </div>
                    </CardContent>
                </Card>

                {/* Información del Transportista */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium">Transportista</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div>
                            <p className="text-xs text-zinc-500">Razón Social</p>
                            <p className="text-sm font-medium">{guia.transportista_razon_social}</p>
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500">Vehículo</p>
                            <p className="text-sm font-medium">{guia.vehiculo_placa}</p>
                        </div>
                    </CardContent>
                </Card>

                {/* Información del Conductor */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium">Conductor</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div>
                            <p className="text-xs text-zinc-500">Nombre</p>
                            <p className="text-sm font-medium">{guia.conductor_nombre}</p>
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500">DNI</p>
                            <p className="text-sm font-medium">{guia.conductor_dni}</p>
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500">Licencia</p>
                            <p className="text-sm font-medium">{guia.conductor_licencia}</p>
                        </div>
                    </CardContent>
                </Card>

                {/* Información adicional */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium">Información Adicional</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div>
                            <p className="text-xs text-zinc-500">Código de Transferencia</p>
                            <p className="text-sm font-medium">{guia.transferencia?.codigo_transferencia || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500">Observaciones</p>
                            <p className="text-sm font-medium">{guia.descripcion_sustento || 'Sin observaciones'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-zinc-500">Creado por</p>
                            <p className="text-sm font-medium">
                                {guia.creado_por?.nombres} {guia.creado_por?.apellidos}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Estado */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium">Estado SUNAT</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Badge 
                            variant={
                                guia.estado_sunat === 'ACEPTADO' ? 'default' :
                                guia.estado_sunat === 'RECHAZADO' ? 'destructive' :
                                'secondary'
                            }
                        >
                            {guia.estado_sunat}
                        </Badge>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}