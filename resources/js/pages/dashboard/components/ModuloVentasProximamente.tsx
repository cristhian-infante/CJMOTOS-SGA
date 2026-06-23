import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Construction } from 'lucide-react';

export default function ModuloVentasProximamente() {
    return (
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
            <CardContent className="flex flex-col items-center justify-center text-center p-6 md:p-8 min-h-[300px] md:min-h-[400px]">
                <div className="mb-4 rounded-full bg-blue-100 p-3 md:p-4 dark:bg-blue-900/30">
                    <Construction className="h-8 w-8 md:h-12 md:w-12 text-blue-600 dark:text-blue-400" />
                </div>
                <CardTitle className="mb-2 text-lg md:text-xl">Módulo de Ventas</CardTitle>
                <CardDescription className="mb-4 max-w-sm text-xs md:text-sm">
                    Estamos trabajando en el módulo de ventas para ofrecerte la mejor experiencia.
                </CardDescription>
                <Badge variant="default" className="bg-blue-600 text-white text-xs md:text-sm">
                    🚀 Próximamente
                </Badge>
                <div className="mt-6 flex gap-1">
                    <div className="h-1.5 w-1.5 md:h-2 md:w-2 animate-pulse rounded-full bg-blue-400" />
                    <div className="h-1.5 w-1.5 md:h-2 md:w-2 animate-pulse rounded-full bg-blue-400 delay-150" />
                    <div className="h-1.5 w-1.5 md:h-2 md:w-2 animate-pulse rounded-full bg-blue-400 delay-300" />
                </div>
            </CardContent>
        </Card>
    );
}