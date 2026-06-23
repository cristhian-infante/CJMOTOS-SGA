import { ArrowRightLeft, Boxes } from "lucide-react";
import { LpnInfo } from "../types/types";

interface Props {
    cantidadTotalDividir: number;
    cantidadTotalDisponible: number;
    lpnDestino: LpnInfo | null;
}

export function WmsSummaryBar({
    cantidadTotalDividir,
    cantidadTotalDisponible,
    lpnDestino,
}: Props) {
    return (
        // Sticky solo en desktop, en móvil fluye normal
        <div className="lg:sticky lg:top-4 z-30">
            <div className="rounded-xl md:rounded-2xl border bg-card shadow-sm p-3 md:p-5">
                <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
                    <ArrowRightLeft className="h-4 w-4 md:h-5 md:w-5 text-primary" />

                    <h3 className="font-semibold text-sm md:text-base">
                        Resumen
                    </h3>
                </div>

                <div className="space-y-3 md:space-y-4">
                    <div>
                        <div className="text-[10px] md:text-xs text-muted-foreground">
                            Unidades seleccionadas
                        </div>

                        <div className="text-2xl md:text-3xl font-bold">
                            {cantidadTotalDividir}
                        </div>
                    </div>

                    <div>
                        <div className="text-[10px] md:text-xs text-muted-foreground">
                            Disponible
                        </div>

                        <div className="font-medium text-sm md:text-base">
                            {cantidadTotalDisponible}
                        </div>
                    </div>

                    <div>
                        <div className="text-[10px] md:text-xs text-muted-foreground">
                            Destino
                        </div>

                        <div className="font-mono text-xs md:text-sm break-all">
                            {lpnDestino?.codigo_lpn ?? "Pendiente"}
                        </div>
                    </div>

                    <div className="pt-2 md:pt-3 border-t">
                        <div className="flex items-center gap-2">
                            <Boxes size={14} className="md:w-[15px] md:h-[15px]" />

                            <span className="text-xs md:text-sm">
                                {cantidadTotalDividir > 0
                                    ? "Listo para procesar"
                                    : "Sin selección"}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}