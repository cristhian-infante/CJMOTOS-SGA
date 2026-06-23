import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { ArrowLeft, Truck, Package, MapPin, Building2, Palette, Box, Barcode, Hash, CheckCircle, Grid3x3, Layers } from 'lucide-react';

export default function DetalleCompletado({ compra, items, vehiculosCount, productosCount }: any) {
    
    const vehiculos = items.filter((i: any) => i.tipo === 'vehiculo');
    const productos = items.filter((i: any) => i.tipo === 'producto');
    
    return (
        <AppLayout>
            <Head title={`Detalle - ${compra.numero_orden}`} />

            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                {/* Header con botón volver */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => router.get(route('recepcion.lista'))}
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Volver
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{compra.numero_orden}</h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {compra.proveedor?.razon_social} → {compra.sucursal_destino?.nombre}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            <CheckCircle className="mr-1 inline h-3 w-3" />
                            Recepción Completada
                        </span>
                    </div>
                </div>

                {/* Tarjetas de resumen */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {/* Vehículos */}
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-blue-100 p-2.5 dark:bg-blue-900/30">
                                <Truck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Vehículos</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{vehiculosCount}</p>
                                <p className="text-xs text-gray-400 dark:text-gray-500">unidades recepcionadas</p>
                            </div>
                        </div>
                    </div>
                    
                    {/* Productos */}
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-purple-100 p-2.5 dark:bg-purple-900/30">
                                <Package className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Productos</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{productosCount}</p>
                                <p className="text-xs text-gray-400 dark:text-gray-500">items empaquetados</p>
                            </div>
                        </div>
                    </div>
                    
                    {/* Sucursal destino */}
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-gray-100 p-2.5 dark:bg-gray-700">
                                <Building2 className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm text-gray-500 dark:text-gray-400">Sucursal destino</p>
                                <p className="font-medium text-gray-900 dark:text-white">{compra.sucursal_destino?.nombre}</p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{compra.sucursal_destino?.direccion}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabla de Vehículos */}
                {vehiculos.length > 0 && (
                    <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                        <div className="border-b border-gray-200 px-5 py-3 dark:border-gray-700">
                            <div className="flex items-center gap-2">
                                <Truck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Vehículos Recepcionados</h3>
                                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                    {vehiculos.length}
                                </span>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">VIN (Chasis)</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">N° Motor</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Color</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Producto</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">SKU</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Lote</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">LPN</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Ubicación</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Sucursal</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {vehiculos.map((v: any, idx: number) => (
                                        <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-400">{v.vin}</td>
                                            <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-400">{v.nro_motor || '-'}</td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <div className="flex items-center gap-1.5">
                                                    <Palette className="h-3.5 w-3.5 text-gray-400" />
                                                    <span className="text-gray-700 dark:text-gray-300">{v.color || '-'}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{v.producto_nombre}</td>
                                            <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">{v.producto_sku}</td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-mono text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                                                    {v.lote}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-mono text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                                    {v.lpn}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <div className="flex items-center gap-1.5">
                                                    <MapPin className="h-3.5 w-3.5 text-gray-400" />
                                                    <span className="text-gray-700 dark:text-gray-300">{v.ubicacion}</span>
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-gray-700 dark:text-gray-300">{v.sucursal}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Tabla de Productos - Versión mejorada con Grid/Cards para móviles */}
                {productos.length > 0 && (
                    <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                        <div className="border-b border-gray-200 px-5 py-3 dark:border-gray-700">
                            <div className="flex items-center gap-2">
                                <Package className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Productos Recepcionados</h3>
                                <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                                    {productos.length}
                                </span>
                            </div>
                        </div>
                        
                        {/* Versión Desktop - Tabla */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-sm">
                                <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">SKU</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Código Barras</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Producto</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Lote</th>
                                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400">Cantidad</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">LPN</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Ubicación</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Sucursal</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {productos.map((p: any, idx: number) => (
                                        <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-400">{p.sku}</td>
                                            <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">{p.codigo_barras || '-'}</td>
                                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{p.producto_nombre}</td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-mono text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                                                    {p.lote}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                <span className="inline-flex items-center justify-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                                    {p.cantidad}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-mono text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                                    {p.lpn}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <div className="flex items-center gap-1.5">
                                                    <MapPin className="h-3.5 w-3.5 text-gray-400" />
                                                    <span className="text-gray-700 dark:text-gray-300">{p.ubicacion}</span>
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-gray-700 dark:text-gray-300">{p.sucursal}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Versión Mobile - Tarjetas */}
                        <div className="block md:hidden">
                            <div className="divide-y divide-gray-200 dark:divide-gray-700">
                                {productos.map((p: any, idx: number) => (
                                    <div key={idx} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <div className="mb-2 flex items-start justify-between">
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900 dark:text-white">{p.producto_nombre}</p>
                                                <div className="mt-1 flex flex-wrap gap-2">
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                                                        <Hash className="h-3 w-3" />
                                                        {p.sku}
                                                    </span>
                                                    {p.codigo_barras && (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                                                            <Barcode className="h-3 w-3" />
                                                            {p.codigo_barras}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <span className="inline-flex items-center justify-center rounded-full bg-green-100 px-2.5 py-1 text-sm font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                                {p.cantidad} uds
                                            </span>
                                        </div>
                                        <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                                            <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                                                <Layers className="h-3 w-3" />
                                                <span>Lote: </span>
                                                <span className="font-mono text-gray-700 dark:text-gray-300">{p.lote}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                                                <Box className="h-3 w-3" />
                                                <span>LPN: </span>
                                                <span className="font-mono text-blue-600 dark:text-blue-400">{p.lpn}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400 col-span-2">
                                                <MapPin className="h-3 w-3" />
                                                <span>Ubicación: </span>
                                                <span className="text-gray-700 dark:text-gray-300">{p.ubicacion}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400 col-span-2">
                                                <Building2 className="h-3 w-3" />
                                                <span>Sucursal: </span>
                                                <span className="text-gray-700 dark:text-gray-300">{p.sucursal}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Mensaje cuando no hay items */}
                {items.length === 0 && (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-12 text-center dark:border-gray-700 dark:bg-gray-800">
                        <div className="rounded-full bg-gray-100 p-4 dark:bg-gray-700">
                            <Package className="h-12 w-12 text-gray-400 dark:text-gray-500" />
                        </div>
                        <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No hay items recepcionados</h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Esta orden no tiene productos o vehículos asignados a LPNs.
                        </p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}