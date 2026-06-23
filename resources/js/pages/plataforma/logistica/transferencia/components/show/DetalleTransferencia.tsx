import { TransferenciaShow } from "../../types/transferencia-show";
import HeaderTransferencia from "./cards/HeaderTransferencia";
import TransferenciaStats from "./cards/TransferenciaStats";
import InformacionSucursales from "./cards/InformacionSucursales";
import TablaDetalleTransferencia from "./cards/TablaDetalleTransferencia";
import ObservacionesTransferencia from "./cards/ObservacionesTransferencia";
import TrazabilidadTransferencia from "./cards/TrazabilidadTransferencia";


interface Props {
    detalle_transferencia: TransferenciaShow;
}

export default function DetalleTransferencia({
    detalle_transferencia,
}: Props) {
    return (
        <div className="space-y-6">
            {/* HEADER */}

            <HeaderTransferencia detalle_transferencia={detalle_transferencia} />

            {/* KPIS */}
            <TransferenciaStats detalle_transferencia={detalle_transferencia} />


            {/* INFORMACIÓN */}

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    {/* SUCURSALES */}

                    <InformacionSucursales detalle_transferencia={detalle_transferencia} />

                    {/* DETALLE */}

                    <TablaDetalleTransferencia detalle_transferencia={detalle_transferencia} />
                </div>

                {/* SIDEBAR */}

                <div className="space-y-6">

                    <TrazabilidadTransferencia detalle_transferencia={detalle_transferencia} />
                    <ObservacionesTransferencia detalle_transferencia={detalle_transferencia} />
                </div>
            </div>
        </div>
    );
}