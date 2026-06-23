import { TransferenciaShow } from "../../../types/transferencia-show";
import TrazabilidadEnvio from "./TrazabilidadEnvio";
import TrazabilidadSolicitud from "./TrazabilidadSolicitud";

interface Props {
    detalle_transferencia: TransferenciaShow;
}

export default function TrazabilidadTransferencia({
    detalle_transferencia,
}: Props) {

    if (
        detalle_transferencia.tipo_solicitud ===
        "SOLICITUD"
    ) {
        return (
            <TrazabilidadSolicitud
                detalle_transferencia={
                    detalle_transferencia
                }
            />
        );
    }

    return (
        <TrazabilidadEnvio
            detalle_transferencia={
                detalle_transferencia
            }
        />
    );
}