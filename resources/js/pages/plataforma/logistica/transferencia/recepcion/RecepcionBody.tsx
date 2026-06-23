import { RecepcionTransferencia } from "../types/transferencia-recepcion";
import { RecepcionHeader } from "./components/recepcion-header";
import { RecepcionObservaciones } from "./components/recepcion-observaciones";
import { RecepcionProductosTable } from "./components/recepcion-productos-table";
import { RecepcionResumen } from "./components/recepcion-resumen";
import { RecepcionSucursales } from "./components/recepcion-sucursales";
import { useRecepcionTransferencia } from "./hooks/useRecepcionTransferencia";

interface Props {
    transferencia: RecepcionTransferencia;
}

export function RecepcionBody({ transferencia }: Props) {
    const recepcion = useRecepcionTransferencia(transferencia);

    return (
        <div className="space-y-6">
            <RecepcionHeader
                transferencia={transferencia}
                editMode={recepcion.editMode}
                isSubmitting={recepcion.isSubmitting}
                onToggleEdit={recepcion.onToggleEdit}
                onConfirmar={recepcion.confirmarRecepcion}
                onCancelar={recepcion.cancelar}
            />

            <RecepcionSucursales transferencia={transferencia} />

            <RecepcionResumen
                totalSolicitado={recepcion.totalSolicitado}
                totalRecibido={recepcion.totalRecibido}
                totalPendiente={recepcion.totalPendiente}
            />

            <RecepcionProductosTable
                productos={recepcion.productosRecibidos}
                editMode={recepcion.editMode}
                onCantidadChange={recepcion.handleCantidadChange}
                onObservacionChange={recepcion.handleObservacionChange}
                onToggleUnidad={recepcion.toggleUnidad}
                onSeleccionarTodas={recepcion.seleccionarTodas}
                onDeseleccionarTodas={recepcion.deseleccionarTodas}
            />

            <RecepcionObservaciones observaciones={transferencia.observaciones} />
        </div>
    );
}