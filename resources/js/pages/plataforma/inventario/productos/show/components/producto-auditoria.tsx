import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

interface Props {
    producto: any;
}

export default function ProductoAuditoria({
    producto,
}: Props) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    Auditoría
                </CardTitle>
            </CardHeader>

            <CardContent className="grid gap-6 md:grid-cols-2">
                <div>
                    <p className="text-sm text-muted-foreground">
                        Creado por
                    </p>

                    <p className="font-semibold">
                        @{producto.creado_por?.username ?? "SISTEMA"}
                    </p>

                    <p className="text-xs text-muted-foreground">
                        {new Date(
                            producto.created_at
                        ).toLocaleString()}
                    </p>
                </div>

                <div>
                    <p className="text-sm text-muted-foreground">
                        Actualizado por
                    </p>

                    <p className="font-semibold">
                        @{producto.actualizado_por?.username ?? "SISTEMA"}
                    </p>

                    <p className="text-xs text-muted-foreground">
                        {new Date(
                            producto.updated_at
                        ).toLocaleString()}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}