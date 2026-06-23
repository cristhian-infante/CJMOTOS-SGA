import { Card, CardContent } from "@/components/ui/card";
import { TransferenciaShow } from "../../../types/transferencia-show";
import { Badge } from "@/components/ui/badge";


interface Props {
    detalle_transferencia: TransferenciaShow;
}

export default function HeaderTransferencia({ detalle_transferencia,
}: Props) {
    return (
        <>
            <Card>
                <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            {detalle_transferencia.codigo_transferencia}
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Transferencia de Inventario
                        </p>
                    </div>

                    <Badge
                        className="w-fit px-4 py-1 text-sm capitalize"
                        variant="secondary"
                    >
                        {detalle_transferencia.estado.replaceAll("_", " ")}
                    </Badge>
                </CardContent>
            </Card>
        </>
    )
}