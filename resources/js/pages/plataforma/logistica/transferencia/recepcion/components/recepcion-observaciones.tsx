import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

interface Props {
    observaciones?: string | null;
}

export function RecepcionObservaciones({
    observaciones,
}: Props) {

    if (!observaciones) {
        return null;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    Observaciones de la Transferencia
                </CardTitle>
            </CardHeader>

            <CardContent>
                <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                    {observaciones}
                </p>
            </CardContent>
        </Card>
    );
}