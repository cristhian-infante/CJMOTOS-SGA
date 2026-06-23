import {
    Card,
    CardContent,
} from "@/components/ui/card";

import {
    Boxes,
    Building2,
    PackageCheck,
} from "lucide-react";

interface Props {
    resumen: {
        stock_total: number;
        total_sucursales_con_stock: number;
        total_unidades_registradas: number;
    };
}

export default function ProductoResumenCards({
    resumen,
}: Props) {
    const cards = [
        {
            titulo: "Stock Total",
            valor: resumen.stock_total,
            icono: PackageCheck,
        },
        {
            titulo: "Sucursales con Stock",
            valor: resumen.total_sucursales_con_stock,
            icono: Building2,
        },
        {
            titulo: "Unidades Registradas",
            valor: resumen.total_unidades_registradas,
            icono: Boxes,
        },
    ];

    return (
        <div className="grid gap-4 md:grid-cols-3">
            {cards.map((card) => {
                const Icon = card.icono;

                return (
                    <Card key={card.titulo}>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        {card.titulo}
                                    </p>

                                    <p className="mt-2 text-3xl font-bold">
                                        {card.valor}
                                    </p>
                                </div>

                                <div className="rounded-xl border p-3">
                                    <Icon className="h-6 w-6" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}