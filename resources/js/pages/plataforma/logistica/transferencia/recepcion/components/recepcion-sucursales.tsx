import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, ArrowRightLeft } from "lucide-react";
import { RecepcionTransferencia } from "../../types/transferencia-recepcion";

interface Props {
    transferencia: RecepcionTransferencia;
}

export function RecepcionSucursales({
    transferencia,
}: Props) {
    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Building2 className="h-4 w-4" />
                        Sucursal Origen
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <p className="font-semibold">
                        {transferencia.sucursal_con_stock.nombre}
                    </p>

                    <p className="text-sm text-muted-foreground">
                        {transferencia.sucursal_con_stock.direccion}
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <ArrowRightLeft className="h-4 w-4" />
                        Sucursal Destino
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <p className="font-semibold">
                        {transferencia.sucursal_sin_stock.nombre}
                    </p>

                    <p className="text-sm text-muted-foreground">
                        {transferencia.sucursal_sin_stock.direccion}
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}