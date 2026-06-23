import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Filter, Download, Printer, X } from 'lucide-react';
import type { KardexFilters, Producto, Sucursal } from '../types/types';

interface Props {
    filters: KardexFilters;
    productos: Producto[];
    sucursales: Sucursal[];
    onFilterChange: (key: keyof KardexFilters, value: any) => void;
    onApply: () => void;
    onReset: () => void;
    onExport: () => void;
    onPrint: () => void;
    isLoading: boolean;
}

export function KardexFilters({
    filters,
    productos,
    sucursales,
    onFilterChange,
    onApply,
    onReset,
    onExport,
    onPrint,
    isLoading,
}: Props) {
    const hasActiveFilters = filters.producto_id || filters.sucursal_id || filters.fecha_desde || filters.fecha_hasta;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Filtros de Búsqueda</CardTitle>
                <CardDescription>
                    Filtra los movimientos por producto, sucursal o fecha
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {/* Producto */}
                    <div className="space-y-2">
                        <Label>Producto</Label>
                        <Select
                            value={filters.producto_id || 'all'}
                            onValueChange={(value) => onFilterChange('producto_id', value === 'all' ? '' : value)}
                            disabled={isLoading}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Todos los productos" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos los productos</SelectItem>
                                {productos.map((producto) => (
                                    <SelectItem key={producto.id} value={producto.id.toString()}>
                                        {producto.nombre}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Sucursal */}
                    <div className="space-y-2">
                        <Label>Sucursal</Label>
                        <Select
                            value={filters.sucursal_id || 'all'}
                            onValueChange={(value) => onFilterChange('sucursal_id', value === 'all' ? '' : value)}
                            disabled={isLoading}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Todas las sucursales" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todas las sucursales</SelectItem>
                                {sucursales.map((sucursal) => (
                                    <SelectItem key={sucursal.id} value={sucursal.id.toString()}>
                                        {sucursal.nombre}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Fecha Desde */}
                    <div className="space-y-2">
                        <Label>Fecha Desde</Label>
                        <Input
                            type="date"
                            value={filters.fecha_desde ? filters.fecha_desde.toISOString().split('T')[0] : ''}
                            onChange={(e) => {
                                const value = e.target.value;
                                onFilterChange('fecha_desde', value ? new Date(value) : null);
                            }}
                            disabled={isLoading}
                        />
                    </div>

                    {/* Fecha Hasta */}
                    <div className="space-y-2">
                        <Label>Fecha Hasta</Label>
                        <Input
                            type="date"
                            value={filters.fecha_hasta ? filters.fecha_hasta.toISOString().split('T')[0] : ''}
                            onChange={(e) => {
                                const value = e.target.value;
                                onFilterChange('fecha_hasta', value ? new Date(value) : null);
                            }}
                            disabled={isLoading}
                        />
                    </div>
                </div>

                {/* Acciones - Sin el Search Input */}
                <div className="flex justify-end gap-2">
                    <Button onClick={onApply} disabled={isLoading}>
                        <Filter className="mr-2 h-4 w-4" />
                        Aplicar Filtros
                    </Button>
                    
                    {hasActiveFilters && (
                        <Button variant="ghost" onClick={onReset} disabled={isLoading}>
                            <X className="mr-2 h-4 w-4" />
                            Limpiar
                        </Button>
                    )}
                    
                    <Button variant="outline" onClick={onExport} disabled={isLoading}>
                        <Download className="mr-2 h-4 w-4" />
                        Exportar
                    </Button>
                    
                    <Button variant="outline" onClick={onPrint} disabled={isLoading}>
                        <Printer className="mr-2 h-4 w-4" />
                        Imprimir
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}