import { MapPin, Package } from "lucide-react";
import { Ubicacion, LpnInfo } from "../types/types";

interface Props {
    ubicacion: Ubicacion | null;
    lpns: LpnInfo[];
    onLpnSelect: (lpn: LpnInfo) => void;
    onClear: () => void;
}

export function WmsLocationCard({ ubicacion, lpns, onLpnSelect, onClear }: Props) {
    if (!ubicacion) return null;

    return (
        <div className="rounded-lg md:rounded-xl border bg-card p-3 md:p-5">
            <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="flex items-center gap-2">
                    <MapPin size={16} className="md:w-5 md:h-5 text-green-500" />
                    <h3 className="font-semibold text-sm md:text-base">Ubicación</h3>
                </div>
                <button
                    onClick={onClear}
                    className="text-xs md:text-sm text-muted-foreground hover:text-foreground"
                >
                    Cambiar
                </button>
            </div>

            <div className="space-y-2 md:space-y-3">
                <div>
                    <div className="text-[10px] md:text-xs text-muted-foreground">Código</div>
                    <div className="font-mono text-sm md:text-base font-medium break-all">{ubicacion.codigo_barras}</div>
                </div>
                <div>
                    <div className="text-[10px] md:text-xs text-muted-foreground">Ubicación</div>
                    <div className="text-sm md:text-base">
                        Pasillo {ubicacion.pasillo} · Rack {ubicacion.rack} · Nivel {ubicacion.nivel}
                    </div>
                </div>
            </div>

            {/* LPNs en esta ubicación */}
            {lpns.length > 0 && (
                <div className="mt-4 md:mt-5">
                    <div className="flex items-center gap-2 mb-2 md:mb-3">
                        <Package size={14} className="md:w-4 md:h-4" />
                        <h4 className="font-medium text-sm md:text-base">LPNs disponibles ({lpns.length})</h4>
                    </div>
                    <div className="space-y-2">
                        {lpns.map((lpn) => (
                            <button
                                key={lpn.id}
                                onClick={() => onLpnSelect(lpn)}
                                className="w-full text-left p-2 md:p-3 rounded-lg border hover:border-primary/50 hover:bg-muted/50 transition-all"
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="font-mono text-sm md:text-base font-semibold text-primary">
                                            {lpn.codigo_lpn}
                                        </div>
                                        <div className="text-[10px] md:text-xs text-muted-foreground mt-0.5">
                                            Tipo: {lpn.tipo_lpn} | Estado: {lpn.estado}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm md:text-base font-medium">
                                            {lpn.contenido.reduce((sum, p) => sum + p.cantidad_disponible, 0)} uds
                                        </div>
                                        <div className="text-[10px] md:text-xs text-muted-foreground">
                                            {lpn.contenido.length} producto(s)
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-2 flex flex-wrap gap-1">
                                    {lpn.contenido.slice(0, 2).map((p) => (
                                        <span key={p.producto_id} className="text-[10px] md:text-xs bg-muted px-1.5 py-0.5 rounded">
                                            {p.producto_nombre}: {p.cantidad_disponible}
                                        </span>
                                    ))}
                                    {lpn.contenido.length > 2 && (
                                        <span className="text-[10px] md:text-xs text-muted-foreground">
                                            +{lpn.contenido.length - 2}
                                        </span>
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}