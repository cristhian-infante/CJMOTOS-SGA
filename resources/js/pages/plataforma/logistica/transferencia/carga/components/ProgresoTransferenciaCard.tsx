import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { Progress } from "@/components/ui/progress";

interface Props {
    totalSolicitado: number;
    totalCargado: number;
}

export default function ProgresoTransferenciaCard({
    totalSolicitado,
    totalCargado,
}: Props) {

    const porcentaje =
        totalSolicitado > 0
            ? (totalCargado / totalSolicitado) * 100
            : 0;

    return (
        <Card>

            <CardHeader>
                <CardTitle>
                    Progreso de carga
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">

                <Progress value={porcentaje} />

                <div className="flex justify-between text-sm">

                    <span>
                        {totalCargado} cargados
                    </span>

                    <span>
                        {totalSolicitado} solicitados
                    </span>

                </div>

            </CardContent>

        </Card>
    );
}