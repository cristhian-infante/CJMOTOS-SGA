import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function ComprasVsTransferenciasChart({ chartData, formatCurrency }) {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    if (!chartData?.length) {
        return (
            <Card>
                <CardHeader className="px-4 md:px-6">
                    <CardTitle className="text-base md:text-xl">Compras vs Transferencias</CardTitle>
                    <CardDescription className="text-xs md:text-sm">Últimos 6 meses</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center">
                    <p className="text-muted-foreground text-sm">No hay datos disponibles</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader className="px-4 md:px-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <CardTitle className="text-lg md:text-xl">Compras vs Transferencias</CardTitle>
                        <CardDescription className="text-xs md:text-sm">Últimos 6 meses</CardDescription>
                    </div>
                    <div className="flex gap-4 text-xs">
                        <div className="flex items-center gap-1">
                            <div className="w-3 h-3 rounded-full bg-[#10B981]"></div>
                            <span>Compras (S/)</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <div className="w-3 h-3 rounded-full bg-[#F59E0B]"></div>
                            <span>Transferencias</span>
                        </div>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="px-2 md:px-6">
                <div style={{ width: '100%', height: 320 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis
                                dataKey="mes"
                                tick={{ fontSize: isMobile ? 10 : 12 }}
                                interval={0}
                                angle={isMobile ? -25 : 0}
                                textAnchor={isMobile ? "end" : "middle"}
                                height={isMobile ? 50 : 30}
                            />
                            <YAxis
                                yAxisId="left"
                                tickFormatter={(v) => {
                                    if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
                                    if (v >= 1000) return `${(v / 1000).toFixed(0)}K`;
                                    return v.toString();
                                }}
                                tick={{ fontSize: isMobile ? 10 : 12 }}
                                width={isMobile ? 45 : 60}
                                domain={[0, 'auto']}
                            />
                            <YAxis
                                yAxisId="right"
                                orientation="right"
                                tick={{ fontSize: isMobile ? 10 : 12 }}
                                width={isMobile ? 35 : 45}
                                domain={[0, 'auto']}
                            />
                            <Tooltip
                                formatter={(value: number, name: string) => {
                                    if (name === 'Compras') return [formatCurrency(value), 'Compras'];
                                    return [`${value} transferencias`, 'Transferencias'];
                                }}
                                contentStyle={{
                                    backgroundColor: 'white',
                                    borderColor: '#e5e7eb',
                                    borderRadius: '0.5rem',
                                    fontSize: isMobile ? '10px' : '12px',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                                }}
                            />
                            <Line
                                yAxisId="left"
                                type="monotone"
                                dataKey="Compras"
                                stroke="#10B981"
                                strokeWidth={2}
                                dot={{ r: isMobile ? 3 : 4, fill: '#10B981' }}
                                activeDot={{ r: isMobile ? 5 : 6 }}
                            />
                            <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="Transferencias"
                                stroke="#F59E0B"
                                strokeWidth={2}
                                dot={{ r: isMobile ? 3 : 4, fill: '#F59E0B' }}
                                activeDot={{ r: isMobile ? 5 : 6 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}