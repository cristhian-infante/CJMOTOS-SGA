// resources/js/components/inventario/unidades-fisicas/components/EstadoBadge.tsx

import { Badge } from '@/components/ui/badge';

interface EstadoBadgeProps {
    estado: string;
}

const estadoVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    disponible: 'default',
    vendido: 'secondary',
    en_transito: 'outline',
    separado: 'secondary',
    defectuoso: 'destructive',
    pendiente: 'secondary',
    en_recepcion: 'outline',
    faltante: 'destructive',
    cancelado: 'secondary',
    liberado: 'outline',
};

const estadoTexts: Record<string, string> = {
    disponible: 'Disponible',
    vendido: 'Vendido',
    en_transito: 'En Tránsito',
    separado: 'Separado',
    defectuoso: 'Defectuoso',
    pendiente: 'Pendiente',
    en_recepcion: 'En Recepción',
    faltante: 'Faltante',
    cancelado: 'Cancelado',
    liberado: 'Liberado',
};

export function EstadoBadge({ estado }: EstadoBadgeProps) {
    return (
        <Badge variant={estadoVariants[estado] || 'secondary'}>
            {estadoTexts[estado] || estado}
        </Badge>
    );
}