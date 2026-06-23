// components/ImportUnidades/components/ProgressBar.tsx
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';

interface ProgressBarProps {
    totalPedido: number;
    totalRegistrado: number;
    progreso: number;
    isComplete: boolean;
}

export default function ProgressBar({ totalPedido, totalRegistrado, progreso, isComplete }: ProgressBarProps) {
    return (
        <Card>
            <CardContent className="p-5">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                            <TrendingUp className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                            <h3 className="font-medium">Progreso de Importación</h3>
                            <p className="text-sm text-muted-foreground">
                                {totalRegistrado} de {totalPedido} unidades registradas
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <span className="text-2xl font-semibold text-primary">{Math.round(progreso)}%</span>
                    </div>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-primary transition-all duration-300 rounded-full" style={{ width: `${progreso}%` }} />
                </div>
                {isComplete && (
                    <div className="mt-4 p-3 bg-green-50 dark:bg-green-950/30 rounded-lg">
                        <p className="text-sm text-green-600 dark:text-green-400 font-medium text-center">
                            ✓ ¡Completado! Todas las unidades han sido registradas
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}