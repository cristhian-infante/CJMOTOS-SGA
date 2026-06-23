import { useState, useRef } from 'react';
import { router } from '@inertiajs/react';
import { HeaderStats } from './desktop/HeaderStats';
import { TablaProductos } from './desktop/TablaProductos';
import { TablaVehiculos } from './desktop/TablaVehiculos';
import { TablaCompletados } from './desktop/TablaCompletados';
import { ModalSinProductos } from './desktop/ModalSinProductos';
import AsignarProductoModal from './AsignarProductoModal';
import AsignarVehiculoModal from './AsignarVehiculoModal';
import { ScannerModal } from './components-scanner/ScannerModal';

export default function DesktopView({ compra, itemsPendientes, vehiculosPendientes, itemsCompletados, lpnsDisponibles, stats, puedeEditar }: any) {
    // Estados para modales
    const [modalProductoOpen, setModalProductoOpen] = useState(false);
    const [modalVehiculoOpen, setModalVehiculoOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<any>(null);
    const [selectedVehiculo, setSelectedVehiculo] = useState<any>(null);
    const [showScanner, setShowScanner] = useState(false);
    const [showSinProductosModal, setShowSinProductosModal] = useState(false);
    
    // Estados para paginación
    const [vehiculosPage, setVehiculosPage] = useState(1);
    const [completadosPage, setCompletadosPage] = useState(1);
    const itemsPerPage = 5;
    
    const totalVehiculosPages = Math.ceil((vehiculosPendientes?.length || 0) / itemsPerPage);
    const startVehiculosIndex = (vehiculosPage - 1) * itemsPerPage;
    const vehiculosPaginados = vehiculosPendientes?.slice(startVehiculosIndex, startVehiculosIndex + itemsPerPage) || [];
    
    const totalCompletadosPages = Math.ceil((itemsCompletados?.length || 0) / itemsPerPage);
    const startCompletadosIndex = (completadosPage - 1) * itemsPerPage;
    const completadosPaginados = itemsCompletados?.slice(startCompletadosIndex, startCompletadosIndex + itemsPerPage) || [];

    const mostrarSinProductosModal = () => setShowSinProductosModal(true);
    const cerrarSinProductosModal = () => {
        setShowSinProductosModal(false);
        router.get(route('recepcion.lista'));
    };

    const handleAbrirPistoleo = () => {
        if (stats.total_pendientes === 0) {
            mostrarSinProductosModal();
        } else {
            setShowScanner(true);
        }
    };

    const handleAbrirModalProducto = (item: any) => {
        setSelectedItem(item);
        setModalProductoOpen(true);
    };

    const handleAbrirModalVehiculo = (vehiculo: any) => {
        setSelectedVehiculo(vehiculo);
        setModalVehiculoOpen(true);
    };

    const handleSuccess = () => {
        window.location.reload();
    };

    return (
        <div className="flex h-full flex-1 flex-col gap-6 p-4">
            <HeaderStats
                compra={compra}
                stats={stats}
                lpnsDisponibles={lpnsDisponibles}
                onAbrirPistoleo={handleAbrirPistoleo}
                mostrarPistoleo={stats.total_pendientes > 0 && compra.estado !== 'recibido'}
            />

            <TablaProductos itemsPendientes={itemsPendientes} onAsignar={handleAbrirModalProducto} />

            <TablaVehiculos
                vehiculosPendientes={vehiculosPendientes}
                vehiculosPaginados={vehiculosPaginados}
                currentPage={vehiculosPage}
                totalPages={totalVehiculosPages}
                onPageChange={setVehiculosPage}
                onAsignar={handleAbrirModalVehiculo}
            />

            <TablaCompletados
                itemsCompletados={itemsCompletados}
                completadosPaginados={completadosPaginados}
                currentPage={completadosPage}
                totalPages={totalCompletadosPages}
                onPageChange={setCompletadosPage}
            />

            {/* Mensaje cuando no hay nada pendiente */}
            {(!vehiculosPendientes || vehiculosPendientes.length === 0) && 
             (!itemsPendientes || itemsPendientes.length === 0) && (
                <div className="rounded-lg border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-900">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                        <svg className="h-8 w-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">¡Recepción completada!</h3>
                    <p className="text-sm text-gray-500">Todos los productos y vehículos han sido asignados a LPN/CTN.</p>
                </div>
            )}

            {/* Modales */}
            <ScannerModal
                isOpen={showScanner}
                onClose={() => setShowScanner(false)}
                compra={compra}
                itemsPendientes={itemsPendientes}
                vehiculosPendientes={vehiculosPendientes}
                lpnsDisponibles={lpnsDisponibles}
                onSuccess={handleSuccess}
            />

            <ModalSinProductos isOpen={showSinProductosModal} onClose={cerrarSinProductosModal} />

            <AsignarProductoModal
                isOpen={modalProductoOpen}
                onClose={() => setModalProductoOpen(false)}
                item={selectedItem}
                lpnsDisponibles={lpnsDisponibles}
                onSuccess={handleSuccess}
            />

            <AsignarVehiculoModal
                isOpen={modalVehiculoOpen}
                onClose={() => setModalVehiculoOpen(false)}
                vehiculo={selectedVehiculo}
                lpnsDisponibles={lpnsDisponibles}
                onSuccess={handleSuccess}
            />
        </div>
    );
}