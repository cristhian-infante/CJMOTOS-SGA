import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
    producto: any;
    stockMinimoAlerta: number;
}

export default function InventoryTab({ producto, stockMinimoAlerta }: Props) {

    // 1. Lógica unificada para procesar el inventario según el tipo de producto
    const getResumenSucursales = () => {
        // CASO A: Es Vehículo (usa unidades_fisicas)
        if (producto.es_vehiculo === 1) {
            return (producto.unidades_fisicas || []).reduce((acc: any, unidad: any) => {
                // Obtener sucursal desde ubicación
                const sucursal = unidad.ubicacion?.sucursal;
                if (!sucursal) return acc;

                const id = sucursal.id;
                if (!acc[id]) {
                    acc[id] = {
                        id,
                        nombre: sucursal.nombre || `Sucursal #${id}`,
                        disponible: 0,
                        unidades: []
                    };
                }
                if (unidad.estado_stock === 'disponible') {
                    acc[id].disponible += 1;
                    acc[id].unidades.push({
                        id: unidad.id,
                        nro_serie_chasis: unidad.nro_serie_chasis,
                        nro_motor: unidad.nro_motor,
                        color_nombre: unidad.color_nombre,
                        estado_stock: unidad.estado_stock
                    });
                }
                return acc;
            }, {});
        }

        // CASO B: Es Repuesto/Artículo (usa stocks_otras_sucursales del controlador)
        return (producto.stocks_otras_sucursales || []).reduce((acc: any, stock: any) => {
            const id = stock.sucursal_id || stock.id;
            acc[id] = {
                id: id,
                nombre: stock.sucursal_nombre,
                disponible: stock.stock || 0,
                unidades: []
            };
            return acc;
        }, {});
    };

    const resumen = getResumenSucursales();
    const listaSucursales = Object.values(resumen) as any[];

    // 2. Cálculos para KPIs
    const stockTotal = listaSucursales.reduce((acc, curr) => acc + curr.disponible, 0);
    const sucursalesEnAlerta = listaSucursales.filter(s => s.disponible <= stockMinimoAlerta).length;

    const [expandedSucursal, setExpandedSucursal] = useState<number | null>(null);

    return (
        <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30">
                    <span className="text-[10px] text-zinc-500">Cobertura</span>
                    <div className="text-xs font-bold text-zinc-200">{listaSucursales.length} Almacenes</div>
                </div>
                <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30">
                    <span className="text-[10px] text-zinc-500">Stock Disponible Total</span>
                    <div className="text-xs font-mono font-bold text-emerald-400">{stockTotal} u.</div>
                </div>
                <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30">
                    <span className="text-[10px] text-zinc-500">Alerta (Mín: {stockMinimoAlerta})</span>
                    <div className={`text-xs font-bold ${sucursalesEnAlerta > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {sucursalesEnAlerta > 0 ? `${sucursalesEnAlerta} sedes en riesgo` : 'Stock Seguro ✓'}
                    </div>
                </div>
            </div>

            {/* Listado de Sedes */}
            <div className="space-y-2">
                {listaSucursales.length > 0 ? (
                    listaSucursales.map((ps) => {
                        const isExpanded = expandedSucursal === ps.id;
                        const esExpandible = producto.es_vehiculo === 1 && ps.unidades?.length > 0;

                        return (
                            <div key={ps.id} className="rounded-xl border border-zinc-800 bg-zinc-950">
                                <div
                                    onClick={() => esExpandible && setExpandedSucursal(isExpanded ? null : ps.id)}
                                    className={`p-4 flex items-center justify-between ${esExpandible ? 'cursor-pointer hover:bg-zinc-900/50' : ''} transition-colors`}
                                >
                                    <span className="text-sm font-medium text-zinc-200">{ps.nombre}</span>
                                    <div className="flex items-center gap-4">
                                        <span className={`text-xs font-mono font-bold ${ps.disponible <= stockMinimoAlerta ? 'text-amber-500' : 'text-emerald-400'}`}>
                                            {ps.disponible} disp.
                                        </span>
                                        {esExpandible && (
                                            isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                                        )}
                                    </div>
                                </div>

                                {/* Detalles de unidades: Solo si es vehículo y está expandido */}
                                {esExpandible && isExpanded && ps.unidades.length > 0 && (
                                    <div className="px-4 pb-4 border-t border-zinc-900 pt-3">
                                        <h6 className="text-[10px] font-bold text-zinc-500 uppercase mb-2">Unidades Físicas (Chasis / Motor)</h6>
                                        <div className="space-y-2">
                                            {ps.unidades.map((u: any) => (
                                                <div key={u.id} className="grid grid-cols-3 gap-2 bg-zinc-900/50 p-2 rounded border border-zinc-800 text-[10px]">
                                                    <div className="truncate">
                                                        <span className="text-zinc-500">Chasis:</span>
                                                        <br />
                                                        <span className="font-mono text-zinc-300">{u.nro_serie_chasis}</span>
                                                    </div>
                                                    <div className="truncate">
                                                        <span className="text-zinc-500">Motor:</span>
                                                        <br />
                                                        <span className="font-mono text-zinc-300">{u.nro_motor}</span>
                                                    </div>
                                                    <div className="truncate">
                                                        <span className="text-zinc-500">Color:</span>
                                                        <br />
                                                        <span className="text-zinc-300">{u.color_nombre}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center py-8 text-zinc-500 text-sm">
                        No hay información de stock disponible.
                    </div>
                )}
            </div>
        </div>
    );
}