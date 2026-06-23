import {
    Boxes,
    Building2,
    Package,
} from "lucide-react";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

interface Props {
    resumen: any;
}

export default function ProductoResumen({
    resumen,
}: Props) {
    return (
        <div className="grid gap-4 md:grid-cols-3">
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-sm">
                        <Package className="h-4 w-4" />
                        Stock Total
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <div className="text-3xl font-bold">
                        {resumen.stock_total}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-sm">
                        <Building2 className="h-4 w-4" />
                        Sucursales con Stock
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <div className="text-3xl font-bold">
                        {resumen.total_sucursales_con_stock}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-sm">
                        <Boxes className="h-4 w-4" />
                        Unidades Registradas
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <div className="text-3xl font-bold">
                        {resumen.total_unidades_registradas}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}