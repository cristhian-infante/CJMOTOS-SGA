import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface UnidadFisica {
    vin: string;
    modelo: string;
    color: string;
    estado: string;
    ubicacion_actual: string;
    numero_lote: string;
}

interface UnidadesFisicasListProps {
    unidades: UnidadFisica[];
    getEstadoColor: (estado: string) => 'default' | 'secondary' | 'outline';
    getEstadoText: (estado: string) => string;
}

export default function UnidadesFisicasList({ unidades, getEstadoColor, getEstadoText }: UnidadesFisicasListProps) {
    return (
        <Card>
            <CardHeader className="px-4 md:px-6">
                <CardTitle className="text-lg md:text-xl">Unidades Físicas (VIN)</CardTitle>
                <CardDescription>Motos registradas por número de chasis</CardDescription>
            </CardHeader>
            <CardContent className="px-2 md:px-6">
                <ScrollArea className="h-[400px] pr-2 md:pr-4">
                    <div className="space-y-3">
                        {unidades && unidades.map((unidad) => (
                            <div key={unidad.vin} className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-lg border p-3 gap-2">
                                <div className="flex-1 min-w-0">
                                    <p className="font-mono text-xs md:text-sm font-medium truncate">{unidad.vin}</p>
                                    <p className="text-xs md:text-sm text-muted-foreground truncate">
                                        {unidad.modelo} - {unidad.color}
                                    </p>
                                    <p className="text-[10px] md:text-xs text-muted-foreground">Lote: {unidad.numero_lote}</p>
                                </div>
                                <div className="text-right shrink-0">
                                    <Badge variant={getEstadoColor(unidad.estado)} className="text-[10px] md:text-xs">
                                        {getEstadoText(unidad.estado)}
                                    </Badge>
                                    <p className="mt-1 text-[10px] md:text-xs text-muted-foreground truncate max-w-[120px] sm:max-w-none">
                                        {unidad.ubicacion_actual}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}