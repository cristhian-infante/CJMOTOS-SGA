import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingCart, Package, Boxes, Truck, Timer } from 'lucide-react';

interface KpiCardsProps {
    totalCompras: number;
    totalProductos: number;
    valorInventario: number;
    totalUnidadesFisicas: number;
    transferenciasActivas: number;
    formatCurrency: (value: number) => string;
}

export default function KpiCards({
    totalCompras,
    totalProductos,
    valorInventario,
    totalUnidadesFisicas,
    transferenciasActivas,
    formatCurrency
}: KpiCardsProps) {
    const formatCompact = (value: number) => {
        if (value >= 1000000) {
            return `S/ ${(value / 1000000).toFixed(1)}M`;
        }
        if (value >= 1000) {
            return `S/ ${(value / 1000).toFixed(0)}K`;
        }
        if (typeof value === 'number' && formatCurrency(value).startsWith('S/')) {
            return formatCurrency(value);
        }
        return value;
    };

    const cards = [
        {
            title: 'Total Compras',
            value: totalCompras,
            displayValue: formatCompact(totalCompras),
            subtext: 'Año actual',
            icon: ShoppingCart,
            color: 'text-emerald-500'
        },
        {
            title: 'Productos Activos',
            value: totalProductos,
            displayValue: totalProductos,
            subtext: 'En catálogo',
            icon: Package,
            color: 'text-blue-500'
        },
        {
            title: 'Valor Inventario',
            value: valorInventario,
            displayValue: formatCompact(valorInventario),
            subtext: 'Stock valorizado',
            icon: Boxes,
            color: 'text-purple-500'
        },
        {
            title: 'Unidades Físicas',
            value: totalUnidadesFisicas,
            displayValue: totalUnidadesFisicas,
            subtext: 'Motos disponibles',
            icon: Truck,
            color: 'text-amber-500'
        },
        {
            title: 'Transferencias',
            value: transferenciasActivas,
            displayValue: transferenciasActivas,
            subtext: 'En curso',
            icon: Timer,
            color: 'text-orange-500'
        }
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
            {cards.map((card, index) => (
                <Card key={index} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 px-3 md:px-4 pt-3 md:pt-4">
                        <CardTitle className="text-[11px] md:text-sm font-medium truncate">
                            {card.title}
                        </CardTitle>
                        <card.icon className={`h-3.5 w-3.5 md:h-4 md:w-4 shrink-0 ${card.color}`} />
                    </CardHeader>
                    <CardContent className="px-3 md:px-4 pb-3 md:pb-4">
                        <div className="text-sm md:text-2xl font-bold">
                            {card.displayValue}
                        </div>
                        <p className="text-[9px] md:text-xs text-muted-foreground mt-0.5 md:mt-1">
                            {card.subtext}
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}