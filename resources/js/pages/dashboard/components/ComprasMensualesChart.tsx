import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Calendar } from 'lucide-react';

export default function ComprasMensualesChart({ data, formatCurrency }) {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Validar que formatCurrency existe
    const safeFormatCurrency = (value: number) => {
        if (!formatCurrency || typeof formatCurrency !== 'function') {
            // Fallback si formatCurrency no está disponible
            return new Intl.NumberFormat('es-PE', {
                style: 'currency',
                currency: 'PEN',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(value || 0);
        }
        return formatCurrency(value || 0);
    };

    // Validar que data existe y tiene datos
    if (!data || !Array.isArray(data) || data.length === 0) {
        return (
            <Card className="shadow-sm border-0">
                <CardHeader>
                    <CardTitle className="text-xl font-semibold tracking-tight">Compras Mensuales</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{new Date().getFullYear()}</p>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center">
                    <div className="text-center">
                        <TrendingUp className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
                        <p className="text-muted-foreground">No hay datos de compras disponibles</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // Filtrar datos válidos (con total definido y > 0)
    const validData = data.filter(item => item && typeof item.total === 'number' && !isNaN(item.total));

    if (validData.length === 0) {
        return (
            <Card className="shadow-sm border-0">
                <CardHeader>
                    <CardTitle className="text-xl font-semibold tracking-tight">Compras Mensuales</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{new Date().getFullYear()}</p>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center">
                    <div className="text-center">
                        <TrendingUp className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
                        <p className="text-muted-foreground">No hay datos de compras registradas</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // Calcular el máximo para dominar el eje Y
    const maxValue = Math.max(...validData.map(d => d.total || 0));
    const yAxisDomain = [0, maxValue > 0 ? Math.ceil(maxValue * 1.1) : 100];

    // Calcular total anual (solo valores válidos)
    const totalAnual = validData.reduce((sum, d) => sum + (d.total || 0), 0);

    // Colores para las barras (gradiente de azul)
    const getBarColor = (index: number, value: number, max: number) => {
        if (max === 0) return '#93C5FD';
        const intensity = value / max;
        if (intensity > 0.7) return '#3B82F6';
        if (intensity > 0.4) return '#60A5FA';
        return '#93C5FD';
    };

    // Función formatter para el tooltip
    const tooltipFormatter = (value: number) => {
        const validValue = value && !isNaN(value) ? value : 0;
        return [safeFormatCurrency(validValue), 'Monto'];
    };

    return (
        <Card className="shadow-sm border-0">
            <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <CardTitle className="text-xl font-semibold tracking-tight">Compras Mensuales</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            Distribución de compras durante {new Date().getFullYear()}
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Últimos 12 meses</span>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="pt-0">
                <div style={{ width: '100%', height: 360 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={validData}
                            margin={{ top: 20, right: 20, left: isMobile ? 10 : 20, bottom: 25 }}
                            barCategoryGap={isMobile ? 8 : 12}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#e5e7eb"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="mes"
                                tick={{ fontSize: isMobile ? 10 : 12, fill: '#6b7280' }}
                                axisLine={{ stroke: '#e5e7eb' }}
                                tickLine={false}
                                interval={0}
                                angle={isMobile ? -45 : 0}
                                textAnchor={isMobile ? 'end' : 'middle'}
                                height={isMobile ? 60 : 30}
                            />
                            <YAxis
                                tickFormatter={(value) => {
                                    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                                    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                                    return value.toString();
                                }}
                                tick={{ fontSize: isMobile ? 10 : 11, fill: '#6b7280' }}
                                axisLine={false}
                                tickLine={false}
                                width={isMobile ? 50 : 60}
                                domain={yAxisDomain}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                    padding: '8px 14px'
                                }}
                                formatter={tooltipFormatter}
                                cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                                labelStyle={{ fontWeight: 600, marginBottom: 4 }}
                            />
                            <Bar
                                dataKey="total"
                                radius={[8, 8, 0, 0]}
                                maxBarSize={isMobile ? 40 : 60}
                                animationDuration={1000}
                                animationEasing="ease-out"
                            >
                                {validData.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={getBarColor(index, entry.total || 0, maxValue)}
                                        className="transition-all duration-300 hover:opacity-80"
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Resumen footer */}
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-[#3B82F6]" />
                                <span>Alta</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-[#60A5FA]" />
                                <span>Media</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-[#93C5FD]" />
                                <span>Baja</span>
                            </div>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Total anual:{' '}
                            <span className="font-semibold text-foreground">
                                {safeFormatCurrency(totalAnual)}
                            </span>
                        </p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}