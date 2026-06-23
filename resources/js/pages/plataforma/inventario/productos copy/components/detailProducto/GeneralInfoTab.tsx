import { Producto } from '../../types/producto';

interface Props {
    producto: Producto;
}

export default function GeneralInfoTab({ producto }: Props) {
    const parseNumber = (val: string | number | null | undefined) => {
        if (!val) return 0;
        return typeof val === 'string' ? parseFloat(val) : val;
    };

    // Usar las nuevas propiedades del controlador
    const compra = producto.precio_compra_actual ?? 0;
    const v_publico = producto.precio_venta_actual ?? 0;
    const mayorista = producto.lotes?.[0]?.precio_mayorista ? parseNumber(producto.lotes[0].precio_mayorista) : 0;
    const igv = parseNumber(producto.porcentaje_igv);

    const formatMoney = (amount: number) => {
        return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(amount);
    };

    const ganancia = v_publico - compra;
    const margen = compra > 0 ? (ganancia / compra) * 100 : 0;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-150">
            {/* Bloque Izquierdo: Descripciones */}
            <div className="lg:col-span-2 space-y-4">
                <div className="p-5 rounded-xl border border-zinc-800 bg-zinc-900/10">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">Descripción Detallada</h3>
                    <p className="text-sm leading-relaxed text-zinc-300 whitespace-pre-line">
                        {producto.descripcion_detallada || 'No se ha registrado una descripción detallada para este producto.'}
                    </p>
                </div>

                {producto.descripcion_corta && (
                    <div className="p-5 rounded-xl border border-zinc-800 bg-zinc-900/10">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">Resumen Corto / Notas rápidas</h3>
                        <p className="text-sm text-zinc-400">{producto.descripcion_corta}</p>
                    </div>
                )}
            </div>

            {/* Bloque Derecho: Costos e Impuestos */}
            <div className="p-5 rounded-xl border border-zinc-800 bg-zinc-900/20 h-max space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Análisis Financiero</h3>

                <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/80">
                        <span className="text-[10px] text-zinc-500 block mb-0.5">Costo Compra</span>
                        <span className="text-sm font-mono font-bold text-zinc-200">{formatMoney(compra)}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/80">
                        <span className="text-[10px] text-zinc-500 block mb-0.5">Tasa IGV</span>
                        <span className="text-sm font-mono font-medium text-zinc-400">{igv}%</span>
                    </div>
                </div>

                <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800">
                    <span className="text-[10px] text-emerald-500 block font-semibold mb-1">Precio Venta Público (PVP)</span>
                    <span className="text-2xl font-mono font-bold text-emerald-400">{formatMoney(v_publico)}</span>
                </div>

                {mayorista > 0 && (
                    <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800/60">
                        <span className="text-[10px] text-blue-400 block font-semibold mb-0.5">Precio Mayorista</span>
                        <span className="text-base font-mono font-bold text-blue-400">{formatMoney(mayorista)}</span>
                    </div>
                )}

                <div className="pt-3 border-t border-zinc-800 flex justify-between items-center text-xs text-zinc-400">
                    <span>Rentabilidad estimada:</span>
                    <span className="font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-bold">
                        +{margen.toFixed(1)}%
                    </span>
                </div>
            </div>
        </div>
    );
}