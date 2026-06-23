import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2 } from "lucide-react";

interface ProductoSeleccionado {
    id: string;
    producto_id: number;
    producto_nombre: string;
    producto_sku: string;
    producto_unidad: string;
    cantidad: number;
    lote_id: number | null;
    unidad_fisica_id: number | null;
}

interface Props {
    productos: ProductoSeleccionado[];
    onRemove: (id: string) => void;
    onCantidadChange: (id: string, cantidad: number) => void;
    isEditing?: boolean;
}

export default function TablaProductosTransferencia({
    productos,
    onRemove,
    onCantidadChange,
    isEditing = true,
}: Props) {
    if (productos.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-8">
                No hay productos seleccionados
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b">
                        <th className="p-3 text-left">SKU</th>
                        <th className="p-3 text-left">Producto</th>
                        <th className="p-3 text-center">Cantidad</th>
                        <th className="p-3 text-center">Acción</th>
                    </tr>
                </thead>
                <tbody>
                    {productos.map((item) => (
                        <tr key={item.id} className="border-b">
                            <td className="p-3 font-mono text-sm">
                                {item.producto_sku}
                            </td>
                            <td className="p-3">
                                {item.producto_nombre}
                            </td>
                            <td className="p-3 text-center">
                                {isEditing ? (
                                    <Input
                                        type="number"
                                        min={1}
                                        value={item.cantidad}
                                        onChange={(e) => {
                                            const valor = parseInt(e.target.value);
                                            if (!isNaN(valor) && valor > 0) {
                                                onCantidadChange(item.id, valor);
                                            }
                                        }}
                                        className="w-24 text-center mx-auto"
                                    />
                                ) : (
                                    <span className="font-medium">{item.cantidad}</span>
                                )}
                            </td>
                            <td className="p-3 text-center">
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => onRemove(item.id)}
                                    disabled={!isEditing}
                                    className="hover:bg-red-100 mx-auto"
                                >
                                    <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}