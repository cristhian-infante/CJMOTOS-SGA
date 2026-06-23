import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Package, Calendar, Box } from 'lucide-react';

interface LpnInfoCardProps {
    lpn: {
        codigo_lpn: string;
        estado: string;
        tipo_lpn: string;
        sucursal: { nombre: string };
        ubicacion: { codigo_barras: string } | null;
        created_at: string;
    };
    unidadesCount: number;
}

const getEstadoColor = (estado: string): string => {
    const colors: Record<string, string> = {
        VACIO: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
        CON_STOCK: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
        EN_TRANSITO: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        DESPACHADO: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        RECIBIDO: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    };
    return colors[estado] || 'bg-gray-100 text-gray-700';
};

export function LpnInfoCard({ lpn, unidadesCount }: LpnInfoCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-mono text-xl">{lpn.codigo_lpn}</span>
                    <Badge className={getEstadoColor(lpn.estado)}>
                        {lpn.estado}
                    </Badge>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-zinc-500" />
                        <div>
                            <p className="text-xs text-zinc-500">Sucursal</p>
                            <p className="font-medium">{lpn.sucursal?.nombre || 'No asignada'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-zinc-500" />
                        <div>
                            <p className="text-xs text-zinc-500">Tipo</p>
                            <p className="font-medium">{lpn.tipo_lpn}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-zinc-500" />
                        <div>
                            <p className="text-xs text-zinc-500">Ubicación</p>
                            <p className="font-mono text-sm">{lpn.ubicacion?.codigo_barras || 'No asignada'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Box className="h-4 w-4 text-zinc-500" />
                        <div>
                            <p className="text-xs text-zinc-500">Unidades</p>
                            <p className="text-xl font-bold">{unidadesCount}</p>
                        </div>
                    </div>
                </div>
                <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
                    <Calendar className="h-3 w-3" />
                    <span>Creado: {new Date(lpn.created_at).toLocaleDateString('es-PE')}</span>
                </div>
            </CardContent>
        </Card>
    );
}