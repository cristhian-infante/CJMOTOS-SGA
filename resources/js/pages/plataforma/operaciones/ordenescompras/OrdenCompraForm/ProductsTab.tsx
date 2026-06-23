// components/OrdenCompraForm/ProductsTab.tsx
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Producto, DetalleFormulario } from '../types';

interface ProductsTabProps {
    productos: Producto[];
    detalles: DetalleFormulario[];
    onAgregar: (detalle: DetalleFormulario) => void;
    onActualizar: (id: string, campo: keyof DetalleFormulario, valor: number) => void;
    onEliminar: (id: string) => void;
    isDisabled: boolean;
    errors: Record<string, string>;
}

export default function ProductsTab({
    productos,
    detalles,
    onAgregar,
    onActualizar,
    onEliminar,
    isDisabled,
    errors
}: ProductsTabProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [nuevoProducto, setNuevoProducto] = useState({
        producto_id: '',
        cantidad_pedida: 1,
        precio_unitario: 0
    });

    const productoSeleccionado = productos.find(p => p.id === Number(nuevoProducto.producto_id));
    const productoYaAgregado = (productoId: number) => detalles.some(d => d.producto_id === productoId);

    const handleAgregar = () => {
        if (!nuevoProducto.producto_id) {
            toast.error('Seleccione un producto');
            return;
        }
        if (nuevoProducto.cantidad_pedida <= 0) {
            toast.error('La cantidad debe ser mayor a 0');
            return;
        }
        if (nuevoProducto.precio_unitario <= 0) {
            toast.error('El precio unitario debe ser mayor a 0');
            return;
        }

        const productoId = Number(nuevoProducto.producto_id);
        if (productoYaAgregado(productoId)) {
            toast.error('Este producto ya está agregado');
            return;
        }

        const producto = productos.find(p => p.id === productoId);
        if (!producto) return;

        const nuevoDetalle: DetalleFormulario = {
            id: Date.now().toString(),
            producto_id: producto.id,
            producto_nombre: producto.nombre,
            producto_codigo_sku: producto.codigo_sku,
            cantidad_pedida: nuevoProducto.cantidad_pedida,
            precio_unitario: nuevoProducto.precio_unitario,
            subtotal: nuevoProducto.cantidad_pedida * nuevoProducto.precio_unitario
        };

        onAgregar(nuevoDetalle);
        setModalOpen(false);
        setNuevoProducto({ producto_id: '', cantidad_pedida: 1, precio_unitario: 0 });
    };

    const formatMoney = (value: number) => {
        return new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2 }).format(value);
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Productos</CardTitle>
                {!isDisabled && (
                    <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                                <Plus className="h-4 w-4 mr-2" />
                                Agregar Producto
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Agregar Producto</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div>
                                    <label className="text-sm font-medium">Producto</label>
                                    <Select
                                        value={nuevoProducto.producto_id}
                                        onValueChange={(value) => setNuevoProducto({ ...nuevoProducto, producto_id: value, precio_unitario: 0 })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar Producto" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {productos.map((producto) => (
                                                <SelectItem
                                                    key={producto.id}
                                                    value={producto.id.toString()}
                                                    disabled={productoYaAgregado(producto.id)}
                                                >
                                                    {producto.nombre} ({producto.codigo_sku})
                                                    {productoYaAgregado(producto.id) && ' ✓ Ya agregado'}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <label className="text-sm font-medium">Cantidad</label>
                                    <Input
                                        type="number"
                                        min="1"
                                        value={nuevoProducto.cantidad_pedida}
                                        onChange={(e) => setNuevoProducto({ ...nuevoProducto, cantidad_pedida: Number(e.target.value) })}
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium">Precio Unitario</label>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={nuevoProducto.precio_unitario}
                                        onChange={(e) => setNuevoProducto({ ...nuevoProducto, precio_unitario: Number(e.target.value) })}
                                    />
                                </div>
                                {productoSeleccionado?.es_vehiculo === 1 && (
                                    <div className="bg-muted p-3 rounded-lg">
                                        <p className="text-sm text-blue-600 dark:text-blue-400">
                                            🏍️ Producto vehículo - requerirá número de chasis y motor al recibir
                                        </p>
                                    </div>
                                )}
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
                                <Button onClick={handleAgregar}>Agregar</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                )}
            </CardHeader>
            <CardContent>
                {detalles.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        No hay productos agregados. Haga clic en "Agregar Producto" para comenzar.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[40%]">Producto</TableHead>
                                    <TableHead className="w-[15%] text-right">Cantidad</TableHead>
                                    <TableHead className="w-[20%] text-right">Precio Unitario</TableHead>
                                    <TableHead className="w-[15%] text-right">Subtotal</TableHead>
                                    <TableHead className="w-[10%] text-center">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {detalles.map((detalle) => (
                                    <TableRow key={detalle.id}>
                                        <TableCell>
                                            <div className="font-medium">{detalle.producto_nombre}</div>
                                            <div className="text-sm text-muted-foreground">{detalle.producto_codigo_sku}</div>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Input
                                                type="number"
                                                min="1"
                                                value={detalle.cantidad_pedida}
                                                onChange={(e) => onActualizar(detalle.id, 'cantidad_pedida', Number(e.target.value))}
                                                className="w-24 text-right ml-auto"
                                                disabled={isDisabled}
                                            />
                                            {errors[`cantidad_${detalle.id}`] && (
                                                <p className="text-destructive text-xs mt-1">{errors[`cantidad_${detalle.id}`]}</p>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={detalle.precio_unitario}
                                                onChange={(e) => onActualizar(detalle.id, 'precio_unitario', Number(e.target.value))}
                                                className="w-32 text-right ml-auto"
                                                disabled={isDisabled}
                                            />
                                            {errors[`precio_${detalle.id}`] && (
                                                <p className="text-destructive text-xs mt-1">{errors[`precio_${detalle.id}`]}</p>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right font-medium text-green-600 dark:text-green-500">
                                            {formatMoney(detalle.subtotal)}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {!isDisabled && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => onEliminar(detalle.id)}
                                                    className="text-destructive hover:text-destructive/80 hover:bg-destructive/10"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
                {errors.detalles && (
                    <p className="text-destructive text-sm mt-2 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" /> {errors.detalles}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}