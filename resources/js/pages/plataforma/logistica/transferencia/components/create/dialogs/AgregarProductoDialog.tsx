import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Producto } from "../../../types/transferencia-create";
import ProductoSelect from "../shared/ProductoSelect";

interface Props {
    productos: Producto[];
    productosSeleccionadosIds?: number[];
    onAgregar: (producto: Producto, cantidad: number) => void;
}

export default function AgregarProductoDialog({
    productos,
    productosSeleccionadosIds = [],
    onAgregar,
}: Props) {
    const [open, setOpen] = useState(false);
    const [cantidad, setCantidad] = useState(1);
    const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null);

    // Filtrar productos que ya están seleccionados
    const productosDisponibles = productos.filter(
        (p) => !productosSeleccionadosIds.includes(p.id)
    );

    const limpiarFormulario = () => {
        setProductoSeleccionado(null);
        setCantidad(1);
    };

    const agregarProducto = () => {
        if (!productoSeleccionado) return;
        if (cantidad <= 0) return;

        onAgregar(productoSeleccionado, cantidad);
        limpiarFormulario();
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={(value) => {
            setOpen(value);
            if (!value) limpiarFormulario();
        }}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1">
                    <Plus className="h-4 w-4" />
                    Agregar Producto
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Agregar Producto</DialogTitle>
                </DialogHeader>

                <div className="space-y-5">
                    <div className="space-y-2">
                        <Label>Producto</Label>
                        <ProductoSelect
                            productos={productosDisponibles}
                            value={productoSeleccionado}
                            onChange={setProductoSeleccionado}
                        />
                        {productosDisponibles.length === 0 && (
                            <p className="text-xs text-muted-foreground">
                                Todos los productos ya han sido agregados
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label>Cantidad</Label>
                        <Input
                            type="number"
                            min={1}
                            value={cantidad}
                            onChange={(e) => setCantidad(Number(e.target.value))}
                            className="dark:bg-zinc-900 dark:border-zinc-800"
                        />
                    </div>

                    <div className="flex justify-end">
                        <Button
                            type="button"
                            disabled={!productoSeleccionado || cantidad <= 0}
                            onClick={agregarProducto}
                        >
                            Agregar
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}