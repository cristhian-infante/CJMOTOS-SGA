import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TransferenciaShow } from "../../../types/transferencia-show";
import { Badge } from "@/components/ui/badge";
import { Building2 } from "lucide-react";


interface Props {
    detalle_transferencia: TransferenciaShow;
}

export default function InformacionSucursales({ detalle_transferencia,
}: Props) {
    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>
                        Información de Sucursales
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <div className="grid gap-6 md:grid-cols-2">
                        <div>
                            <div className="mb-3 flex items-center gap-2">
                                <Building2 className="h-4 w-4" />
                                <h4 className="font-semibold">
                                    Origen
                                </h4>
                            </div>

                            <p className="font-medium">
                                {
                                    detalle_transferencia
                                        .sucursal_con_stock.nombre
                                }
                            </p>

                            <p className="text-sm text-muted-foreground">
                                {
                                    detalle_transferencia
                                        .sucursal_con_stock.direccion
                                }
                            </p>
                        </div>

                        <div>
                            <div className="mb-3 flex items-center gap-2">
                                <Building2 className="h-4 w-4" />
                                <h4 className="font-semibold">
                                    Destino
                                </h4>
                            </div>

                            <p className="font-medium">
                                {
                                    detalle_transferencia
                                        .sucursal_sin_stock.nombre
                                }
                            </p>

                            <p className="text-sm text-muted-foreground">
                                {
                                    detalle_transferencia
                                        .sucursal_sin_stock.direccion
                                }
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </>
    )
}