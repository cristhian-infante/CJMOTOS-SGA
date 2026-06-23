// resources/js/components/inventario/unidades-fisicas/components/SucursalesStats.tsx

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2 } from 'lucide-react';

interface SucursalesStatsProps {
    unidades_por_sucursal: Record<string, number>;
}

export function SucursalesStats({ unidades_por_sucursal }: SucursalesStatsProps) {
    return (
        <Card className="border shadow-sm">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Building2 className="h-5 w-5 text-primary" />
                    Unidades por Sucursal
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {Object.entries(unidades_por_sucursal).map(([sucursal, count]) => (
                        <div
                            key={sucursal}
                            className="flex items-center justify-between rounded-lg border bg-zinc-50 p-3 dark:bg-zinc-900/50"
                        >
                            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                {sucursal}
                            </span>
                            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-semibold text-primary">
                                {count}
                            </span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}