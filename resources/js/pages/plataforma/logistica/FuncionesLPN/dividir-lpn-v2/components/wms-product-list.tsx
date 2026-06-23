import { DivisionItem, ProductoContenido } from "../types/types";
import { WmsProductCard } from "./wms-product-card";

interface Props {
    divisiones: DivisionItem[];
    contenidoOrigen: ProductoContenido[];

    onCantidadChange: (
        productoId: number,
        cantidad: number
    ) => void;

    onSeleccionarTodos: () => void;
    onLimpiarSeleccion: () => void;
}

export function WmsProductList({
    divisiones,
    contenidoOrigen,
    onCantidadChange,
    onSeleccionarTodos,
    onLimpiarSeleccion,
}: Props) {
    const totalDisponible = divisiones.reduce(
        (s, p) => s + p.max_cantidad,
        0
    );

    const totalSeleccionado = divisiones.reduce(
        (s, p) => s + p.cantidad,
        0
    );

    const porcentaje =
        totalDisponible > 0
            ? (totalSeleccionado / totalDisponible) * 100
            : 0;

    return (
        <div className="rounded-2xl border bg-card">
            <div className="border-b p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="font-semibold text-lg">
                            Productos
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            Seleccione las unidades que desea mover
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={onSeleccionarTodos}
                            className="h-10 px-4 rounded-lg border"
                        >
                            Seleccionar Todo
                        </button>

                        <button
                            onClick={onLimpiarSeleccion}
                            className="h-10 px-4 rounded-lg border"
                        >
                            Limpiar
                        </button>
                    </div>
                </div>

                <div className="mt-4">
                    <div className="flex justify-between text-xs mb-2">
                        <span>Progreso</span>
                        <span>
                            {totalSeleccionado} / {totalDisponible}
                        </span>
                    </div>

                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary transition-all"
                            style={{
                                width: `${porcentaje}%`,
                            }}
                        />
                    </div>
                </div>
            </div>

            <div className="p-5">
                <div className="grid gap-4">
                    {divisiones.map((producto) => (
                        <WmsProductCard
                            key={producto.producto_id}
                            producto={producto}
                            productoOriginal={contenidoOrigen.find(
                                (p) =>
                                    p.producto_id ===
                                    producto.producto_id
                            )}
                            onCantidadChange={
                                onCantidadChange
                            }
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}