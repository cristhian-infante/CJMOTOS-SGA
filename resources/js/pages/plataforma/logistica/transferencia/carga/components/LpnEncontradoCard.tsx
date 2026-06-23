import { Button } from "@/components/ui/button";

interface Props {
    lpnEncontrado: any;
    onAgregar: () => void;
}

export default function LpnEncontradoCard({
    lpnEncontrado,
    onAgregar,
}: Props) {
    if (!lpnEncontrado) return null;

    return (
        <div className="rounded-lg border p-4 space-y-4">
            <div>
                <p>
                    <strong>Código:</strong>{" "}
                    {lpnEncontrado.lpn.codigo_lpn}
                </p>

                <p>
                    <strong>Producto:</strong>{" "}
                    {lpnEncontrado.nombre_producto}
                </p>

                <p>
                    <strong>Cantidad:</strong>{" "}
                    {lpnEncontrado.cantidad}
                </p>
            </div>

            <Button
                className="w-full"
                onClick={onAgregar}
            >
                Agregar a la carga
            </Button>
        </div>
    );
}