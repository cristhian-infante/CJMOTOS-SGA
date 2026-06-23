import {
    TransferenciaCargaDetalle,
} from "../../types/transferencia-carga";

import ProductoPendienteCard from "./ProductoPendienteCard";

interface Props {
    detalles: TransferenciaCargaDetalle[];

    cargas: Record<
        number,
        {
            lpn_id: number;
            codigo_lpn: string;
            cantidad: number;
            lote_id?: number | null;
            unidad_fisica_id?: number | null;
        }[]
    >;

    onCargar: (
        detalle: TransferenciaCargaDetalle
    ) => void;
}

export default function ListaProductosPendientes({
    detalles,
    cargas,
    onCargar,
}: Props) {
    return (
        <div className="grid gap-4">
            {detalles.map((detalle) => (
                <ProductoPendienteCard
                    key={detalle.id}
                    detalle={detalle}
                    cargas={
                        cargas[detalle.id] || []
                    }
                    onCargar={onCargar}
                />
            ))}
        </div>
    );
}