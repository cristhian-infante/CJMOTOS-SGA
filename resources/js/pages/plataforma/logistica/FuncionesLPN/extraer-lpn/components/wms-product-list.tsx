import { ProductoExtraccion } from "../types/types";
import { WmsProductCard } from "./wms-product-card";

interface Props {
    productos: ProductoExtraccion[];
    extracciones: { producto_id: number; cantidad: number }[];
    onCantidadChange: (productoId: number, cantidad: number, maxCantidad: number) => void;
    onSeleccionarTodos: () => void;
    onLimpiarSeleccion: () => void;
}

export function WmsProductList({
    productos,
    extracciones,
    onCantidadChange,
    onSeleccionarTodos,
    onLimpiarSeleccion,
}: Props) {
    const totalDisponible = productos.reduce((s, p) => s + p.cantidad_disponible, 0);
    const totalSeleccionado = extracciones.reduce((s, e) => s + e.cantidad, 0);
    const porcentaje = totalDisponible > 0 ? (totalSeleccionado / totalDisponible) * 100 : 0;

    return (
        <div className="rounded-xl md:rounded-2xl border bg-card">
            <div className="border-b p-3 md:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="font-semibold text-base md:text-lg">Productos a extraer</h2>
                        <p className="text-xs md:text-sm text-muted-foreground">
                            Selecciona la cantidad a extraer de cada producto
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={onSeleccionarTodos}
                            className="h-8 md:h-10 px-3 md:px-4 rounded-lg border text-xs md:text-sm"
                        >
                            Seleccionar Todo
                        </button>
                        <button
                            onClick={onLimpiarSeleccion}
                            className="h-8 md:h-10 px-3 md:px-4 rounded-lg border text-xs md:text-sm"
                        >
                            Limpiar
                        </button>
                    </div>
                </div>

                <div className="mt-3 md:mt-4">
                    <div className="flex justify-between text-[10px] md:text-xs mb-1 md:mb-2">
                        <span>Progreso</span>
                        <span>{totalSeleccionado} / {totalDisponible}</span>
                    </div>
                    <div className="h-1.5 md:h-2 bg-muted rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${porcentaje}%` }}
                        />
                    </div>
                </div>
            </div>

            <div className="p-3 md:p-5">
                <div className="space-y-3 md:space-y-4 max-h-96 overflow-y-auto">
                    {productos.map((producto) => {
                        const extraccion = extracciones.find(e => e.producto_id === producto.producto_id);
                        return (
                            <WmsProductCard
                                key={producto.producto_id}
                                producto={producto}
                                cantidadSeleccionada={extraccion?.cantidad || 0}
                                onCantidadChange={onCantidadChange}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
}