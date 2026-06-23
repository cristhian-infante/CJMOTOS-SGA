import { Card, CardContent } from '@/components/ui/card';
import { Package, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

interface StatsResumenProps {
    stats: {
        totalLineas: number;
        recibidas: number;
        defectuosas: number;
        faltantes: number;
        unidadesRecibidas: number;
        unidadesPedidas: number;
    };
}

export default function StatsResumen({ stats }: StatsResumenProps) {
    const statsCards = [
        { title: 'Líneas', value: stats.totalLineas, icon: Package, color: 'text-slate-600', bg: 'bg-slate-100 dark:bg-slate-800' },
        { title: 'Recibidas', value: stats.recibidas, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-950/30' },
        { title: 'Defectuosas', value: stats.defectuosas, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-100 dark:bg-amber-950/30' },
        { title: 'Faltantes', value: stats.faltantes, icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-100 dark:bg-rose-950/30' },
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {statsCards.map((card, i) => (
                <Card key={i} className="shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex justify-between items-center">
                        <div>
                            <p className="text-xs text-muted-foreground">{card.title}</p>
                            <p className={`text-2xl font-bold ${card.color} mt-1`}>{card.value}</p>
                        </div>
                        <div className={`${card.bg} p-2 rounded-full`}>
                            <card.icon className={`h-5 w-5 ${card.color}`} />
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}