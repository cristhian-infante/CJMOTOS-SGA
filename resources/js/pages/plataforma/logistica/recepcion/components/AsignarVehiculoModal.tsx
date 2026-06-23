import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { X, Truck, AlertCircle } from 'lucide-react';

interface AsignarVehiculoModalProps {
    isOpen: boolean;
    onClose: () => void;
    vehiculo: any;
    lpnsDisponibles: any[];
    onSuccess: () => void;
}

export default function AsignarVehiculoModal({ isOpen, onClose, vehiculo, lpnsDisponibles, onSuccess }: AsignarVehiculoModalProps) {
    const [selectedLpnId, setSelectedLpnId] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen && vehiculo) {
            setSelectedLpnId('');
            setError('');
        }
    }, [isOpen, vehiculo]);

    if (!isOpen || !vehiculo) return null;

    const lpnSeleccionado = lpnsDisponibles.find(l => l.id === parseInt(selectedLpnId));
    
    // 🔥 FILTRO CORREGIDO - Para vehículos:
    // - CTN: solo si está VACÍO (máximo 1 vehículo)
    // - LPN: cualquier LPN que NO tenga productos (puede tener 0, 1 o más vehículos)
    const lpnsDisponiblesVehiculos = lpnsDisponibles.filter(lpn => {
        const productos = lpn.cantidad_productos ?? 0;
        const tipo = (lpn.tipo_lpn || '').toUpperCase();
        const estado = lpn.estado || '';
        
        // Si tiene productos, no se puede usar para vehículos
        if (productos > 0) return false;
        
        // CTN: solo si está vacío
        if (tipo === 'CTN') {
            return estado === 'VACIO';
        }
        
        // LPN: siempre que no tenga productos (puede tener vehículos)
        return true;
    });

    const handleSubmit = () => {
        if (!selectedLpnId) {
            setError('Debes seleccionar un LPN/CTN');
            return;
        }

        // Validar CTN
        if (lpnSeleccionado?.tipo_lpn === 'CTN' && lpnSeleccionado?.estado !== 'VACIO') {
            setError('Los CTN solo pueden asignarse si están vacíos');
            return;
        }

        // Validar que no tenga productos
        if (lpnSeleccionado?.cantidad_productos > 0) {
            setError('No puedes mezclar vehículos con productos en el mismo LPN/CTN');
            return;
        }

        setIsSubmitting(true);
        setError('');

        router.post(route('recepcion.asignar-vehiculo'), {
            unidad_fisica_id: vehiculo.id,
            lpn_id: selectedLpnId,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setIsSubmitting(false);
                onSuccess();
                onClose();
            },
            onError: (errors) => {
                setIsSubmitting(false);
                setError(Object.values(errors).join(', '));
            }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-white shadow-xl dark:bg-gray-800">
                {/* Header */}
                <div className="flex items-center justify-between border-b p-4 dark:border-gray-700">
                    <div className="flex items-center gap-2">
                        <Truck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Asignar Vehículo
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-lg p-1 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                        <X className="h-5 w-5 text-gray-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-4 space-y-4">
                    {/* Información del vehículo */}
                    <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{vehiculo.nombre}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            VIN: {vehiculo.nro_serie_chasis}
                        </p>
                        {vehiculo.nro_motor && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Motor: {vehiculo.nro_motor}
                            </p>
                        )}
                        {vehiculo.color_nombre && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Color: {vehiculo.color_nombre}
                            </p>
                        )}
                        <p className="text-xs text-blue-600 dark:text-blue-400">
                            Lote: {vehiculo.lote_numero}
                        </p>
                    </div>

                    {/* Selección de LPN */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Seleccionar LPN / CTN
                        </label>
                        <select
                            value={selectedLpnId}
                            onChange={(e) => setSelectedLpnId(e.target.value)}
                            className="w-full rounded-lg border p-2 dark:border-gray-600 dark:bg-gray-700"
                        >
                            <option value="">-- Seleccionar --</option>
                            {lpnsDisponiblesVehiculos.map((lpn) => (
                                <option key={lpn.id} value={lpn.id}>
                                    {lpn.codigo_lpn} ({lpn.tipo_lpn})
                                    {lpn.estado === 'VACIO' ? ' - Vacío' : ` - ${lpn.estado}`}
                                    {lpn.cantidad_vehiculos > 0 && ` | ${lpn.cantidad_vehiculos} vehículo${lpn.cantidad_vehiculos > 1 ? 's' : ''}`}
                                    {lpn.cantidad_productos > 0 && ` | ${lpn.cantidad_productos} productos`}
                                </option>
                            ))}
                        </select>
                        {lpnsDisponiblesVehiculos.length === 0 && (
                            <p className="mt-1 text-xs text-yellow-600">
                                No hay LPN/CTN disponibles para vehículos
                            </p>
                        )}
                        <div className="mt-1 text-xs text-gray-500">
                            💡 CTN: solo vacíos | LPN: pueden tener múltiples vehículos
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
                            <AlertCircle className="h-4 w-4" />
                            {error}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex gap-3 border-t p-4 dark:border-gray-700">
                    <button
                        onClick={onClose}
                        className="flex-1 rounded-lg border border-gray-300 py-2 text-sm font-medium dark:border-gray-600"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !selectedLpnId}
                        className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {isSubmitting ? 'Asignando...' : 'Asignar Vehículo'}
                    </button>
                </div>
            </div>
        </div>
    );
}