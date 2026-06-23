import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell, ResponsiveContainer } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Building2, Package, TrendingUp, AlertCircle, ChevronDown } from 'lucide-react';

interface ProductosPorSucursalProps {
    sucursales: Array<{ id: number; nombre: string; codigo: string }>;
    topProductosGeneral: Array<{ producto_id: number; producto: string; stock_total: number }>;
    productosPorSucursal: Record<number, Array<{
        sucursal_id: number;
        sucursal: string;
        producto_id: number;
        producto: string;
        stock_actual: number;
    }>>;
    resumenSucursales: Array<{ id: number; nombre: string; stock_total: number; transferencias_recibidas: number }>;
}

const SUCURSAL_COLORS: Record<string, string> = {
    'CJ MOTOS - CASA CENTRAL': '#10B981',
    'CJ MOTOS - PIURA': '#3B82F6',
    'CJ MOTOS - CHICLAYO': '#8B5CF6',
    'default': '#6B7280'
};

const PRODUCT_COLORS = [
    '#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#6366F1',
];

export default function ProductosPorSucursalChart({
    sucursales,
    topProductosGeneral,
    productosPorSucursal,
    resumenSucursales
}: ProductosPorSucursalProps) {
    const [selectedSucursal, setSelectedSucursal] = useState<string>('todas');
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const chartData = useMemo(() => {
        if (selectedSucursal === 'todas') {
            const topProductos = [...(topProductosGeneral || [])]
                .sort((a, b) => {
                    const stockA = typeof a.stock_total === 'number' ? a.stock_total : parseInt(a.stock_total) || 0;
                    const stockB = typeof b.stock_total === 'number' ? b.stock_total : parseInt(b.stock_total) || 0;
                    return stockB - stockA;
                })
                .slice(0, 5);

            const result: Array<{ producto: string;[key: string]: string | number }> = [];

            topProductos.forEach(producto => {
                const item: { producto: string;[key: string]: string | number } = {
                    producto: producto.producto.length > 18 ? producto.producto.substring(0, 15) + '...' : producto.producto,
                    nombreCompleto: producto.producto
                };

                sucursales?.forEach(sucursal => {
                    const productosSucursal = productosPorSucursal?.[sucursal.id] || [];
                    const stockEnSucursal = productosSucursal.find(p => p.producto_id === producto.producto_id)?.stock_actual || 0;
                    item[sucursal.nombre] = typeof stockEnSucursal === 'number' ? stockEnSucursal : parseInt(stockEnSucursal) || 0;
                });

                result.push(item);
            });

            return result;
        } else {
            const sucursalId = parseInt(selectedSucursal);
            const productos = productosPorSucursal?.[sucursalId] || [];
            return productos
                .sort((a, b) => {
                    const stockA = typeof a.stock_actual === 'number' ? a.stock_actual : parseInt(a.stock_actual) || 0;
                    const stockB = typeof b.stock_actual === 'number' ? b.stock_actual : parseInt(b.stock_actual) || 0;
                    return stockB - stockA;
                })
                .slice(0, 8)
                .map((item, index) => ({
                    nombre: item.producto.length > 22 ? item.producto.substring(0, 19) + '...' : item.producto,
                    stock: typeof item.stock_actual === 'number' ? item.stock_actual : parseInt(item.stock_actual) || 0,
                    nombreCompleto: item.producto,
                    color: PRODUCT_COLORS[index % PRODUCT_COLORS.length],
                }));
        }
    }, [selectedSucursal, topProductosGeneral, productosPorSucursal, sucursales]);

    const totalGeneral = useMemo(() => {
        if (selectedSucursal === 'todas') {
            if (!topProductosGeneral || !Array.isArray(topProductosGeneral)) return 0;
            
            return topProductosGeneral.reduce((sum, item) => {
                const stock = typeof item.stock_total === 'number' 
                    ? item.stock_total 
                    : parseInt(item.stock_total) || 0;
                return sum + stock;
            }, 0);
        } else {
            const sucursalId = parseInt(selectedSucursal);
            const productos = productosPorSucursal?.[sucursalId] || [];
            
            return productos.reduce((sum, item) => {
                const stock = typeof item.stock_actual === 'number' 
                    ? item.stock_actual 
                    : parseInt(item.stock_actual) || 0;
                return sum + stock;
            }, 0);
        }
    }, [selectedSucursal, topProductosGeneral, productosPorSucursal]);

    const selectedSucursalNombre = selectedSucursal === 'todas'
        ? 'Todas las Sucursales'
        : sucursales?.find(s => s.id.toString() === selectedSucursal)?.nombre || 'Seleccionada';

    const sucursalStockTotal = selectedSucursal === 'todas'
    ? (resumenSucursales || []).reduce((sum, s) => {
        const stock = typeof s.stock_total === 'number' 
            ? s.stock_total 
            : parseInt(s.stock_total) || 0;
        return sum + stock;
      }, 0)
    : (() => {
        const found = (resumenSucursales || []).find(s => s.id.toString() === selectedSucursal);
        const stock = found?.stock_total;
        return typeof stock === 'number' ? stock : parseInt(stock) || 0;
      })();

    const sucursalTransferencias = selectedSucursal === 'todas'
    ? (resumenSucursales || []).reduce((sum, s) => {
        const transferencias = typeof s.transferencias_recibidas === 'number' 
            ? s.transferencias_recibidas 
            : parseInt(s.transferencias_recibidas) || 0;
        return sum + transferencias;
      }, 0)
    : (() => {
        const found = (resumenSucursales || []).find(s => s.id.toString() === selectedSucursal);
        const transferencias = found?.transferencias_recibidas;
        return typeof transferencias === 'number' ? transferencias : parseInt(transferencias) || 0;
      })();

    const hasNoData = chartData.length === 0;

    return (
        <Card className="shadow-sm border-0">
            <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <CardTitle className="text-xl font-semibold tracking-tight">Stock por Producto</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            {selectedSucursal === 'todas'
                                ? 'Comparativa de stock entre sucursales'
                                : `Inventario detallado de ${selectedSucursalNombre}`}
                        </p>
                    </div>
                    <Select value={selectedSucursal} onValueChange={setSelectedSucursal}>
                        <SelectTrigger className="w-full sm:w-[240px] bg-muted/50 border-0 shadow-sm">
                            <Building2 className="h-4 w-4 mr-2 text-muted-foreground" />
                            <SelectValue placeholder="Seleccionar sucursal" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="todas">🏢 Todas las sucursales</SelectItem>
                            {(sucursales || []).map((sucursal) => (
                                <SelectItem key={sucursal.id} value={sucursal.id.toString()}>
                                    {sucursal.nombre}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>

            <CardContent className="pt-0">
                {/* Metrics Cards */}
                <div className="grid grid-cols-3 gap-3 md:gap-4 mb-6">
                    <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20 rounded-xl p-3 md:p-4">
                        <div className="flex items-center gap-2 text-xs md:text-sm text-emerald-600 dark:text-emerald-400">
                            <Package className="h-3.5 w-3.5 md:h-4 md:w-4" />
                            <span className="font-medium">Stock Total</span>
                        </div>
                        <p className="text-xl md:text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                            {sucursalStockTotal.toLocaleString()}
                        </p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 rounded-xl p-3 md:p-4">
                        <div className="flex items-center gap-2 text-xs md:text-sm text-blue-600 dark:text-blue-400">
                            <Building2 className="h-3.5 w-3.5 md:h-4 md:w-4" />
                            <span className="font-medium">Transferencias</span>
                        </div>
                        <p className="text-xl md:text-2xl font-bold text-blue-700 dark:text-blue-300 mt-1">
                            {sucursalTransferencias}
                        </p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 rounded-xl p-3 md:p-4">
                        <div className="flex items-center gap-2 text-xs md:text-sm text-purple-600 dark:text-purple-400">
                            <TrendingUp className="h-3.5 w-3.5 md:h-4 md:w-4" />
                            <span className="font-medium">Productos</span>
                        </div>
                        <p className="text-xl md:text-2xl font-bold text-purple-700 dark:text-purple-300 mt-1">
                            {chartData.length}
                        </p>
                    </div>
                </div>

                {/* Chart */}
                {hasNoData ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 p-12 min-h-[300px]">
                        <AlertCircle className="h-10 w-10 text-muted-foreground mb-3" />
                        <p className="text-base font-medium text-muted-foreground">No hay productos con stock</p>
                        <p className="text-sm text-muted-foreground text-center mt-1">
                            {selectedSucursalNombre} no tiene productos registrados
                        </p>
                    </div>
                ) : selectedSucursal === 'todas' ? (
                    <div className="w-full overflow-x-auto">
                        <div style={{ minWidth: '550px', width: '100%' }}>
                            <ResponsiveContainer width="100%" height={420}>
                                <BarChart data={chartData} margin={{ left: 50, right: 20, top: 20, bottom: 60 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                    <XAxis
                                        dataKey="producto"
                                        tick={{ fontSize: isMobile ? 10 : 11, fill: '#6b7280' }}
                                        interval={0}
                                        angle={-35}
                                        textAnchor="end"
                                        height={70}
                                        axisLine={{ stroke: '#e5e7eb' }}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tick={{ fontSize: isMobile ? 10 : 11, fill: '#6b7280' }}
                                        axisLine={false}
                                        tickLine={false}
                                        width={45}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: 'white',
                                            border: 'none',
                                            borderRadius: '12px',
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                            padding: '8px 12px'
                                        }}
                                        formatter={(value: number, name: string) => [`${value} unidades`, name]}
                                        labelFormatter={(label) => {
                                            const item = chartData.find(d => d.producto === label);
                                            return item?.nombreCompleto || label;
                                        }}
                                    />
                                    <Legend
                                        wrapperStyle={{ fontSize: isMobile ? '11px' : '12px', paddingTop: '16px' }}
                                        iconType="circle"
                                    />
                                    {sucursales?.map((sucursal) => (
                                        <Bar
                                            key={sucursal.id}
                                            dataKey={sucursal.nombre}
                                            fill={SUCURSAL_COLORS[sucursal.nombre] || SUCURSAL_COLORS.default}
                                            radius={[6, 6, 0, 0]}
                                            maxBarSize={50}
                                        />
                                    ))}
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                ) : (
                    <div className="w-full overflow-x-auto">
                        <div style={{ minWidth: '450px', width: '100%' }}>
                            <ResponsiveContainer width="100%" height={420}>
                                <BarChart
                                    data={chartData}
                                    layout="vertical"
                                    margin={{ left: isMobile ? 100 : 140, right: 50, top: 10, bottom: 10 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                                    <XAxis
                                        type="number"
                                        domain={[0, 'dataMax + 5']}
                                        tick={{ fontSize: isMobile ? 10 : 11, fill: '#6b7280' }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="nombre"
                                        width={isMobile ? 100 : 140}
                                        tick={{ fontSize: isMobile ? 10 : 11, fill: '#6b7280' }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: 'white',
                                            border: 'none',
                                            borderRadius: '12px',
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                            padding: '8px 12px'
                                        }}
                                        formatter={(value: number) => [`${value} unidades`, 'Stock']}
                                        labelFormatter={(label) => {
                                            const item = chartData.find(d => d.nombre === label);
                                            return item?.nombreCompleto || label;
                                        }}
                                        cursor={{ fill: 'rgba(0,0,0,0.03)' }}
                                    />
                                    <Bar
                                        dataKey="stock"
                                        radius={[0, 8, 8, 0]}
                                        label={{
                                            position: 'right',
                                            formatter: (value: number) => `${value}`,
                                            fontSize: isMobile ? 10 : 11,
                                            fill: '#4b5563'
                                        }}
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Footer */}
                {!hasNoData && (
                        <div className="mt-6 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100/50 dark:from-gray-900/50 dark:to-gray-800/30 p-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                        Total General
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {totalGeneral.toLocaleString()} unidades  {/* ← Asegurar toLocaleString */}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {selectedSucursalNombre} • {chartData.length} productos mostrados
                                    </p>
                                </div>
                                <Badge variant="secondary" className="text-sm py-1.5 px-3 bg-white/80 dark:bg-gray-800/80 shadow-sm">
                                    {selectedSucursal === 'todas' ? '📊 Comparativa' : `🏆 TOP ${chartData.length}`}
                                </Badge>
                            </div>
                        </div>
                    )}
            </CardContent>
        </Card>
    );
}