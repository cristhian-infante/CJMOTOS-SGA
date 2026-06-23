import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { X, Package, AlertCircle } from 'lucide-react';

interface AsignarProductoModalProps {
    isOpen: boolean;
    onClose: () => void;
    item: any;
    lpnsDisponibles: any[];
    onSuccess: () => void;
}

export default function AsignarProductoModal({ isOpen, onClose, item, lpnsDisponibles, onSuccess }: AsignarProductoModalProps) {
    const [selectedLpnId, setSelectedLpnId] = useState<string>('');
    const [cantidad, setCantidad] = useState<number>(1);
    const [error, setError] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [productosEnLpn, setProductosEnLpn] = useState<{[key: number]: any}>({});

    useEffect(() => {
        if (isOpen && item) {
            setCantidad(Math.min(item.cantidad_pendiente, 1));
            setSelectedLpnId('');
            setError('');
            
            // Obtener información de qué productos tiene cada LPN
            const productosPorLpn: {[key: number]: any} = {};
            lpnsDisponibles.forEach(lpn => {
                if (lpn.productos_diferentes && lpn.productos_diferentes.length > 0) {
                    productosPorLpn[lpn.id] = lpn;
                }
            });
            setProductosEnLpn(productosPorLpn);
        }
    }, [isOpen, item, lpnsDisponibles]);

    if (!isOpen || !item) return null;

    const maxCantidad = item.cantidad_pendiente;
    const lpnSeleccionado = lpnsDisponibles.find(l => l.id === parseInt(selectedLpnId));

    // Filtrar LPNs según reglas
    const lpnsFiltrados = lpnsDisponibles.filter((lpn: any) => {
        // No puede tener vehículos
        if (lpn.tiene_vehiculos) return false;
        
        // Si es CTN
        if (lpn.tipo_lpn === 'CTN') {
            // Si el CTN ya tiene productos
            if (lpn.productos_diferentes && lpn.productos_diferentes.length > 0) {
                // Verificar si ya tiene un producto diferente
                const tieneProductoDiferente = lpn.productos_diferentes.some(
                    (p: any) => p.producto_id !== item.producto_id
                );
                if (tieneProductoDiferente) return false;
            }
            return true;
        }
        
        // LPN: permite cualquier producto
        return true;
    });

    const handleSubmit = () => {
        if (!selectedLpnId) {
            setError('Debes seleccionar un LPN/CTN');
            return;
        }

        if (cantidad < 1 || cantidad > maxCantidad) {
            setError(`La cantidad debe estar entre 1 y ${maxCantidad}`);
            return;
        }

        // Validación CTN: no mezclar productos
        if (lpnSeleccionado?.tipo_lpn === 'CTN') {
            if (lpnSeleccionado.productos_diferentes && lpnSeleccionado.productos_diferentes.length > 0) {
                const tieneProductoDiferente = lpnSeleccionado.productos_diferentes.some(
                    (p: any) => p.producto_id !== item.producto_id
                );
                if (tieneProductoDiferente) {
                    setError('Los CTN solo pueden contener un tipo de producto. Usa un LPN para múltiples productos.');
                    return;
                }
            }
        }

        setIsSubmitting(true);
        setError('');

        router.post(route('recepcion.asignar-producto'), {
            compra_detalle_id: item.detalle_id,
            producto_id: item.producto_id,
            lpn_id: selectedLpnId,
            cantidad: cantidad,
            lote_id: item.lote_id,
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
                        <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Asignar Producto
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
                    {/* Información del producto */}
                    <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{item.nombre}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            SKU: {item.codigo_sku} | Lote: {item.lote_numero}
                        </p>
                        <p className="text-xs text-orange-600 dark:text-orange-400">
                            Pendiente: {item.cantidad_pendiente} unidades
                        </p>
                    </div>

                    {/* Cantidad */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Cantidad a asignar
                        </label>
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setCantidad(Math.max(1, cantidad - 1))}
                                className="rounded-lg border px-3 py-2 dark:border-gray-600"
                                disabled={cantidad <= 1}
                            >
                                -
                            </button>
                            <input
                                type="number"
                                value={cantidad}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    setCantidad(isNaN(val) ? 1 : Math.min(maxCantidad, Math.max(1, val)));
                                }}
                                className="w-20 rounded-lg border px-3 py-2 text-center dark:border-gray-600 dark:bg-gray-700"
                                min={1}
                                max={maxCantidad}
                            />
                            <button
                                type="button"
                                onClick={() => setCantidad(Math.min(maxCantidad, cantidad + 1))}
                                className="rounded-lg border px-3 py-2 dark:border-gray-600"
                                disabled={cantidad >= maxCantidad}
                            >
                                +
                            </button>
                            <span className="text-sm text-gray-500">de {maxCantidad}</span>
                        </div>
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
                            {lpnsFiltrados.map((lpn) => (
                                <option key={lpn.id} value={lpn.id}>
                                    {lpn.codigo_lpn} ({lpn.tipo_lpn}) - {lpn.estado}
                                    {lpn.cantidad_productos > 0 && ` | ${lpn.cantidad_productos} productos`}
                                    {lpn.tipo_lpn === 'CTN' && lpn.productos_diferentes && lpn.productos_diferentes.length > 0 && 
                                        ` | Contiene: ${lpn.productos_diferentes.map((p: any) => p.nombre).join(', ')}`
                                    }
                                </option>
                            ))}
                        </select>
                        <div className="mt-1 text-xs text-gray-500">
                            💡 CTN: solo 1 tipo de producto | LPN: múltiples productos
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
                        {isSubmitting ? 'Asignando...' : 'Asignar'}
                    </button>
                </div>
            </div>
        </div>
    );
}