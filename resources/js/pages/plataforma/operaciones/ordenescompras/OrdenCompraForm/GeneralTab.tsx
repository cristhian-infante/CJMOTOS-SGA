// components/OrdenCompraForm/GeneralTab.tsx
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { CalendarIcon } from 'lucide-react';
import { OrdenCompraFormData, Proveedores, Sucursales, OrdenCompra } from '../types';

interface GeneralTabProps {
    formData: OrdenCompraFormData;
    onChange: (field: keyof OrdenCompraFormData, value: any) => void;
    proveedores: Proveedores[];
    sucursales: Sucursales[];
    errors: Record<string, string>;
    isDisabled: boolean;
    minFechaEstimada: string;
    formatFechaCompra: (date: string) => string;
    ordenCompra?: OrdenCompra;  // ← Prop añadida
}

export default function GeneralTab({
    formData,
    onChange,
    proveedores,
    sucursales,
    errors,
    isDisabled,
    minFechaEstimada,
    formatFechaCompra,
    ordenCompra  // ← Destructurada
}: GeneralTabProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Información General</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Tipo Compra */}
                    <div>
                        <Label htmlFor="tipo_compra">Tipo Compra</Label>
                        <Select
                            value={formData.tipo_compra}
                            onValueChange={(value) => onChange('tipo_compra', value as any)}
                            disabled={isDisabled}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="local">Compra Local</SelectItem>
                                <SelectItem value="internacional">Importación Directa</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Sucursal Destino */}
                    <div>
                        <Label htmlFor="sucursal_destino_id">Sucursal Destino</Label>
                        <Select
                            value={formData.sucursal_destino_id?.toString() || ''}
                            onValueChange={(value) => onChange('sucursal_destino_id', parseInt(value))}
                            disabled={isDisabled}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar Sucursal" />
                            </SelectTrigger>
                            <SelectContent>
                                {sucursales.map((sucursal) => (
                                    <SelectItem key={sucursal.id} value={sucursal.id.toString()}>
                                        {sucursal.nombre}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.sucursal_destino_id && <p className="text-destructive text-sm mt-1">{errors.sucursal_destino_id}</p>}
                    </div>

                    {/* Proveedor */}
                    <div>
                        <Label htmlFor="proveedor_id">Proveedor</Label>
                        <Select
                            value={formData.proveedor_id?.toString() || ''}
                            onValueChange={(value) => onChange('proveedor_id', parseInt(value))}
                            disabled={isDisabled}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar Proveedor" />
                            </SelectTrigger>
                            <SelectContent>
                                {proveedores.map((proveedor) => (
                                    <SelectItem key={proveedor.id} value={proveedor.id.toString()}>
                                        {proveedor.razon_social}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.proveedor_id && <p className="text-destructive text-sm mt-1">{errors.proveedor_id}</p>}
                    </div>

                    {/* Fecha Compra (solo lectura) */}
                    <div>
                        <Label className="flex items-center gap-1">
                            <CalendarIcon className="h-3 w-3" />
                            Fecha Compra
                        </Label>
                        <div className="mt-1 px-3 py-2 bg-muted rounded-md border border-border text-foreground">
                            {formatFechaCompra(formData.fecha_compra)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Fecha y hora del sistema - No editable</p>
                    </div>

                    {/* Fecha Llegada Estimada */}
                    <div>
                        <Label htmlFor="fecha_llegada_estimada">Llegada Estimada</Label>
                        <Input
                            type="date"
                            id="fecha_llegada_estimada"
                            value={formData.fecha_llegada_estimada}
                            onChange={(e) => onChange('fecha_llegada_estimada', e.target.value)}
                            disabled={isDisabled}
                            min={minFechaEstimada}
                        />
                        {errors.fecha_llegada_estimada && <p className="text-destructive text-sm mt-1">{errors.fecha_llegada_estimada}</p>}
                    </div>
                </div>

                {/* Observaciones */}
                <div className="mt-4">
                    <Label htmlFor="observaciones">Observaciones</Label>
                    <Textarea
                        id="observaciones"
                        value={formData.observaciones}
                        onChange={(e) => onChange('observaciones', e.target.value)}
                        placeholder="Notas adicionales sobre la compra..."
                        rows={3}
                        disabled={isDisabled}
                    />
                </div>

                {/* Mensaje de estado - SOLO si es edición y está deshabilitado */}
                {isDisabled && ordenCompra && (
                    <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg">
                        <p className="text-sm text-yellow-600 dark:text-yellow-400">
                            ⚠️ La orden está en estado <strong>{ordenCompra.estado}</strong> - No se puede editar.
                        </p>
                    </div>
                )}

                {/* Mensaje de orden pendiente - SOLO si es edición y se puede editar */}
                {!isDisabled && ordenCompra && ordenCompra.estado === 'pendiente' && (
                    <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                        <p className="text-sm text-blue-600 dark:text-blue-400">
                            ℹ️ La orden está en estado <strong>pendiente</strong> - Puede editar todos los campos.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}