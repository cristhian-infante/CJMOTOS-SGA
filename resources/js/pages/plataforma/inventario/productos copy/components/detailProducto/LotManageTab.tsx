import { Lote } from "../../types/producto";

interface Props {
    producto: {
        lotes?: Lote[];
    };
}

export default function LotManageTab({ producto }: Props) {
    const lotes = producto.lotes || [];

    if (lotes.length === 0) {
        return (
            <div className="flex items-center justify-center p-10 text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
                No hay lotes registrados para este producto.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white">Lotes Disponibles</h2>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-zinc-400">
                    <thead>
                        <tr className="border-b border-zinc-800 bg-zinc-900/50 text-zinc-200 text-xs uppercase tracking-wider">
                            <th className="p-3">Número Lote</th>
                            <th className="p-3">Fabricación</th>
                            <th className="p-3 text-center">Compradas</th>
                            <th className="p-3 text-center">Vendidas</th>
                            <th className="p-3 text-center">Reservadas</th>
                            <th className="p-3 text-center">En Tránsito</th>
                            <th className="p-3 text-right">Stock Actual</th>
                            <th className="p-3 text-center">% Vendido</th>
                        </tr>
                    </thead>
                    <tbody>
                        {lotes.map((lote) => (
                            <tr key={lote.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/30 transition-colors">
                                {/* Número de lote */}
                                <td className="p-3 font-mono font-medium text-emerald-400">
                                    {lote.numero_lote}
                                </td>

                                {/* Fecha de Fabricación */}
                                <td className="p-3 text-zinc-400">
                                    {lote.fecha_fabricacion || 'No registrada'}
                                </td>

                                {/* Cantidad Comprada */}
                                <td className="p-3 text-center text-blue-400 font-medium">
                                    {lote.cantidad_comprada || 0}
                                </td>

                                {/* Cantidad Vendida */}
                                <td className="p-3 text-center text-amber-400">
                                    {lote.cantidad_vendida || 0}
                                </td>

                                {/* Stock Reservado */}
                                <td className="p-3 text-center text-purple-400">
                                    {lote.stock_reservado || 0}
                                </td>

                                {/* Stock en Tránsito */}
                                <td className="p-3 text-center text-orange-400">
                                    {lote.stock_en_transito || 0}
                                </td>

                                {/* Stock Actual */}
                                <td className="p-3 text-right font-bold text-white">
                                    {lote.stock_actual || 0}
                                </td>

                                {/* Porcentaje Vendido */}
                                <td className="p-3 text-center">
                                    <div className="flex items-center justify-center gap-1">
                                        <div className="w-16 bg-zinc-800 rounded-full h-1.5">
                                            <div
                                                className="bg-emerald-500 h-1.5 rounded-full"
                                                style={{ width: `${lote.porcentaje_vendido || 0}%` }}
                                            ></div>
                                        </div>
                                        <span className="text-[10px] text-zinc-400">
                                            {lote.porcentaje_vendido || 0}%
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Resumen de lotes */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                <div className="p-3 rounded-lg bg-zinc-900/30 border border-zinc-800">
                    <span className="text-[10px] text-zinc-500">Total lotes</span>
                    <p className="text-lg font-bold text-white">{lotes.length}</p>
                </div>
                <div className="p-3 rounded-lg bg-zinc-900/30 border border-zinc-800">
                    <span className="text-[10px] text-zinc-500">Total comprado</span>
                    <p className="text-lg font-bold text-blue-400">
                        {lotes.reduce((sum, l) => sum + (Number(l.cantidad_comprada) || 0), 0)}
                    </p>
                </div>
                <div className="p-3 rounded-lg bg-zinc-900/30 border border-zinc-800">
                    <span className="text-[10px] text-zinc-500">Total vendido</span>
                    <p className="text-lg font-bold text-amber-400">
                        {lotes.reduce((sum, l) => sum + (l.cantidad_vendida || 0), 0)}
                    </p>
                </div>
                <div className="p-3 rounded-lg bg-zinc-900/30 border border-zinc-800">
                    <span className="text-[10px] text-zinc-500">Stock total</span>
                    <p className="text-lg font-bold text-emerald-400">
                        {lotes.reduce((sum, l) => sum + (l.stock_actual || 0), 0)}
                    </p>
                </div>
            </div>
        </div>
    );
}