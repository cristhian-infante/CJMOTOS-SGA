import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { FileText, Settings, Layers, Package } from 'lucide-react';

import { Producto } from './types/producto';
import GeneralInfoTab from './components/detailProducto/GeneralInfoTab';
import InventoryTab from './components/detailProducto/InventoryTab';
import FTechnicalTab from './components/detailProducto/FTechnicalTab';
import { RUTE_PRODUCTS_PATHS } from '@/lib/paths';
import { MapPin } from 'lucide-react';
import UbicacionesTab from './components/detailProducto/UbicacionesTab';

interface Props {
    producto: Producto;
    sucursalActualId: number | null;
    puedeVerTodo: boolean;
}

export default function DetailProduct({ producto, sucursalActualId, puedeVerTodo }: Props) {
    const breadCrumbs = [
        { title: 'Panel de Control', href: route('dashboard') },
        { title: 'Inventario', href: '#' },
        { title: 'Productos', href: '/inventario/productos' },
        { title: 'Detalle Producto', href: '#' },
        { title: `${producto.nombre}`, href: '#' }
    ];

    const [activeTab, setActiveTab] = useState<'comercial' | 'inventario' | 'tecnica' | 'lotes' | 'ubicaciones'>('comercial');

    // Validaciones
    const esVehiculo = Number(producto.es_vehiculo) === 1;
    const estaActivo = Number(producto.esta_activo) === 1;
    const manejaLotes = Number(producto.maneja_lote) === 1;
    const imagenPrincipal = producto.imagen_principal;
    const categoriaTexto = producto.categoria?.nombre || 'N/A';
    const subPATHS = RUTE_PRODUCTS_PATHS[categoriaTexto] || RUTE_PRODUCTS_PATHS['default'];
    const urlImage = imagenPrincipal ? `/storage/${subPATHS}/${imagenPrincipal}` : '/storage/images/no-image.png';

    // Agregar propiedades faltantes al producto para los componentes hijos
    const productoConStock = {
        ...producto,
        sucursales: producto.stocks_otras_sucursales || [],
        stock_minimo_alerta: producto.stock_minimo_alerta || 0,
    };

    return (
        <AppLayout breadcrumbs={breadCrumbs}>
            <Head title={`Detalle - ${producto.nombre}`} />

            <div className="flex h-full flex-1 flex-col gap-6 text-zinc-100 bg-black min-h-screen p-2">

                {/* Header Card Principal */}
                <div className="relative flex flex-col md:flex-row items-center md:items-start gap-6 p-6 rounded-xl border border-zinc-800/60 bg-zinc-900/20 backdrop-blur-sm">
                    <div className="w-28 h-28 bg-zinc-950 border border-zinc-800/80 rounded-xl flex items-center justify-center p-3 flex-shrink-0">
                        {imagenPrincipal ? (
                            <img
                                src={urlImage}
                                alt={producto.nombre}
                                className="max-w-full max-h-full object-contain rounded-lg"
                                onError={(e) => { (e.target as HTMLImageElement).src = '/storage/images/no-image.png' }}
                            />
                        ) : (
                            <div className="text-zinc-600 text-xs italic">Sin imagen</div>
                        )}
                    </div>

                    <div className="flex-1 space-y-2 text-center md:text-left w-full">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                            <h1 className="text-2xl font-bold tracking-tight text-white">{producto.nombre}</h1>

                            <span className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${estaActivo
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
                                }`}>
                                ● {estaActivo ? 'Activo' : 'Inactivo'}
                            </span>

                            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                {esVehiculo ? 'Vehículo' : 'Repuesto'}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-mono text-zinc-400">
                            <div>
                                <span className="text-zinc-500">SKU:</span>{' '}
                                <span className="bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800 text-zinc-200">
                                    {producto.codigo_sku || 'N/A'}
                                </span>
                            </div>
                            {producto.codigo_barras && (
                                <div>
                                    <span className="text-zinc-500">EAN:</span>{' '}
                                    <span className="bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800 text-zinc-200">
                                        {producto.codigo_barras}
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 text-xs pt-2 text-zinc-400">
                            <div>
                                Línea:{' '}
                                <strong className="text-zinc-200 font-medium bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800/60">
                                    {producto.categoria?.nombre || 'N/A'}
                                </strong>
                            </div>
                            <div>
                                Marca:{' '}
                                <strong className="text-amber-400 font-medium bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800/60">
                                    {producto.marca?.nombre || 'N/A'}
                                </strong>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Switcher de Pestañas */}
                <div className="flex items-center gap-1 p-1 bg-zinc-900/60 border border-zinc-800/80 rounded-xl w-max max-w-full overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('comercial')}
                        className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition whitespace-nowrap ${activeTab === 'comercial'
                            ? 'bg-zinc-800 text-white shadow-md border border-zinc-700/50'
                            : 'text-zinc-400 hover:text-zinc-200'
                            }`}
                    >
                        <FileText size={14} /> Información Comercial
                    </button>

                    <button
                        onClick={() => setActiveTab('inventario')}
                        className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition whitespace-nowrap ${activeTab === 'inventario'
                            ? 'bg-zinc-800 text-white shadow-md border border-zinc-700/50'
                            : 'text-zinc-400 hover:text-zinc-200'
                            }`}
                    >
                        <Layers size={14} /> Control de Inventario
                    </button>

                    {esVehiculo && (
                        <button
                            onClick={() => setActiveTab('tecnica')}
                            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition whitespace-nowrap ${activeTab === 'tecnica'
                                ? 'bg-zinc-800 text-white shadow-md border border-zinc-700/50'
                                : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            <Settings size={14} /> Ficha de Ingeniería
                        </button>
                    )}

                    {manejaLotes && (
                        <button
                            onClick={() => setActiveTab('lotes')}
                            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition whitespace-nowrap ${activeTab === 'lotes'
                                ? 'bg-zinc-800 text-white shadow-md border border-zinc-700/50'
                                : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            <Package size={14} /> Gestión de Lotes
                        </button>
                    )}
                    {esVehiculo && (
                        <button
                            onClick={() => setActiveTab('ubicaciones')}
                            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition whitespace-nowrap ${activeTab === 'ubicaciones'
                                ? 'bg-zinc-800 text-white shadow-md border border-zinc-700/50'
                                : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            <MapPin size={14} /> Ubicaciones
                        </button>
                    )}
                </div>

                {/* Inyección Dinámica de Subcomponentes */}
                <div className="w-full mt-2">
                    {activeTab === 'comercial' && <GeneralInfoTab producto={productoConStock} />}
                    {activeTab === 'inventario' && (
                        <InventoryTab
                            producto={productoConStock}
                            stockMinimoAlerta={producto.stock_minimo_alerta || 0}
                        />
                    )}
                    {activeTab === 'tecnica' && esVehiculo && (
                        <FTechnicalTab especificaciones={producto.especificaciones ? [producto.especificaciones] : []} />
                    )}
                    {activeTab === 'lotes' && manejaLotes && (
                        <div className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/10">
                            <h3 className="text-sm font-bold mb-4">Gestión de Lotes</h3>
                            <div className="space-y-3">
                                {producto.lotes?.map((lote) => (
                                    <div key={lote.id} className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/30">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-mono font-bold text-emerald-400">{lote.numero_lote}</p>
                                                <p className="text-xs text-zinc-500">Fabricación: {lote.fecha_fabricacion || 'N/A'}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-bold">{lote.precio_venta_publico} {lote.moneda}</p>
                                                <p className="text-xs text-zinc-500">Costo: {lote.precio_compra_unitario} {lote.moneda}</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4 mt-3 pt-3 border-t border-zinc-800">
                                            <div>
                                                <p className="text-[10px] text-zinc-500">Compradas</p>
                                                <p className="text-sm font-mono">{lote.cantidad_comprada || 0} und</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-zinc-500">Vendidas</p>
                                                <p className="text-sm font-mono">{lote.cantidad_vendida || 0} und</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-zinc-500">Stock Actual</p>
                                                <p className="text-sm font-mono font-bold text-emerald-400">{lote.stock_actual || 0} und</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {(!producto.lotes || producto.lotes.length === 0) && (
                                    <p className="text-center text-zinc-500 py-8">No hay lotes registrados para este producto.</p>
                                )}
                            </div>
                        </div>
                    )}
                    {activeTab === 'ubicaciones' && esVehiculo && (
                        <UbicacionesTab producto={producto} />
                    )}
                </div>
            </div>
        </AppLayout>
    );
}