import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TransferenciaCargaDetalle } from "../../types/transferencia-carga";

interface Props {
    detalle: TransferenciaCargaDetalle;
    cargas: {
        lpn_id: number;
        codigo_lpn: string;
        cantidad: number;
    }[];
    onCargar: (detalle: TransferenciaCargaDetalle) => void;
}

export default function ProductoPendienteCard({
    detalle,
    cargas,
    onCargar,
}: Props) {
    const cargado = cargas.reduce((total, item) => total + Number(item.cantidad), 0);
    const pendiente = detalle.cantidad_solicitada - cargado;
    const completo = pendiente <= 0;

    return (
        <Card className="overflow-hidden">
            <CardContent className="p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    {/* Información del producto */}
                    <div className="flex-1">
                        <div className="font-semibold text-base">{detalle.producto}</div>
                        <div className="text-sm text-muted-foreground font-mono">{detalle.sku}</div>
                    </div>

                    {/* Contadores centrados */}
                    <div className="flex items-center justify-around gap-6 flex-1 md:flex-none">
                        <div className="text-center min-w-[70px]">
                            <div className="text-xs text-muted-foreground uppercase tracking-wide">Solicitado</div>
                            <div className="text-xl font-bold">{detalle.cantidad_solicitada}</div>
                        </div>

                        <div className="text-center min-w-[70px]">
                            <div className="text-xs text-muted-foreground uppercase tracking-wide">Cargado</div>
                            <div className="text-xl font-bold text-green-600">{cargado}</div>
                        </div>

                        <div className="text-center min-w-[70px]">
                            <div className="text-xs text-muted-foreground uppercase tracking-wide">Pendiente</div>
                            <div className="text-xl font-bold text-orange-600">{pendiente}</div>
                        </div>
                    </div>

                    {/* Botón */}
                    <div className="flex justify-end md:flex-none">
                        <Button
                            onClick={() => onCargar(detalle)}
                            disabled={completo}
                            variant={completo ? "outline" : "default"}
                            className="min-w-[100px]"
                        >
                            {completo ? "✓ Completo" : "Cargar"}
                        </Button>
                    </div>
                </div>

                {/* Barra de progreso opcional */}
                {!completo && (
                    <div className="mt-4">
                        <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden dark:bg-gray-800">
                            <div
                                className="h-full bg-blue-500 rounded-full transition-all duration-300"
                                style={{ width: `${(cargado / detalle.cantidad_solicitada) * 100}%` }}
                            />
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}