import { Button } from "@/components/ui/button";

interface LpnCarga {
    lpn_id: number;
    codigo_lpn: string;
    cantidad: number;
}

interface Props {
    lpns: LpnCarga[];
    onRemove: (lpnId: number) => void;
}

export default function ListaLpnsSeleccionados({
    lpns,
    onRemove,
}: Props) {
    if (lpns.length === 0) return null;

    return (
        <div>
            <h4 className="font-semibold mb-3">
                LPNs Seleccionados
            </h4>

            <div className="space-y-2">
                {lpns.map((item) => (
                    <div
                        key={item.lpn_id}
                        className="flex items-center justify-between rounded-lg border p-3"
                    >
                        <div>
                            <div className="font-medium">
                                {item.codigo_lpn}
                            </div>

                            <div className="text-sm text-muted-foreground">
                                Cantidad: {item.cantidad}
                            </div>
                        </div>

                        <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                                onRemove(item.lpn_id)
                            }
                        >
                            Quitar
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    );
}