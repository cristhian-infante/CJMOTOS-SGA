// resources/js/Pages/plataforma/operaciones/compras/Recepcion.tsx

import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import RecepcionHeader from './recepcion/RecepcionHeader';
import InfoProveedorSucursal from './recepcion/InfoProveedorSucursal';
import StatsResumen from './recepcion/StatsResumen';
import BarraProgreso from './recepcion/BarraProgreso';
import ProductoCard from './recepcion/ProductoCard';
import VehiculoCard from './recepcion/VehiculoCard'; // Nuevo componente para vehículos
import FooterAcciones from './recepcion/FooterAcciones';

// Types
interface VehiculoUnidad {
    id: number;
    producto_id: number;
    nro_serie_chasis: string;
    nro_motor: string;
    color_nombre: string;
    anio_fabricacion: string;
    estado_stock: string;
}

interface VehiculoPorProducto {
    producto: {
        id: number;
        codigo_sku: string;
        nombre: string;
        es_vehiculo: number;
    };
    unidades: VehiculoUnidad[];
    cantidad_pedida: number;
}

interface ProductoGeneral {
    id: number;
    producto: { id: number; codigo_sku: string; nombre: string };
    cantidad_pedida: number;
    cantidad_recibida: number;
}

interface VehiculoState {
    id: number;
    producto_id: number;
    producto_nombre: string;
    producto_sku: string;
    nro_serie_chasis: string;
    nro_motor: string;
    color_nombre: string;
    estado: 'recibido' | 'defectuoso' | 'faltante';
    observacion: string;
}

interface ProductoGeneralState extends ProductoGeneral {
    estado: 'recibido' | 'defectuoso' | 'faltante';
    observacion: string;
}

interface Props {
    orden_compra: { id: number; numero_orden: string; estado: string };
    productos_generales: ProductoGeneral[];
    unidades_por_producto: Record<string, VehiculoPorProducto>; // Nuevo prop
    proveedor: { razon_social: string; ruc: string; direccion: string };
    sucursal_destino: { nombre: string; direccion: string; telefono: string };
    total_vehiculos: number;
    total_productos_generales: number;
}

export default function Recepcion({ 
    orden_compra, 
    productos_generales, 
    unidades_por_producto, 
    proveedor, 
    sucursal_destino,
    total_vehiculos,
    total_productos_generales
}: Props) {
    
    // Convertir vehículos a estado plano
    const vehiculosIniciales: VehiculoState[] = [];
    Object.values(unidades_por_producto || {}).forEach(vehiculoProducto => {
        vehiculoProducto.unidades.forEach(unidad => {
            vehiculosIniciales.push({
                id: unidad.id,
                producto_id: unidad.producto_id,
                producto_nombre: vehiculoProducto.producto.nombre,
                producto_sku: vehiculoProducto.producto.codigo_sku,
                nro_serie_chasis: unidad.nro_serie_chasis,
                nro_motor: unidad.nro_motor,
                color_nombre: unidad.color_nombre,
                estado: 'recibido',
                observacion: ''
            });
        });
    });

    // Estado para productos generales
    const [productos, setProductos] = useState<ProductoGeneralState[]>(() =>
        productos_generales.map(p => ({ ...p, estado: 'recibido', observacion: '' }))
    );
    
    // Estado para vehículos
    const [vehiculos, setVehiculos] = useState<VehiculoState[]>(vehiculosIniciales);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Handlers para productos
    const updateProductoEstado = (id: number, estado: ProductoGeneralState['estado']) =>
        setProductos(prev => prev.map(p => p.id === id ? { ...p, estado } : p));

    const updateProductoCantidad = (id: number, cantidad: number) =>
        setProductos(prev => prev.map(p => p.id === id ? { ...p, cantidad_recibida: cantidad } : p));

    const updateProductoObservacion = (id: number, observacion: string) =>
        setProductos(prev => prev.map(p => p.id === id ? { ...p, observacion } : p));

    // Handlers para vehículos
    const updateVehiculoEstado = (id: number, estado: VehiculoState['estado']) =>
        setVehiculos(prev => prev.map(v => v.id === id ? { ...v, estado } : v));

    const updateVehiculoObservacion = (id: number, observacion: string) =>
        setVehiculos(prev => prev.map(v => v.id === id ? { ...v, observacion } : v));

    // Cálculos
    const stats = {
        totalLineas: productos.length + vehiculos.length,
        recibidas: [...productos.filter(p => p.estado === 'recibido'), ...vehiculos.filter(v => v.estado === 'recibido')].length,
        defectuosas: [...productos.filter(p => p.estado === 'defectuoso'), ...vehiculos.filter(v => v.estado === 'defectuoso')].length,
        faltantes: [...productos.filter(p => p.estado === 'faltante'), ...vehiculos.filter(v => v.estado === 'faltante')].length,
        unidadesRecibidas: productos.reduce((acc, p) => acc + p.cantidad_recibida, 0) + 
                           vehiculos.filter(v => v.estado === 'recibido').length,
        unidadesPedidas: productos.reduce((acc, p) => acc + p.cantidad_pedida, 0) + vehiculos.length,
    };

    const progreso = ((stats.recibidas + stats.defectuosas) / stats.totalLineas) * 100;
    const numero_orden = orden_compra.numero_orden;
    
    // Submit
    const handleSubmit = () => {
        setIsSubmitting(true);
        
        const unidades = [
            ...productos.map(p => ({
                id: p.id,
                tipo: 'producto',
                estado: p.estado,
                observacion: p.observacion,
                cantidad_recibida: p.cantidad_recibida,
            })),
            ...vehiculos.map(v => ({
                id: v.id,
                tipo: 'vehiculo',
                estado: v.estado,
                observacion: v.observacion,
            }))
        ];
        
        router.post(route('ordenes-compras.comfirmar-recepcion', { numero_orden }), {
            unidades: unidades
        }, { onFinish: () => setIsSubmitting(false) });
    };

    // Breadcrumbs
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel de Control', href: route('dashboard') },
        { title: 'Operaciones', href: '#' },
        { title: 'Órdenes de Compra', href: route('ordenes-compras.index') },
        { title: `Recepción - ${orden_compra.numero_orden}`, href: '#' },
    ];

    const hasVehiculos = vehiculos.length > 0;
    const hasProductos = productos.length > 0;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Recepción - ${orden_compra.numero_orden}`} />
            
            <div className="space-y-6 p-4">
                <RecepcionHeader orden={orden_compra} />
                <InfoProveedorSucursal proveedor={proveedor} sucursal={sucursal_destino} />
                <StatsResumen stats={stats} />
                <BarraProgreso progreso={progreso} stats={stats} />
                
                {/* Sección de Vehículos */}
                {hasVehiculos && (
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            🚗 Vehículos a Recepcionar
                            <span className="text-sm font-normal text-muted-foreground">
                                ({vehiculos.length} {vehiculos.length === 1 ? 'vehículo' : 'vehículos'})
                            </span>
                        </h3>
                        
                        {vehiculos.map(vehiculo => (
                            <VehiculoCard
                                key={vehiculo.id}
                                vehiculo={vehiculo}
                                onUpdateEstado={updateVehiculoEstado}
                                onUpdateObservacion={updateVehiculoObservacion}
                            />
                        ))}
                    </div>
                )}

                {/* Sección de Productos Generales */}
                {hasProductos && (
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            📦 Productos a Recepcionar
                            <span className="text-sm font-normal text-muted-foreground">
                                ({productos.length} {productos.length === 1 ? 'línea' : 'líneas'})
                            </span>
                        </h3>
                        
                        {productos.map(producto => (
                            <ProductoCard
                                key={producto.id}
                                producto={producto}
                                onUpdateEstado={updateProductoEstado}
                                onUpdateCantidad={updateProductoCantidad}
                                onUpdateObservacion={updateProductoObservacion}
                            />
                        ))}
                    </div>
                )}

                {!hasVehiculos && !hasProductos && (
                    <div className="text-center py-12 text-muted-foreground">
                        No hay productos ni vehículos para recepcionar
                    </div>
                )}

                <FooterAcciones stats={stats} isSubmitting={isSubmitting} onSubmit={handleSubmit} />
            </div>
        </AppLayout>
    );
}