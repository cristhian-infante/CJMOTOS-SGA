// components/OrdenCompraForm/FinanceTab.tsx
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { OrdenCompraFormData, MetodoPago } from '../types';

interface FinanceTabProps {
    formData: OrdenCompraFormData;
    onChange: (field: keyof OrdenCompraFormData, value: any) => void;
    subtotal: number;
    metodosPago: MetodoPago[];
    errors: Record<string, string>;
    isDisabled: boolean;
}

export default function FinanceTab({
    formData,
    onChange,
    subtotal,
    metodosPago,
    errors,
    isDisabled
}: FinanceTabProps) {
    const formatMoney = (value: number) => {
        return new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2 }).format(value);
    };

    const totalCostos = formData.impuestos + formData.gastos_envio + formData.seguro + formData.gastos_aduana;

    return (
        <div className="space-y-6">
            {/* Configuración Monetaria */}
            <Card>
                <CardHeader>
                    <CardTitle>Configuración Monetaria</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="moneda">Moneda</Label>
                            <Select
                                value={formData.moneda}
                                onValueChange={(value) => onChange('moneda', value as any)}
                                disabled={isDisabled}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar Moneda" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="PEN">🇵🇪 Soles (PEN)</SelectItem>
                                    <SelectItem value="USD">🇺🇸 Dólares (USD)</SelectItem>
                                    <SelectItem value="EUR">🇪🇺 Euros (EUR)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="tipo_cambio">Tipo de Cambio</Label>
                            <Input
                                type="number"
                                step="0.0001"
                                value={formData.tipo_cambio}
                                onChange={(e) => onChange('tipo_cambio', e.target.value)}
                                disabled={isDisabled}
                            />
                            <p className="text-xs text-muted-foreground mt-1">1 {formData.moneda} = {formData.tipo_cambio} PEN</p>
                        </div>
                        {metodosPago.length > 0 && (
                            <div>
                                <Label htmlFor="metodo_pago_id">Método de Pago</Label>
                                <Select
                                    value={formData.metodo_pago_id?.toString() || ''}
                                    onValueChange={(value) => onChange('metodo_pago_id', parseInt(value))}
                                    disabled={isDisabled}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccionar Método de Pago" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {metodosPago.map((metodo) => (
                                            <SelectItem key={metodo.id} value={metodo.id.toString()}>
                                                {metodo.nombre}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Costos Adicionales */}
            <Card>
                <CardHeader>
                    <CardTitle>Costos Adicionales</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label>Subtotal Productos</Label>
                            <div className="text-lg font-semibold mt-1">{formatMoney(subtotal)} {formData.moneda}</div>
                        </div>
                        <div>
                            <Label htmlFor="impuestos">Impuestos</Label>
                            <Input
                                type="number"
                                step="0.01"
                                value={formData.impuestos}
                                onChange={(e) => onChange('impuestos', parseFloat(e.target.value) || 0)}
                                disabled={isDisabled}
                            />
                        </div>
                        <div>
                            <Label htmlFor="gastos_envio">Gastos de Envío</Label>
                            <Input
                                type="number"
                                step="0.01"
                                value={formData.gastos_envio}
                                onChange={(e) => onChange('gastos_envio', parseFloat(e.target.value) || 0)}
                                disabled={isDisabled}
                            />
                        </div>
                        <div>
                            <Label htmlFor="seguro">Seguro</Label>
                            <Input
                                type="number"
                                step="0.01"
                                value={formData.seguro}
                                onChange={(e) => onChange('seguro', parseFloat(e.target.value) || 0)}
                                disabled={isDisabled}
                            />
                        </div>
                        <div>
                            <Label htmlFor="gastos_aduana">Gastos de Aduana</Label>
                            <Input
                                type="number"
                                step="0.01"
                                value={formData.gastos_aduana}
                                onChange={(e) => onChange('gastos_aduana', parseFloat(e.target.value) || 0)}
                                disabled={isDisabled}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Total */}
            <Card className="bg-gradient-to-r from-blue-600 to-emerald-600 text-white shadow-lg border-0">
                <CardContent className="pt-6 pb-6">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div>
                            <p className="text-white/80 text-sm">Subtotal Productos</p>
                            <p className="text-xl font-bold">{formatMoney(subtotal)} {formData.moneda}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-white/80 text-sm">+ Costos adicionales</p>
                            <p className="text-lg font-semibold">+ {formatMoney(totalCostos)} {formData.moneda}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-white/80 text-sm">Total</p>
                            <p className="text-2xl font-bold">{formatMoney(formData.total)} {formData.moneda}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}