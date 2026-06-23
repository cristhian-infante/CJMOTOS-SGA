import { Package2, Boxes } from "lucide-react";
import { DivisionItem, ProductoContenido } from "../types/types";

interface Props {
    producto: DivisionItem;
    productoOriginal?: ProductoContenido;
    onCantidadChange: (productoId: number, cantidad: number) => void;
}

export function WmsProductCard({
    producto,
    productoOriginal,
    onCantidadChange,
}: Props) {
    const incrementar = () => {
        onCantidadChange(
            producto.producto_id,
            Math.min(producto.max_cantidad, producto.cantidad + 1)
        );
    };

    const disminuir = () => {
        onCantidadChange(
            producto.producto_id,
            Math.max(0, producto.cantidad - 1)
        );
    };

    return (
        <div className="rounded-xl border bg-card p-4 hover:border-primary/40 transition-all">
            <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3">
                    <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Package2 className="h-5 w-5 text-primary" />
                    </div>

                    <div>
                        <h4 className="font-medium">
                            {producto.producto_nombre}
                        </h4>

                        <p className="text-xs text-muted-foreground mt-1">
                            SKU: {productoOriginal?.producto_codigo_sku}
                        </p>

                        {productoOriginal?.lote_numero && (
                            <p className="text-xs text-muted-foreground">
                                Lote: {productoOriginal.lote_numero}
                            </p>
                        )}
                    </div>
                </div>

                <div className="text-right">
                    <div className="flex items-center gap-1 justify-end">
                        <Boxes size={14} />
                        <span className="font-semibold">
                            {producto.max_cantidad}
                        </span>
                    </div>

                    <p className="text-xs text-muted-foreground">
                        Disponible
                    </p>
                </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                    Cantidad a dividir
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={disminuir}
                        className="h-9 w-9 rounded-lg border hover:bg-muted"
                    >
                        -
                    </button>

                    <input
                        type="number"
                        min={0}
                        max={producto.max_cantidad}
                        value={producto.cantidad}
                        onChange={(e) =>
                            onCantidadChange(
                                producto.producto_id,
                                Number(e.target.value)
                            )
                        }
                        className="w-20 h-9 rounded-lg border bg-background text-center"
                    />

                    <button
                        onClick={incrementar}
                        className="h-9 w-9 rounded-lg border hover:bg-muted"
                    >
                        +
                    </button>
                </div>
            </div>

            {producto.cantidad > 0 && (
                <div className="mt-4 rounded-lg bg-primary/10 text-primary px-3 py-2 text-sm font-medium">
                    Se moverán {producto.cantidad} unidades
                </div>
            )}
        </div>
    );
}