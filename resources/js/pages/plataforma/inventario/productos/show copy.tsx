// show.tsx
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { type BreadcrumbItem } from '@/types';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Package, Bike, MapPin, Boxes, Eye } from 'lucide-react';

interface ShowPageProps {
    producto: any;
    resumen: any;
    sucursales: any[];
    unidades: any[];
    sucursal_actual_id: number;
}

export default function Show({ producto, resumen, sucursales, unidades, sucursal_actual_id }: ShowPageProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: route('dashboard') },
        { title: 'Productos', href: route('productos.index') },
        { title: producto.nombre, href: route('productos.show', producto.codigo_barras) },
    ];

    const [sucursalSeleccionada, setSucursalSeleccionada] = useState<string>(
        sucursal_actual_id.toString()
    );
    const [modalAbierto, setModalAbierto] = useState(false);
    const [tituloModal, setTituloModal] = useState('');
    const [unidadesModal, setUnidadesModal] = useState<any[]>([]);

    // Filtrar unidades por sucursal seleccionada
    const unidadesFiltradas = unidades.filter(
        (u) => u.sucursal_id?.toString() === sucursalSeleccionada
    );

    // Stock de la sucursal seleccionada
    const stockSucursal = sucursales.find(
        (s) => s.id.toString() === sucursalSeleccionada
    )?.stock || 0;

    // Abrir modal con detalle de unidades
    const verDetalleUnidades = () => {
        setTituloModal(`Unidades en ${sucursales.find(s => s.id.toString() === sucursalSeleccionada)?.nombre}`);
        setUnidadesModal(unidadesFiltradas);
        setModalAbierto(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={producto.nombre} />

            <div className="space-y-6">
                {/* HEADER DEL PRODUCTO */}
                <Card>
                    <CardContent className="p-6">
                        <div className="flex gap-6">
                            <div className="h-32 w-32 overflow-hidden rounded-lg border bg-muted">
                                <img
                                    src={producto.imagen_url || '/storage/images/no-image.png'}
                                    alt={producto.nombre}
                                    className="h-full w-full object-contain p-2"
                                />
                            </div>
                            <div className="flex-1">
                                <h1 className="text-3xl font-bold">{producto.nombre}</h1>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    <Badge variant="outline">SKU: {producto.codigo_sku}</Badge>
                                    <Badge variant="outline">{producto.codigo_barras}</Badge>
                                    <Badge>
                                        {producto.es_vehiculo ? (
                                            <>
                                                <Bike className="mr-1 h-3 w-3" />
                                                Vehículo
                                            </>
                                        ) : (
                                            <>
                                                <Package className="mr-1 h-3 w-3" />
                                                Repuesto
                                            </>
                                        )}
                                    </Badge>
                                </div>
                                <p className="mt-3 text-muted-foreground">{producto.descripcion_corta}</p>
                                <div className="mt-3 flex gap-4 text-sm">
                                    <span><strong>Categoría:</strong> {producto.categoria?.nombre}</span>
                                    <span><strong>Marca:</strong> {producto.marca?.nombre}</span>
                                    <span><strong>Unidad:</strong> {producto.unidad_medida}</span>
                                    <span><strong>IGV:</strong> {producto.porcentaje_igv}%</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* RESUMEN */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium">Stock Total</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{resumen.stock_total}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium">Sucursales con stock</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{resumen.total_sucursales_con_stock}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium">Unidades Registradas</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{resumen.total_unidades_registradas}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* INVENTARIO POR SUCURSAL */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>Inventario por Sucursal</span>
                            <div className="flex items-center gap-4">
                                <Select value={sucursalSeleccionada} onValueChange={setSucursalSeleccionada}>
                                    <SelectTrigger className="w-[250px]">
                                        <SelectValue placeholder="Seleccionar sucursal" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {sucursales.map((sucursal) => (
                                            <SelectItem key={sucursal.id} value={sucursal.id.toString()}>
                                                {sucursal.nombre} ({sucursal.stock} unidades)
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div className="flex items-center gap-3">
                                <MapPin className="h-5 w-5 text-muted-foreground" />
                                <div>
                                    <p className="text-sm text-muted-foreground">Sucursal seleccionada</p>
                                    <p className="font-semibold">
                                        {sucursales.find(s => s.id.toString() === sucursalSeleccionada)?.nombre}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-muted-foreground">Stock disponible</p>
                                <p className="text-2xl font-bold">{stockSucursal}</p>
                            </div>
                            <Button onClick={verDetalleUnidades} disabled={stockSucursal === 0}>
                                <Eye className="mr-2 h-4 w-4" />
                                Ver detalle
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* FICHA TÉCNICA (solo para vehículos) */}
                {producto.es_vehiculo && producto.especificaciones && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Ficha Técnica</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {Object.entries(producto.especificaciones)
                                    .filter(([key, value]) => value && !['id', 'producto_id', 'created_at', 'updated_at', 'deleted_at', 'created_by', 'updated_by', 'deleted_by'].includes(key))
                                    .map(([key, value]) => (
                                        <div key={key} className="rounded-lg border p-3">
                                            <p className="text-xs uppercase text-muted-foreground">
                                                {key.replace(/_/g, ' ')}
                                            </p>
                                            <p className="font-medium">{String(value)}</p>
                                        </div>
                                    ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* AUDITORÍA */}
                <Card>
                    <CardHeader>
                        <CardTitle>Auditoría</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2">
                        <div>
                            <p className="text-sm font-semibold">Creado por</p>
                            <p className="text-sm">@{producto.creado_por?.username ?? 'SISTEMA'}</p>
                            <p className="text-xs text-muted-foreground">{new Date(producto.created_at).toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-semibold">Actualizado por</p>
                            <p className="text-sm">@{producto.actualizado_por?.username ?? 'SISTEMA'}</p>
                            <p className="text-xs text-muted-foreground">{new Date(producto.updated_at).toLocaleString()}</p>
                        </div>
                    </CardContent>
                </Card>

                {/* MODAL DE DETALLE DE UNIDADES */}
                <Dialog open={modalAbierto} onOpenChange={setModalAbierto}>
                    <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{tituloModal}</DialogTitle>
                        </DialogHeader>

                        {producto.es_vehiculo ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>LPN</TableHead>
                                        <TableHead>Ubicación</TableHead>
                                        <TableHead>Color</TableHead>
                                        <TableHead>VIN (Chasis)</TableHead>
                                        <TableHead>N° Motor</TableHead>
                                        <TableHead>Lote</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {unidadesModal.map((unidad) => (
                                        <TableRow key={unidad.id}>
                                            <TableCell className="font-mono text-xs">{unidad.lpn || '-'}</TableCell>
                                            <TableCell className="font-mono text-xs">{unidad.ubicacion || '-'}</TableCell>
                                            <TableCell>{unidad.color || '-'}</TableCell>
                                            <TableCell className="font-mono text-xs">{unidad.chasis || '-'}</TableCell>
                                            <TableCell className="font-mono text-xs">{unidad.motor || '-'}</TableCell>
                                            <TableCell className="font-mono text-xs">{unidad.lote || '-'}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>LPN</TableHead>
                                        <TableHead>Ubicación</TableHead>
                                        <TableHead>Cantidad</TableHead>
                                        <TableHead>Lote</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {unidadesModal.map((unidad) => (
                                        <TableRow key={unidad.id}>
                                            <TableCell className="font-mono text-xs">{unidad.lpn || '-'}</TableCell>
                                            <TableCell className="font-mono text-xs">{unidad.ubicacion || '-'}</TableCell>
                                            <TableCell>{unidad.cantidad || 1}</TableCell>
                                            <TableCell className="font-mono text-xs">{unidad.lote || '-'}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}

                        {unidadesModal.length === 0 && (
                            <div className="py-8 text-center text-muted-foreground">
                                No hay unidades disponibles en esta sucursal
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}