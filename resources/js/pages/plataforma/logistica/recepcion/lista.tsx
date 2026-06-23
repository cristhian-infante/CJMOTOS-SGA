import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Package, Calendar, Building2, CheckCircle, CircleCheck, Truck, ClipboardList, Play, Eye, PackageOpen, AlertTriangle } from 'lucide-react';

export default function ListaRecepcion({ 
    comprasEnTransito,
    comprasEnRecepcion, 
    comprasParciales,
    comprasCompletadas 
}: any) {
    
    const handleIniciarRecepcion = (e: React.MouseEvent, numeroOrden: string) => {
        e.stopPropagation();
        router.post(route('recepcion.iniciar', { numero_orden: numeroOrden }));
    };
    
    const handleEmpaquetar = (e: React.MouseEvent, numeroOrden: string) => {
        e.stopPropagation();
        router.get(route('recepcion.index', { compra: numeroOrden }));
    };
    
    const handleVerDetalleCompletado = (numeroOrden: string) => {
        router.get(route('recepcion.detalle-completado', { compra: numeroOrden }));
    };
    
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel de Control', href: route('dashboard'), },
        { title: 'Logistica', href: '#', },
        { title: 'Recepción', href: route('recepcion.lista'), },
    ];

    const TarjetaOrden = ({ compra, variant }: { compra: any; variant: 'transito' | 'recepcion' | 'parcial' | 'completada' }) => {
        const getStyles = () => {
            switch (variant) {
                case 'transito':
                    return {
                        border: 'border-yellow-200',
                        bg: 'bg-yellow-50 dark:bg-yellow-950/20',
                        badge: 'bg-yellow-100 text-yellow-800',
                        icon: Truck,
                        iconColor: 'text-yellow-600',
                        title: '🚚 En Tránsito'
                    };
                case 'recepcion':
                    return {
                        border: 'border-blue-200',
                        bg: 'bg-blue-50 dark:bg-blue-950/20',
                        badge: 'bg-blue-100 text-blue-800',
                        icon: ClipboardList,
                        iconColor: 'text-blue-600',
                        title: '📋 Recepción Activa'
                    };
                case 'parcial':
                    return {
                        border: 'border-orange-300',
                        bg: 'bg-orange-50 dark:bg-orange-950/20',
                        badge: 'bg-orange-100 text-orange-800',
                        icon: AlertTriangle,
                        iconColor: 'text-orange-600',
                        title: '⚠️ Recepción Parcial'
                    };
                default:
                    return {
                        border: 'border-green-200',
                        bg: 'bg-green-50 dark:bg-green-950/20',
                        badge: 'bg-green-100 text-green-800',
                        icon: CheckCircle,
                        iconColor: 'text-green-600',
                        title: '✓ Recepción Completada'
                    };
            }
        };
        
        const styles = getStyles();
        const IconComponent = styles.icon;
        const tienePendientes = compra.total_pendientes > 0;
        
        return (
            <div
                className={`cursor-pointer rounded-lg border p-4 shadow-sm transition-all hover:shadow-md ${styles.border} ${styles.bg}`}
                onClick={() => {
                    if (variant === 'completada') {
                        handleVerDetalleCompletado(compra.numero_orden);
                    } else {
                        handleEmpaquetar(compra.numero_orden);
                    }
                }}
            >
                <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <IconComponent className={`h-4 w-4 ${styles.iconColor}`} />
                        <span className={`rounded-full px-2 py-1 text-xs font-bold ${styles.badge}`}>
                            {compra.numero_orden}
                        </span>
                    </div>
                    <span className="text-xs text-gray-500">
                        <Calendar className="mr-1 inline h-3 w-3" />
                        {new Date(compra.fecha_compra).toLocaleDateString()}
                    </span>
                </div>

                <div className="mb-2">
                    <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-gray-400" />
                        <span className="text-sm font-medium truncate">{compra.proveedor}</span>
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                        Destino: {compra.sucursal}
                    </div>
                </div>

                {/* PROGRESS BAR - Solo para recepcion activa y parcial */}
                {(variant === 'recepcion' || variant === 'parcial') && compra.total_esperado > 0 && (
                    <div className="mb-3">
                        <div className="mb-1 flex justify-between text-xs">
                            <span>Progreso de empaquetado</span>
                            <span className="font-medium">{compra.porcentaje}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                            <div 
                                className={`h-full rounded-full transition-all ${
                                    compra.porcentaje === 100 ? 'bg-green-500' : 'bg-blue-500'
                                }`}
                                style={{ width: `${compra.porcentaje}%` }}
                            />
                        </div>
                    </div>
                )}

                {/* Resumen de pendientes */}
                <div className="flex items-center justify-between border-t pt-3">
                    <div>
                        <p className="text-xs text-gray-500">
                            {variant === 'transito' ? 'En camino desde proveedor' : 
                             variant === 'recepcion' ? 'Pendiente por empaquetar' : 
                             variant === 'parcial' ? 'Faltan por empaquetar' : 
                             'Total recibido'}
                        </p>
                        <div className="flex gap-3">
                            {compra.productos_pendientes > 0 && (
                                <span className="text-sm font-bold text-orange-600">
                                    📦 {compra.productos_pendientes}
                                </span>
                            )}
                            {compra.vehiculos_pendientes > 0 && (
                                <span className="text-sm font-bold text-blue-600">
                                    🚗 {compra.vehiculos_pendientes}
                                </span>
                            )}
                            {compra.productos_pendientes === 0 && compra.vehiculos_pendientes === 0 && variant !== 'transito' && (
                                <div className="flex items-center gap-1">
                                    <CircleCheck className="h-4 w-4 text-green-500" />
                                    <span className="text-sm font-medium text-green-600">
                                        Todo empaquetado
                                    </span>
                                </div>
                            )}
                        </div>
                        {compra.total_esperado > 0 && (
                            <div className="mt-1 text-xs text-gray-400">
                                {compra.total_recepcionado} de {compra.total_esperado} unidades
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        {variant === 'transito' && tienePendientes && (
                            <button
                                onClick={(e) => handleIniciarRecepcion(e, compra.numero_orden)}
                                className="flex items-center gap-1 rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
                            >
                                <Play className="h-3 w-3" />
                                Recepcionar
                            </button>
                        )}
                        {(variant === 'recepcion' || variant === 'parcial') && (
                            <button
                                onClick={(e) => handleEmpaquetar(e, compra.numero_orden)}
                                className="flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                            >
                                <PackageOpen className="h-3 w-3" />
                                Empaquetar
                            </button>
                        )}
                        {variant === 'completada' && (
                            <Eye className="h-4 w-4 text-gray-400" />
                        )}
                    </div>
                </div>
            </div>
        );
    };
    
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Recepción de Mercadería" />

            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Recepción de Mercadería</h1>
                        <p className="text-sm text-gray-500">
                            Gestiona la recepción y empaquetado de productos en LPN/CTN
                        </p>
                    </div>
                    <div className="rounded-full bg-blue-100 p-3">
                        <Package className="h-6 w-6 text-blue-600" />
                    </div>
                </div>

                {/* En Tránsito */}
                {comprasEnTransito.length > 0 && (
                    <div>
                        <div className="mb-3 flex items-center gap-2">
                            <Truck className="h-5 w-5 text-yellow-600" />
                            <h2 className="text-lg font-semibold text-yellow-600">🚚 En Tránsito</h2>
                            <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800">
                                {comprasEnTransito.length}
                            </span>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {comprasEnTransito.map((compra: any) => (
                                <TarjetaOrden key={compra.id} compra={compra} variant="transito" />
                            ))}
                        </div>
                    </div>
                )}

                {/* Recepción Activa */}
                {comprasEnRecepcion.length > 0 && (
                    <div>
                        <div className="mb-3 flex items-center gap-2">
                            <ClipboardList className="h-5 w-5 text-blue-600" />
                            <h2 className="text-lg font-semibold text-blue-600">📋 Recepción Activa</h2>
                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                                {comprasEnRecepcion.length}
                            </span>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {comprasEnRecepcion.map((compra: any) => (
                                <TarjetaOrden key={compra.id} compra={compra} variant="recepcion" />
                            ))}
                        </div>
                    </div>
                )}

                {/* Recepción Parcial (faltan productos por empaquetar) */}
                {comprasParciales.length > 0 && (
                    <div>
                        <div className="mb-3 flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-orange-600" />
                            <h2 className="text-lg font-semibold text-orange-600">⚠️ Empaquetado Incompleto</h2>
                            <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-800">
                                {comprasParciales.length}
                            </span>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {comprasParciales.map((compra: any) => (
                                <TarjetaOrden key={compra.id} compra={compra} variant="parcial" />
                            ))}
                        </div>
                    </div>
                )}

                {/* Recepciones Completadas */}
                {comprasCompletadas.length > 0 && (
                    <div>
                        <div className="mb-3 flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                            <h2 className="text-lg font-semibold text-green-600">✓ Recepciones Completadas</h2>
                            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                                {comprasCompletadas.length}
                            </span>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {comprasCompletadas.map((compra: any) => (
                                <TarjetaOrden key={compra.id} compra={compra} variant="completada" />
                            ))}
                        </div>
                    </div>
                )}

                {comprasEnTransito.length === 0 && comprasEnRecepcion.length === 0 && 
                 comprasParciales.length === 0 && comprasCompletadas.length === 0 && (
                    <div className="flex flex-col items-center justify-center rounded-lg border bg-white p-12 text-center dark:bg-zinc-900">
                        <Package className="h-16 w-16 text-gray-400" />
                        <h3 className="mt-4 text-lg font-medium">No hay órdenes de compra</h3>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}