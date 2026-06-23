import { Package2, Boxes } from "lucide-react";
import { ProductoExtraccion } from "../types/types";

interface Props {
    producto: ProductoExtraccion;
    cantidadSeleccionada: number;
    onCantidadChange: (productoId: number, cantidad: number, maxCantidad: number) => void;
}

export function WmsProductCard({ producto, cantidadSeleccionada, onCantidadChange }: Props) {
    const incrementar = () => {
        onCantidadChange(producto.producto_id, cantidadSeleccionada + 1, producto.cantidad_disponible);
    };

    const disminuir = () => {
        onCantidadChange(producto.producto_id, cantidadSeleccionada - 1, producto.cantidad_disponible);
    };

    return (
        <div className="rounded-lg md:rounded-xl border bg-card p-3 md:p-4 hover:border-primary/40 transition-all">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex gap-3">
                    <div className="h-9 w-9 md:h-11 md:w-11 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Package2 className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h4 className="font-medium text-sm md:text-base break-words">
                            {producto.producto_nombre}
                        </h4>

                        <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5 break-all">
                            SKU: {producto.producto_codigo_sku}
                        </p>

                        {producto.lote_numero && (
                            <p className="text-[10px] md:text-xs text-muted-foreground">
                                Lote: {producto.lote_numero}
                            </p>
                        )}

                        {producto.unidad_fisica_serie && (
                            <p className="text-[10px] md:text-xs text-muted-foreground">
                                Serie: {producto.unidad_fisica_serie}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="text-right">
                        <div className="flex items-center gap-1">
                            <Boxes size={12} className="md:w-[14px] md:h-[14px]" />
                            <span className="font-semibold text-sm md:text-base">
                                {producto.cantidad_disponible}
                            </span>
                        </div>
                        <p className="text-[10px] md:text-xs text-muted-foreground">Disponible</p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={disminuir}
                            disabled={cantidadSeleccionada === 0}
                            className="h-7 w-7 md:h-9 md:w-9 rounded-lg border hover:bg-muted disabled:opacity-50"
                        >
                            -
                        </button>

                        <input
                            type="number"
                            min={0}
                            max={producto.cantidad_disponible}
                            value={cantidadSeleccionada}
                            onChange={(e) =>
                                onCantidadChange(
                                    producto.producto_id,
                                    parseInt(e.target.value) || 0,
                                    producto.cantidad_disponible
                                )
                            }
                            className="w-14 md:w-20 h-7 md:h-9 rounded-lg border bg-background text-center text-sm"
                        />

                        <button
                            onClick={incrementar}
                            disabled={cantidadSeleccionada === producto.cantidad_disponible}
                            className="h-7 w-7 md:h-9 md:w-9 rounded-lg border hover:bg-muted disabled:opacity-50"
                        >
                            +
                        </button>
                    </div>
                </div>
            </div>

            {cantidadSeleccionada > 0 && (
                <div className="mt-3 md:mt-4 rounded-lg bg-primary/10 text-primary px-2 py-1.5 md:px-3 md:py-2 text-xs md:text-sm font-medium text-center">
                    Se extraerán {cantidadSeleccionada} unidades
                </div>
            )}
        </div>
    );
}