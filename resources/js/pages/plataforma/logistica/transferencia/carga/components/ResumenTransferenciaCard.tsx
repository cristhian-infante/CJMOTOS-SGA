import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { TransferenciaCarga } from "../../types/transferencia-carga";

interface Props {
    transferencia: TransferenciaCarga;
}

export default function ResumenTransferenciaCard({
    transferencia,
}: Props) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    Información de la Transferencia
                </CardTitle>
            </CardHeader>

            <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Código
                        </p>

                        <p className="font-medium">
                            {transferencia.codigo_transferencia}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Origen
                        </p>

                        <p className="font-medium">
                            {transferencia.sucursal_con_stock}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Destino
                        </p>

                        <p className="font-medium">
                            {transferencia.sucursal_sin_stock}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Estado
                        </p>

                        <p className="font-medium">
                            {transferencia.estado}
                        </p>
                    </div>

                </div>
            </CardContent>
        </Card>
    );
}