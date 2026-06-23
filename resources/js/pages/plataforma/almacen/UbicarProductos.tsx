// resources/js/Pages/almacen/UbicarProductos.tsx

import { useState, useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    CheckCircle,
    PackageCheck,
    QrCode,
    Printer,
    Truck,
    Box,
    AlertCircle,
    ScanLine,
} from 'lucide-react';

interface UbicarProductosProps {
    ordenesPendientes: any[];
    lpnActual: any | null;
    ultimosEscaneos: any[];
}

export default function UbicarProductos({ ordenesPendientes, lpnActual, ultimosEscaneos }: UbicarProductosProps) {
    const [mode, setMode] = useState<'scan_lpn' | 'scan_producto'>('scan_lpn');
    const [scanInput, setScanInput] = useState('');
    const [lpnSeleccionado, setLpnSeleccionado] = useState<any>(null);
    const [productoActual, setProductoActual] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [ordenActual, setOrdenActual] = useState<any>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Auto-focus al input siempre
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, [mode, lpnSeleccionado]);

    // Reproducir sonido de éxito/error
    const playBeep = (type: 'success' | 'error') => {
        const audio = new Audio(type === 'success' ? '/sounds/beep-success.mp3' : '/sounds/beep-error.mp3');
        audio.play().catch(() => { }); // Ignorar si no hay sonido
    };

    // Procesar escaneo de LPN
    const handleScanLPN = async (codigo: string) => {
        setLoading(true);
        try {
            const response = await fetch(route('almacen.buscar-lpn'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({ codigo_lpn: codigo }),
            });

            const data = await response.json();
            if (data.success) {
                setLpnSeleccionado(data.lpn);
                setMode('scan_producto');
                setScanInput('');
                playBeep('success');
                toast.success(`LPN ${codigo} seleccionado. Ahora escanee los productos.`);
            } else {
                playBeep('error');
                toast.error(data.message);
            }
        } catch (error) {
            playBeep('error');
            toast.error('Error al buscar LPN');
        } finally {
            setLoading(false);
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    };

    // Procesar escaneo de producto (VIN, chasis o SKU)
    const handleScanProducto = async (codigo: string) => {
        if (!lpnSeleccionado) {
            toast.error('Primero escanee un LPN');
            setMode('scan_lpn');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(route('almacen.buscar-producto'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    codigo: codigo,
                    lpn_id: lpnSeleccionado.id,
                }),
            });

            const data = await response.json();
            if (data.success) {
                setProductoActual(data.producto);
                playBeep('success');

                // Confirmación visual y automática
                setTimeout(() => {
                    confirmarUbicacion();
                }, 500);
            } else {
                playBeep('error');
                toast.error(data.message);
                if (data.message.includes('pertenece a otra orden')) {
                    setMode('scan_lpn');
                    setLpnSeleccionado(null);
                }
            }
        } catch (error) {
            playBeep('error');
            toast.error('Error al buscar producto');
        } finally {
            setLoading(false);
        }
    };

    // Confirmar ubicación automáticamente
    const confirmarUbicacion = async () => {
        if (!lpnSeleccionado || !productoActual) return;

        try {
            const response = await fetch(route('almacen.confirmar-ubicacion'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    lpn_id: lpnSeleccionado.id,
                    producto_id: productoActual.producto_id,
                    unidad_fisica_id: productoActual.unidad_fisica_id,
                    cantidad: productoActual.cantidad || 1,
                }),
            });

            const data = await response.json();
            if (data.success) {
                playBeep('success');
                toast.success(`${productoActual.nombre} ubicado correctamente`);
                setProductoActual(null);
                setScanInput('');

                // Recargar datos actualizados
                router.reload({ only: ['lpnActual', 'ultimosEscaneos'] });
            } else {
                playBeep('error');
                toast.error(data.message);
            }
        } catch (error) {
            playBeep('error');
            toast.error('Error al confirmar ubicación');
        }
    };

    // Generar etiquetas para una orden
    const generarEtiquetas = async (ordenId: number) => {
        setLoading(true);
        try {
            const response = await fetch(route('almacen.generar-etiquetas', { orden_id: ordenId }), {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            const data = await response.json();
            if (data.success) {
                toast.success(`Se generaron ${data.cantidad} etiquetas`);
                // Abrir ventana de impresión
                window.open(data.pdf_url, '_blank');
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error('Error al generar etiquetas');
        } finally {
            setLoading(false);
        }
    };

    // Manejar el enter en el input
    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && scanInput.trim()) {
            e.preventDefault();
            if (mode === 'scan_lpn') {
                handleScanLPN(scanInput.trim());
            } else {
                handleScanProducto(scanInput.trim());
            }
            setScanInput('');
        }
    };

    return (
        <div className="container mx-auto py-6 space-y-6 max-w-5xl">
            {/* Header */}
            <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <CardContent className="pt-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold flex items-center gap-2">
                                <ScanLine className="h-6 w-6" />
                                Modo Almacenero - Ubicación de Productos
                            </h1>
                            <p className="text-blue-100 mt-1">
                                Escanee LPN → Escanee Producto → Ubicación automática
                            </p>
                        </div>
                        {lpnSeleccionado && (
                            <Badge className="bg-white text-blue-700">
                                LPN Activo: {lpnSeleccionado.codigo_lpn}
                            </Badge>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Área principal de escaneo */}
            <Card className="border-2 border-blue-200 shadow-lg">
                <CardContent className="pt-8 pb-8">
                    <div className="text-center mb-6">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 text-gray-700 mb-4">
                            {mode === 'scan_lpn' ? (
                                <>
                                    <QrCode className="h-5 w-5" />
                                    <span>Esperando escaneo de LPN...</span>
                                </>
                            ) : (
                                <>
                                    <PackageCheck className="h-5 w-5" />
                                    <span>Escaneando productos para LPN {lpnSeleccionado?.codigo_lpn}</span>
                                </>
                            )}
                        </div>

                        <div className="max-w-md mx-auto">
                            <Input
                                ref={inputRef}
                                type="text"
                                value={scanInput}
                                onChange={(e) => setScanInput(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder={
                                    mode === 'scan_lpn'
                                        ? "Escanee o ingrese el código LPN..."
                                        : "Escanee chasis, VIN o SKU del producto..."
                                }
                                className="text-center text-lg py-6 font-mono"
                                autoFocus
                                disabled={loading}
                            />
                        </div>

                        {loading && (
                            <div className="mt-4 flex justify-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            </div>
                        )}

                        {productoActual && (
                            <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                                <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                                <p className="font-semibold text-green-800">{productoActual.nombre}</p>
                                {productoActual.nro_serie_chasis && (
                                    <p className="text-sm font-mono text-green-600">{productoActual.nro_serie_chasis}</p>
                                )}
                                <p className="text-xs text-green-500 mt-2">Ubicando automáticamente...</p>
                            </div>
                        )}
                    </div>

                    {/* Botón para cambiar modo manualmente */}
                    {mode === 'scan_producto' && (
                        <div className="text-center mt-4">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setMode('scan_lpn');
                                    setLpnSeleccionado(null);
                                    setProductoActual(null);
                                    toast.info('Cambiado a modo escaneo de LPN');
                                }}
                            >
                                Cambiar LPN
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Órdenes pendientes por ubicar */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Truck className="h-5 w-5" />
                        Órdenes de Compra Pendientes por Ubicar
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {ordenesPendientes.map((orden) => (
                            <div key={orden.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <div>
                                    <p className="font-semibold">{orden.numero_orden}</p>
                                    <p className="text-sm text-gray-500">
                                        {orden.proveedor?.razon_social} | {orden.unidades_pendientes} unidades pendientes
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => generarEtiquetas(orden.id)}
                                        className="gap-2"
                                    >
                                        <Printer className="h-4 w-4" />
                                        Packing List
                                    </Button>
                                    <Button
                                        size="sm"
                                        onClick={() => {
                                            // Seleccionar esta orden y preparar para escaneo
                                            setOrdenActual(orden);
                                            toast.info(`Orden ${orden.numero_orden} seleccionada`);
                                        }}
                                    >
                                        Ubicar
                                    </Button>
                                </div>
                            </div>
                        ))}
                        {ordenesPendientes.length === 0 && (
                            <p className="text-center text-gray-500 py-4">
                                No hay órdenes pendientes por ubicar
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Últimos escaneos */}
            {ultimosEscaneos.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Últimos productos ubicados</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {ultimosEscaneos.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-3 p-2 border-b">
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                    <span className="font-mono text-sm">{item.codigo}</span>
                                    <span className="text-sm">{item.producto}</span>
                                    <span className="text-xs text-gray-500 ml-auto">{item.fecha}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}