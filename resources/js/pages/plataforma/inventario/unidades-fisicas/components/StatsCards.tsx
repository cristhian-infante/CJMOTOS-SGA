
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, PackageCheck, ShoppingBag, Truck, AlertCircle, PackagePlus } from 'lucide-react';

interface StatsCardsProps {
    stats: {
        total: number;
        disponibles: number;
        vendidas: number;
        en_transito: number;
        pendientes_recepcion: number;
        separadas: number;
        defectuosas: number;
    };
}

const statsCardsConfig = [
    {
        title: 'Total Unidades',
        key: 'total' as const,
        icon: Package,
        gradient: 'from-blue-500 to-blue-600',
        borderColor: 'border-blue-200 dark:border-blue-800',
        bgColor: 'bg-white dark:bg-zinc-900',
        description: 'Inventario total',
    },
    {
        title: 'Disponibles',
        key: 'disponibles' as const,
        icon: PackageCheck,
        gradient: 'from-emerald-500 to-emerald-600',
        borderColor: 'border-emerald-200 dark:border-emerald-800',
        bgColor: 'bg-white dark:bg-zinc-900',
        description: 'Listas para venta',
    },
    {
        title: 'Vendidas',
        key: 'vendidas' as const,
        icon: ShoppingBag,
        gradient: 'from-indigo-500 to-indigo-600',
        borderColor: 'border-indigo-200 dark:border-indigo-800',
        bgColor: 'bg-white dark:bg-zinc-900',
        description: 'Unidades vendidas',
    },
    {
        title: 'En Tránsito',
        key: 'en_transito' as const,
        icon: Truck,
        gradient: 'from-amber-500 to-amber-600',
        borderColor: 'border-amber-200 dark:border-amber-800',
        bgColor: 'bg-white dark:bg-zinc-900',
        description: 'En transferencia',
    },
    {
        title: 'Pendientes de Recepción',
        key: 'pendientes_recepcion' as const,
        icon: PackagePlus,
        gradient: 'from-cyan-500 to-cyan-600',
        borderColor: 'border-cyan-200 dark:border-cyan-800',
        bgColor: 'bg-white dark:bg-zinc-900',
        description: 'Mercadería por recibir',
    },
    {
        title: 'Separadas',
        key: 'separadas' as const,
        icon: Package,
        gradient: 'from-purple-500 to-purple-600',
        borderColor: 'border-purple-200 dark:border-purple-800',
        bgColor: 'bg-white dark:bg-zinc-900',
        description: 'Reservadas para clientes',
    },
    {
        title: 'Defectuosas',
        key: 'defectuosas' as const,
        icon: AlertCircle,
        gradient: 'from-red-500 to-red-600',
        borderColor: 'border-red-200 dark:border-red-800',
        bgColor: 'bg-white dark:bg-zinc-900',
        description: 'En garantía/baja',
    },
];

export function StatsCards({ stats }: StatsCardsProps) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {statsCardsConfig.map((card, index) => (
                <Card
                    key={index}
                    className={`overflow-hidden border ${card.borderColor} ${card.bgColor} shadow-sm transition-all hover:shadow-md dark:shadow-zinc-950`}
                >
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                            {card.title}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div className="text-2xl font-bold text-zinc-900 dark:text-white">
                                {stats[card.key]}
                            </div>
                            <div className={`rounded-lg bg-gradient-to-br p-2 ${card.gradient} shadow-lg`}>
                                <card.icon className="h-5 w-5 text-white" />
                            </div>
                        </div>
                        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                            {card.description}
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}