import { Card, CardContent } from "@/components/ui/card";

interface Props {
    totalSolicitado: number;
    totalRecibido: number;
    totalPendiente: number;
}

export function RecepcionResumen({
    totalSolicitado,
    totalRecibido,
    totalPendiente,
}: Props) {
    return (
        <div className="grid gap-4 md:grid-cols-3">

            <Card>
                <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">
                        Total Solicitado
                    </p>

                    <p className="text-3xl font-bold">
                        {totalSolicitado}
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">
                        Total Recibido
                    </p>

                    <p className="text-3xl font-bold text-green-600">
                        {totalRecibido}
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">
                        Pendiente
                    </p>

                    <p className="text-3xl font-bold text-orange-500">
                        {totalPendiente}
                    </p>
                </CardContent>
            </Card>

        </div>
    );
}