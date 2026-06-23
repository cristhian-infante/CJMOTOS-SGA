import { MapPin, Package, QrCode } from "lucide-react";
import { LpnInfo } from "../types/types";

interface Props {
    title: string;
    lpn: LpnInfo | null;
    action?: React.ReactNode;
    showStock?: boolean;
    stockText?: string;
}

export function WmsLpnCard({ title, lpn, action, showStock = false, stockText }: Props) {
    return (
        <div className="rounded-lg md:rounded-xl border bg-card p-3 md:p-5">
            <div className="flex items-center justify-between mb-3 md:mb-4">
                <h3 className="font-semibold text-sm md:text-base">{title}</h3>
                {action}
            </div>

            {lpn ? (
                <div className="space-y-2 md:space-y-3">
                    <div>
                        <div className="text-[10px] md:text-xs text-muted-foreground">LPN</div>
                        <div className="font-mono text-sm md:text-lg font-bold break-all">{lpn.codigo_lpn}</div>
                    </div>

                    <div className="flex items-center gap-2 text-xs md:text-sm">
                        <Package size={14} className="md:w-[15px] md:h-[15px]" />
                        {lpn.tipo_lpn}
                    </div>

                    <div className="flex items-center gap-2 text-xs md:text-sm">
                        <MapPin size={14} className="md:w-[15px] md:h-[15px]" />
                        <span className="truncate">{lpn.ubicacion_codigo || "Sin ubicación"}</span>
                    </div>

                    {showStock && (
                        <div className="mt-2 pt-2 border-t">
                            <div className="text-xs md:text-sm text-muted-foreground">
                                {stockText || `${lpn.contenido.length} producto(s)`}
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="text-muted-foreground text-xs md:text-sm">Pendiente de escaneo</div>
            )}
        </div>
    );
}