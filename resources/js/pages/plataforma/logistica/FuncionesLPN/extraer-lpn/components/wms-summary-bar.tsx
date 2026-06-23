import { ArrowRightLeft, Boxes, AlertCircle, CheckCircle } from "lucide-react";
import { LpnInfo } from "../types/types";

interface Props {
    cantidadTotalExtraer: number;
    cantidadTotalDisponible: number;
    lpnDestino: LpnInfo | null;
    lpnOrigen: LpnInfo | null;
    esExtraccionTotal: boolean;
}

export function WmsSummaryBar({
    cantidadTotalExtraer,
    cantidadTotalDisponible,
    lpnDestino,
    lpnOrigen,
    esExtraccionTotal,
}: Props) {
    const tieneSeleccion = cantidadTotalExtraer > 0;

    return (
        <div className="lg:sticky lg:top-4 z-30">
            <div className="rounded-xl md:rounded-2xl border bg-card shadow-sm p-3 md:p-5">
                <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
                    <ArrowRightLeft className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                    <h3 className="font-semibold text-sm md:text-base">Resumen</h3>
                </div>

                <div className="space-y-3 md:space-y-4">
                    <div>
                        <div className="text-[10px] md:text-xs text-muted-foreground">
                            Unidades a extraer
                        </div>
                        <div className="text-2xl md:text-3xl font-bold">
                            {cantidadTotalExtraer}
                        </div>
                    </div>

                    <div>
                        <div className="text-[10px] md:text-xs text-muted-foreground">
                            Disponible en origen
                        </div>
                        <div className="font-medium text-sm md:text-base">
                            {cantidadTotalDisponible}
                        </div>
                    </div>

                    {tieneSeleccion && (
                        <div className="pt-2 md:pt-3 border-t">
                            <div className="flex items-center gap-2">
                                {esExtraccionTotal ? (
                                    <>
                                        <AlertCircle size={14} className="md:w-[15px] md:h-[15px] text-red-500" />
                                        <span className="text-xs md:text-sm font-medium text-red-600 dark:text-red-400">
                                            Extracción TOTAL
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle size={14} className="md:w-[15px] md:h-[15px] text-yellow-500" />
                                        <span className="text-xs md:text-sm font-medium text-yellow-600 dark:text-yellow-400">
                                            Extracción PARCIAL
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    {lpnDestino && (
                        <div>
                            <div className="text-[10px] md:text-xs text-muted-foreground">
                                LPN Destino
                            </div>
                            <div className="font-mono text-xs md:text-sm break-all">
                                {lpnDestino.codigo_lpn}
                            </div>
                        </div>
                    )}

                    <div className="pt-2 md:pt-3 border-t">
                        <div className="flex items-center gap-2">
                            <Boxes size={14} className="md:w-[15px] md:h-[15px]" />
                            <span className="text-xs md:text-sm">
                                {tieneSeleccion
                                    ? esExtraccionTotal && !lpnDestino
                                        ? "Listo para extraer totalmente"
                                        : !esExtraccionTotal && lpnDestino
                                        ? "Listo para mover"
                                        : "Falta LPN destino"
                                    : "Sin selección"}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}