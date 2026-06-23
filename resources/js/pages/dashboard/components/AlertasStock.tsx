import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, Package } from 'lucide-react';

interface AlertasStockProps {
    stockCritico: Array<{ sucursal: string; producto: string; stock_actual: number; stock_minimo_alerta: number }>;
    productosAgotados: Array<{ sucursal: string; producto: string }>;
}

export default function AlertasStock({ stockCritico, productosAgotados }: AlertasStockProps) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            {/* Stock Crítico */}
            <Card>
                <CardHeader className="px-4 md:px-6 pb-2">
                    <div className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-red-600 dark:text-red-400 text-base md:text-lg">
                                Stock Crítico
                            </CardTitle>
                            <CardDescription className="text-xs md:text-sm">
                                Productos por debajo del mínimo
                            </CardDescription>
                        </div>
                        <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
                    </div>
                </CardHeader>
                <CardContent className="px-2 md:px-6">
                    {stockCritico && stockCritico.length > 0 ? (
                        <ScrollArea className="h-[300px] pr-2 md:pr-4">
                            <div className="space-y-3">
                                {stockCritico.map((item, idx) => (
                                    <div key={idx} className="space-y-2 rounded-lg bg-red-50 p-3 dark:bg-red-950/20">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="font-medium text-sm md:text-base truncate">{item.producto}</p>
                                                <p className="text-xs text-muted-foreground">{item.sucursal}</p>
                                            </div>
                                            <Badge variant="destructive" className="text-xs shrink-0 w-fit">
                                                Stock: {item.stock_actual}
                                            </Badge>
                                        </div>
                                        <Progress
                                            value={(item.stock_actual / item.stock_minimo_alerta) * 100}
                                            className="h-2 bg-red-200"
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Mínimo requerido: {item.stock_minimo_alerta} unidades
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    ) : (
                        <div className="flex h-[200px] items-center justify-center">
                            <p className="text-center text-muted-foreground text-sm">✅ No hay productos con stock crítico</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Productos Agotados */}
            <Card>
                <CardHeader className="px-4 md:px-6 pb-2">
                    <div className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-base md:text-lg">Productos Agotados</CardTitle>
                            <CardDescription className="text-xs md:text-sm">Sin stock disponible</CardDescription>
                        </div>
                        <Package className="h-5 w-5 text-muted-foreground shrink-0" />
                    </div>
                </CardHeader>
                <CardContent className="px-2 md:px-6">
                    {productosAgotados && productosAgotados.length > 0 ? (
                        <ScrollArea className="h-[300px] pr-2 md:pr-4">
                            <div className="space-y-3">
                                {productosAgotados.map((item, idx) => (
                                    <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-900 gap-2">
                                        <div className="min-w-0">
                                            <p className="font-medium text-sm md:text-base truncate">{item.producto}</p>
                                            <p className="text-xs text-muted-foreground">{item.sucursal}</p>
                                        </div>
                                        <Badge variant="outline" className="border-red-500 text-red-500 text-xs shrink-0 w-fit">
                                            AGOTADO
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    ) : (
                        <div className="flex h-[200px] items-center justify-center">
                            <p className="text-center text-muted-foreground text-sm">✅ No hay productos agotados</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}