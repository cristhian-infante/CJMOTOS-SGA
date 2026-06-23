// components/OrdenCompraForm/index.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import GeneralTab from './GeneralTab';
import ProductsTab from './ProductsTab';
import FinanceTab from './FinanceTab';
import LogisticsTab from './LogisticsTab';
import { 
    DetalleFormulario, 
    FormErrors, 
    OrdenCompra, 
    OrdenCompraFormData, 
    TabId,
    Proveedores,
    Sucursales,
    Producto,
    MetodoPago,
    MotivoCancelacion
} from '../types';

interface OrdenCompraFormProps {
    proveedores: Proveedores[];
    sucursales: Sucursales[];
    productos: Producto[];
    metodosPago?: MetodoPago[];
    ordenCompra?: OrdenCompra;
    motivosCancelacion?: MotivoCancelacion[];
}

const getCurrentDateTime = (): string => {
    const now = new Date();
    return now.toISOString().slice(0, 16);
};

const getMinFechaEstimada = (): string => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
};

const getInitialFormData = (ordenCompra?: OrdenCompra): OrdenCompraFormData => ({
    tipo_compra: ordenCompra?.tipo_compra || 'local',                    // ✓ CORREGIDO
    proveedor_id: ordenCompra?.proveedor_id || null,
    sucursal_destino_id: ordenCompra?.sucursal_destino_id || null,
    fecha_compra: ordenCompra?.fecha_compra ? new Date(ordenCompra.fecha_compra).toISOString().slice(0, 16) : getCurrentDateTime(),
    fecha_llegada_estimada: ordenCompra?.fecha_llegada_estimada ? new Date(ordenCompra.fecha_llegada_estimada).toISOString().split('T')[0] : '',
    incoterm: (ordenCompra?.incoterm as any) || 'FOB',                   // ✓ CORREGIDO
    lugar_incoterm: ordenCompra?.lugar_incoterm || '',                   // ✓ CORREGIDO
    nro_bl: ordenCompra?.nro_bl || '',                                   // ✓ CORREGIDO
    nro_dua: ordenCompra?.nro_dua || '',                                 // ✓ CORREGIDO
    moneda: ordenCompra?.moneda || 'PEN',
    tipo_cambio: ordenCompra?.tipo_cambio || '3.50',                     // ✓ CORREGIDO
    impuestos: parseFloat(ordenCompra?.impuestos || '0'),
    gastos_envio: parseFloat(ordenCompra?.gastos_envio || '0'),
    seguro: parseFloat(ordenCompra?.seguro || '0'),
    gastos_aduana: parseFloat(ordenCompra?.gastos_aduana || '0'),
    metodo_pago_id: ordenCompra?.metodo_pago_id || null,
    observaciones: ordenCompra?.observaciones || '',                     // ✓ CORREGIDO
    subtotal: 0,
    total: parseFloat(ordenCompra?.total || '0'),
});

const convertirDetalles = (detalles?: OrdenCompra['detalles_compra']): DetalleFormulario[] => {
    if (!detalles) return [];
    return detalles.map(det => ({
        id: det.id.toString(),
        producto_id: det.producto_id,
        producto_nombre: (det as any).producto?.nombre || '',
        producto_codigo_sku: (det as any).producto?.codigo_sku || '',
        cantidad_pedida: det.cantidad_pedida,
        precio_unitario: parseFloat(det.precio_unitario),
        subtotal: parseFloat(det.subtotal)
    }));
};

export default function OrdenCompraForm({ 
    proveedores, 
    sucursales, 
    productos, 
    metodosPago = [], 
    ordenCompra,
    motivosCancelacion = []
}: OrdenCompraFormProps) {
    const isEditing = !!ordenCompra;
    const [activeTab, setActiveTab] = useState<TabId>('general');
    const [detalles, setDetalles] = useState<DetalleFormulario[]>(() => convertirDetalles(ordenCompra?.detalles_compra));
    const [formData, setFormData] = useState<OrdenCompraFormData>(() => getInitialFormData(ordenCompra));
    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isDisabled = isEditing && ordenCompra?.estado !== 'pendiente';

    useEffect(() => {
        const subtotal = detalles.reduce((sum, det) => sum + det.subtotal, 0);
        const costosAdicionales = formData.impuestos + formData.gastos_envio + formData.seguro + formData.gastos_aduana;
        const total = subtotal + costosAdicionales;
        
        setFormData(prev => ({ ...prev, subtotal, total }));
    }, [detalles, formData.impuestos, formData.gastos_envio, formData.seguro, formData.gastos_aduana]);

    const handleFieldChange = useCallback((field: keyof OrdenCompraFormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
    }, [errors]);

    const agregarDetalle = useCallback((detalle: DetalleFormulario) => {
        setDetalles(prev => [...prev, detalle]);
        if (errors.detalles) setErrors(prev => ({ ...prev, detalles: '' }));
    }, [errors]);

    const actualizarDetalle = useCallback((id: string, campo: keyof DetalleFormulario, valor: number) => {
        setDetalles(prev => prev.map(det => {
            if (det.id === id) {
                const updated = { ...det, [campo]: valor };
                updated.subtotal = updated.cantidad_pedida * updated.precio_unitario;
                return updated;
            }
            return det;
        }));
    }, []);

    const eliminarDetalle = useCallback((id: string) => {
        setDetalles(prev => prev.filter(det => det.id !== id));
    }, []);

    const validarFormulario = (): boolean => {
        const newErrors: FormErrors = {};
        
        if (detalles.length === 0) newErrors.detalles = 'Debe agregar al menos un producto';
        if (!formData.proveedor_id) newErrors.proveedor_id = 'Seleccione un proveedor';
        if (!formData.sucursal_destino_id) newErrors.sucursal_destino_id = 'Seleccione una sucursal destino';
        if (!formData.fecha_llegada_estimada) newErrors.fecha_llegada_estimada = 'Ingrese la fecha de llegada estimada';
        
        for (const detalle of detalles) {
            if (detalle.cantidad_pedida <= 0) {
                newErrors[`cantidad_${detalle.id}`] = 'Cantidad debe ser mayor a 0';
            }
            if (detalle.precio_unitario <= 0) {
                newErrors[`precio_${detalle.id}`] = 'Precio debe ser mayor a 0';
            }
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!validarFormulario()) return;
        if (isDisabled) {
            toast.error('No se puede editar una orden no pendiente');
            return;
        }

        setIsSubmitting(true);

        const dataToSend = {
            ...formData,
            detalles: detalles.map(({ id, producto_nombre, producto_codigo_sku, ...rest }) => rest),
        };

        const url = isEditing 
            ? route('ordenes-compras.update', ordenCompra.numero_orden)
            : route('ordenes-compras.store');
        
        const method = isEditing ? 'put' : 'post';

        router[method](url, dataToSend, {
            preserveState: false,
            onSuccess: () => {
                setTimeout(() => {
                    window.location.href = route('ordenes-compras.index');
                }, 1500);
            },
            onError: (errorResponse) => {
                setErrors(errorResponse);
                setIsSubmitting(false);
            }
        });
    };

    const tabs = [
        { id: 'general' as TabId, label: 'General', icon: '📋' },
        { id: 'products' as TabId, label: 'Productos', icon: '🛒' },
        { id: 'finance' as TabId, label: 'Finanzas', icon: '💰' },
        { id: 'logistics' as TabId, label: 'Logística', icon: '🚚' },
    ];

    const totalProductos = detalles.length;
    const totalUnidades = detalles.reduce((sum, d) => sum + d.cantidad_pedida, 0);

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">
                        {isEditing ? 'Editar Orden de Compra' : 'Nueva Orden de Compra'}
                    </h1>
                    {isEditing && (
                        <p className="text-sm text-muted-foreground mt-1">
                            Orden N°: {ordenCompra.numero_orden} | Estado: <span className="font-medium">{ordenCompra.estado}</span>
                        </p>
                    )}
                </div>
            </div>

            <div className="border-b border-border">
                <nav className="flex gap-1 overflow-x-auto">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`
                                px-4 py-2 text-sm font-medium rounded-t-lg transition-all
                                ${activeTab === tab.id
                                    ? 'bg-background text-primary border-b-2 border-primary'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                                }
                            `}
                        >
                            <span className="mr-2">{tab.icon}</span>
                            {tab.label}
                            {tab.id === 'products' && detalles.length > 0 && (
                                <span className="ml-2 px-1.5 py-0.5 text-xs bg-primary/20 text-primary rounded-full">
                                    {detalles.length}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>
            </div>

            <div className="min-h-[400px]">
                {activeTab === 'general' && (
                    <GeneralTab
                        formData={formData}
                        onChange={handleFieldChange}
                        proveedores={proveedores}
                        sucursales={sucursales}
                        errors={errors}
                        isDisabled={isDisabled}
                        minFechaEstimada={getMinFechaEstimada()}
                        formatFechaCompra={(date) => new Date(date).toLocaleString('es-PE')}
                        ordenCompra={ordenCompra}
                    />
                )}

                {activeTab === 'products' && (
                    <ProductsTab
                        productos={productos}
                        detalles={detalles}
                        onAgregar={agregarDetalle}
                        onActualizar={actualizarDetalle}
                        onEliminar={eliminarDetalle}
                        isDisabled={isDisabled}
                        errors={errors}
                    />
                )}

                {activeTab === 'finance' && (
                    <FinanceTab
                        formData={formData}
                        onChange={handleFieldChange}
                        subtotal={formData.subtotal}
                        metodosPago={metodosPago}
                        errors={errors}
                        isDisabled={isDisabled}
                    />
                )}

                {activeTab === 'logistics' && (
                    <LogisticsTab
                        formData={formData}
                        onChange={handleFieldChange}
                        errors={errors}
                        isDisabled={isDisabled}
                    />
                )}
            </div>

            <div className="sticky bottom-0 mt-6 bg-card border-t border-border -mx-4 px-4 py-4 shadow-lg rounded-t-lg z-10">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-center sm:text-left">
                        <div className="text-sm text-muted-foreground">
                            Productos: <span className="font-medium text-foreground">{totalProductos}</span> |
                            Unidades: <span className="font-medium text-foreground">{totalUnidades}</span>
                        </div>
                        <div className="text-2xl font-bold text-green-600 dark:text-green-500">
                            {new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2 }).format(formData.total)} {formData.moneda}
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Button type="button" variant="outline" onClick={() => window.history.back()}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isSubmitting || detalles.length === 0 || isDisabled} className="min-w-[180px]">
                            {isSubmitting ? (
                                <><span className="animate-spin mr-2">⏳</span>{isEditing ? 'Actualizando...' : 'Registrando...'}</>
                            ) : (
                                isEditing ? 'Actualizar Orden' : 'Registrar Orden'
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </form>
    );
}