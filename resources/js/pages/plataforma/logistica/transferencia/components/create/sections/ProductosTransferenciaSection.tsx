import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AgregarProductoDialog from "../dialogs/AgregarProductoDialog";
import TablaProductosTransferencia from "../tables/TablaProductosTransferencia";
import { Producto } from "../../../types/transferencia-create";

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
    productosCatalogo: Producto[];
    productosSeleccionados: ProductoSeleccionado[];
    setProductosSeleccionados: (productos: ProductoSeleccionado[]) => void;
    isEditing?: boolean;
}

export default function ProductosTransferenciaSection({
    productosCatalogo,
    productosSeleccionados,
    setProductosSeleccionados,
    isEditing = true,
}: Props) {
    const productosSeleccionadosIds = productosSeleccionados.map(p => p.producto_id);

    const agregarProducto = (producto: Producto, cantidad: number) => {
        const existe = productosSeleccionados.find(p => p.producto_id === producto.id);

        if (existe) {
            const nuevos = productosSeleccionados.map(p =>
                p.producto_id === producto.id
                    ? { ...p, cantidad: p.cantidad + cantidad }
                    : p
            );
            setProductosSeleccionados(nuevos);
        } else {
            const nuevoProducto: ProductoSeleccionado = {
                id: crypto.randomUUID(),
                producto_id: producto.id,
                producto_nombre: producto.nombre,
                producto_sku: producto.codigo_sku,
                producto_unidad: producto.unidad_medida,
                cantidad: cantidad,
                lote_id: null,
                unidad_fisica_id: null,
            };
            setProductosSeleccionados([...productosSeleccionados, nuevoProducto]);
        }
    };

    const eliminarProducto = (id: string) => {
        setProductosSeleccionados(productosSeleccionados.filter(p => p.id !== id));
    };

    const handleCantidadChange = (id: string, cantidad: number) => {
        const nuevos = productosSeleccionados.map(p =>
            p.id === id ? { ...p, cantidad } : p
        );
        setProductosSeleccionados(nuevos);
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Productos a Transferir</CardTitle>
                <AgregarProductoDialog
                    productos={productosCatalogo}
                    productosSeleccionadosIds={productosSeleccionadosIds}
                    onAgregar={agregarProducto}
                />
            </CardHeader>
            <CardContent>
                <TablaProductosTransferencia
                    productos={productosSeleccionados}
                    onRemove={eliminarProducto}
                    onCantidadChange={handleCantidadChange}
                    isEditing={isEditing}
                />
            </CardContent>
        </Card>
    );
}