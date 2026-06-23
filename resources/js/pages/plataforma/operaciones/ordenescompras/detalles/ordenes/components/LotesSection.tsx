import { Layers } from 'lucide-react';
import { DetalleCompraShow, Lote } from '../../../types';
import { formatCurrency, getLineasCompra } from './utils';

interface LotesSectionProps {
    detalleCompra: DetalleCompraShow;
}

export default function LotesSection({ detalleCompra }: LotesSectionProps) {
    // Los lotes vienen directamente en la respuesta del show
    const lotes = (detalleCompra as any).lotes || [];
    const lineasCompra = getLineasCompra(detalleCompra);

    if (!lotes.length) return null;

    return (
        <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-2 bg-zinc-50/50 dark:bg-zinc-900/50">
                <Layers className="h-4 w-4 text-zinc-500" />
                <h2 className="font-bold text-zinc-800 dark:text-zinc-200 text-sm">
                    Valuación de Lotes y Márgenes de Venta
                </h2>
            </div>
            <div className="p-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {lotes.map((lote: Lote) => {
                        const producto = lineasCompra.find(d => d.producto_id === lote.producto_id)?.producto;
                        return (
                            <div key={lote.id} className="p-4 border border-zinc-100 dark:border-zinc-900 rounded-xl bg-zinc-50/20 dark:bg-zinc-900/10">
                                <div className="border-b border-zinc-100 dark:border-zinc-900 pb-2 mb-3">
                                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">
                                        {producto?.nombre || 'Producto'}
                                    </h4>
                                    <span className="font-mono text-xs text-purple-600 dark:text-purple-400 font-bold">
                                        Lote: {lote.numero_lote}
                                    </span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-center">
                                    <div className="p-2 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-900 rounded-lg">
                                        <span className="text-[9px] font-bold text-zinc-400 block uppercase tracking-wider">
                                            Costo Unit.
                                        </span>
                                        <span className="text-xs font-bold font-mono text-zinc-700 dark:text-zinc-300">
                                            {formatCurrency(lote.precio_compra_unitario)}
                                        </span>
                                    </div>
                                    <div className="p-2 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-900 rounded-lg">
                                        <span className="text-[9px] font-bold text-zinc-400 block uppercase tracking-wider">
                                            PVP Lista
                                        </span>
                                        <span className="text-xs font-bold font-mono text-zinc-700 dark:text-zinc-300">
                                            {formatCurrency(lote.precio_venta_publico)}
                                        </span>
                                    </div>
                                    <div className="p-2 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-900 rounded-lg">
                                        <span className="text-[9px] font-bold text-zinc-400 block uppercase tracking-wider">
                                            PVP Mayorista
                                        </span>
                                        <span className="text-xs font-bold font-mono text-zinc-700 dark:text-zinc-300">
                                            {formatCurrency(lote.precio_mayorista || 0)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}