import { Badge } from '@/components/ui/badge';
import { UnidadEnLpn } from '../../types/types';

interface LpnUnidadesListProps {
    unidades: UnidadEnLpn[];
}

export function LpnUnidadesList({ unidades }: LpnUnidadesListProps) {
    if (unidades.length === 0) {
        return <p className="py-8 text-center text-zinc-500">Este LPN no contiene unidades</p>;
    }

    return (
        <div className="divide-y">
            {unidades.map((contenido) => (
                <div key={contenido.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        {contenido.unidad_fisica ? (
                            <>
                                <p className="font-mono text-sm font-medium">
                                    {contenido.unidad_fisica.nro_serie_chasis}
                                </p>
                                <p className="text-sm text-zinc-500">
                                    Motor: {contenido.unidad_fisica.nro_motor || 'N/A'}
                                </p>
                            </>
                        ) : (
                            <p className="font-medium text-sm">
                                {contenido.producto?.nombre}
                                <span className="ml-2 text-xs text-zinc-500">
                                    {contenido.producto?.marca?.nombre}
                                </span>
                            </p>
                        )}
                        {contenido.lote && (
                            <p className="text-xs text-zinc-400">Lote: {contenido.lote.numero_lote}</p>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        {contenido.unidad_fisica?.color_nombre && (
                            <div className="flex items-center gap-1">
                                <div 
                                    className="h-3 w-3 rounded-full border"
                                    style={{ backgroundColor: contenido.unidad_fisica.color_nombre.toLowerCase() }}
                                />
                                <span className="text-xs capitalize">{contenido.unidad_fisica.color_nombre}</span>
                            </div>
                        )}
                        <Badge variant="outline">
                            Cant: {contenido.cantidad}
                        </Badge>
                    </div>
                </div>
            ))}
        </div>
    );
}