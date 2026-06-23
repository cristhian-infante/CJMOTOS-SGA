import { Truck } from 'lucide-react';
interface RecepcionHeaderProps {
    orden: { numero_orden: string };
}

export default function RecepcionHeader({ orden }: RecepcionHeaderProps) {
    return (
        <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <Truck className="h-4 w-4" />
                    <span>Recepción de Mercadería</span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight">Recepción de Productos</h1>
                <p className="text-muted-foreground">Orden: {orden.numero_orden}</p>
            </div>
        </div>
    );
}