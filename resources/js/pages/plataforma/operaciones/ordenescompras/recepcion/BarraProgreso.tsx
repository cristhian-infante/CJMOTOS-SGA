import { Card, CardContent } from '@/components/ui/card';

interface BarraProgresoProps {
    progreso: number;
    stats: {
        unidadesRecibidas: number;
        unidadesPedidas: number;
    };
}

export default function BarraProgreso({ progreso, stats }: BarraProgresoProps) {
    return (
        <Card className="shadow-sm">
            <CardContent className="p-4">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Progreso de Recepción</span>
                    <span className="text-sm font-bold text-primary">{Math.round(progreso)}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-primary transition-all duration-500 ease-out rounded-full"
                        style={{ width: `${progreso}%` }}
                    />
                </div>
                <div className="flex justify-between mt-3 text-xs text-muted-foreground">
                    <span>📦 Líneas procesadas: {Math.round(progreso)}%</span>
                    <span>📊 Unidades: {stats.unidadesRecibidas} / {stats.unidadesPedidas}</span>
                </div>
            </CardContent>
        </Card>
    );
}