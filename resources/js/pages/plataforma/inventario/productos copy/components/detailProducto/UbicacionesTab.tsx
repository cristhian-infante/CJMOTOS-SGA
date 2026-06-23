import { Producto, UnidadFisica } from '../../types/producto';
import { MapPin, Package, Layers, Search, Filter, ChevronDown } from 'lucide-react';
import { useState, useMemo } from 'react';

interface Props {
    producto: Producto;
}

type EstadoStock = 'disponible' | 'vendido' | 'separado' | 'transito';

const ESTADOS: { value: EstadoStock; label: string; color: string }[] = [
    { value: 'disponible', label: 'Disponible', color: 'emerald' },
    { value: 'vendido', label: 'Vendido', color: 'zinc' },
    { value: 'separado', label: 'Separado', color: 'amber' },
    { value: 'transito', label: 'En Tránsito', color: 'blue' },
];

export default function UbicacionesTab({ producto }: Props) {
    const unidadesFisicas = producto.unidades_fisicas || [];

    // Estados de filtrado
    const [searchTerm, setSearchTerm] = useState('');
    const [estadoFilter, setEstadoFilter] = useState<EstadoStock | 'todos'>('todos');
    const [sucursalFilter, setSucursalFilter] = useState<string>('todas');
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Obtener sucursales únicas para el filtro
    const sucursalesUnicas = useMemo(() => {
        const sucursales = new Set<string>();
        unidadesFisicas.forEach(uf => {
            const nombre = uf.ubicacion?.sucursal?.nombre || 'Sin sucursal';
            sucursales.add(nombre);
        });
        return Array.from(sucursales).sort();
    }, [unidadesFisicas]);

    // Filtrar unidades
    const filteredUnidades = useMemo(() => {
        return unidadesFisicas.filter(uf => {
            // Búsqueda por texto
            const matchesSearch = searchTerm === '' ||
                uf.nro_serie_chasis.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (uf.nro_motor && uf.nro_motor.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (uf.color_nombre && uf.color_nombre.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (uf.ubicacion?.rack && uf.ubicacion.rack.toLowerCase().includes(searchTerm.toLowerCase()));

            // Filtro por estado
            const matchesEstado = estadoFilter === 'todos' || uf.estado_stock === estadoFilter;

            // Filtro por sucursal
            const sucursalNombre = uf.ubicacion?.sucursal?.nombre || 'Sin sucursal';
            const matchesSucursal = sucursalFilter === 'todas' || sucursalNombre === sucursalFilter;

            return matchesSearch && matchesEstado && matchesSucursal;
        });
    }, [unidadesFisicas, searchTerm, estadoFilter, sucursalFilter]);

    // Paginación
    const totalPages = Math.ceil(filteredUnidades.length / rowsPerPage);
    const paginatedUnidades = filteredUnidades.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    // Resetear página cuando cambian los filtros
    const handleFilterChange = () => {
        setCurrentPage(1);
    };

    // Estadísticas
    const stats = {
        total: unidadesFisicas.length,
        disponibles: unidadesFisicas.filter(u => u.estado_stock === 'disponible').length,
        vendidos: unidadesFisicas.filter(u => u.estado_stock === 'vendido').length,
        separados: unidadesFisicas.filter(u => u.estado_stock === 'separado').length,
        enTransito: unidadesFisicas.filter(u => u.estado_stock === 'transito').length,
        ubicaciones: new Set(unidadesFisicas.map(u => `${u.ubicacion?.rack}-N${u.ubicacion?.nivel}`)).size,
    };

    if (unidadesFisicas.length === 0) {
        return (
            <div className="p-8 border border-dashed border-zinc-800 rounded-xl text-center text-sm text-zinc-500 italic">
                Este producto no tiene unidades físicas registradas.
                {!producto.es_vehiculo && (
                    <p className="text-xs mt-2 text-zinc-600">
                        (Los repuestos se gestionan por stock general, no por ubicación física individual)
                    </p>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Tarjetas de estadísticas */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-900/30">
                    <div className="flex items-center gap-2 text-emerald-400 mb-1">
                        <Package size={14} />
                        <span className="text-[10px] font-bold">Total</span>
                    </div>
                    <p className="text-xl font-bold text-white">{stats.total}</p>
                </div>
                <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-900/30">
                    <div className="flex items-center gap-2 text-emerald-400 mb-1">
                        <span className="text-[10px] font-bold">✅ Disponibles</span>
                    </div>
                    <p className="text-xl font-bold text-emerald-400">{stats.disponibles}</p>
                </div>
                <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-900/30">
                    <div className="flex items-center gap-2 text-amber-400 mb-1">
                        <span className="text-[10px] font-bold">🔸 Separados</span>
                    </div>
                    <p className="text-xl font-bold text-amber-400">{stats.separados}</p>
                </div>
                <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-900/30">
                    <div className="flex items-center gap-2 text-blue-400 mb-1">
                        <span className="text-[10px] font-bold">🚚 En Tránsito</span>
                    </div>
                    <p className="text-xl font-bold text-blue-400">{stats.enTransito}</p>
                </div>
                <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-900/30">
                    <div className="flex items-center gap-2 text-zinc-400 mb-1">
                        <span className="text-[10px] font-bold">💀 Vendidos</span>
                    </div>
                    <p className="text-xl font-bold text-zinc-400">{stats.vendidos}</p>
                </div>
                <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-900/30">
                    <div className="flex items-center gap-2 text-purple-400 mb-1">
                        <Layers size={14} />
                        <span className="text-[10px] font-bold">Ubicaciones</span>
                    </div>
                    <p className="text-xl font-bold text-white">{stats.ubicaciones}</p>
                </div>
            </div>

            {/* Filtros */}
            <div className="flex flex-wrap gap-3 items-center">
                {/* Búsqueda */}
                <div className="flex-1 min-w-[200px]">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
                        <input
                            type="text"
                            placeholder="Buscar por chasis, motor, color o rack..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                handleFilterChange();
                            }}
                            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-zinc-800 bg-zinc-900/50 text-zinc-200 focus:outline-none focus:border-emerald-500/50"
                        />
                    </div>
                </div>

                {/* Filtro por Estado */}
                <div className="relative">
                    <select
                        value={estadoFilter}
                        onChange={(e) => {
                            setEstadoFilter(e.target.value as EstadoStock | 'todos');
                            handleFilterChange();
                        }}
                        className="pl-3 pr-8 py-2 text-xs rounded-lg border border-zinc-800 bg-zinc-900/50 text-zinc-200 focus:outline-none focus:border-emerald-500/50 appearance-none cursor-pointer"
                    >
                        <option value="todos">📊 Todos los estados</option>
                        {ESTADOS.map(estado => (
                            <option key={estado.value} value={estado.value}>
                                {estado.label}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
                </div>

                {/* Filtro por Sucursal */}
                <div className="relative">
                    <select
                        value={sucursalFilter}
                        onChange={(e) => {
                            setSucursalFilter(e.target.value);
                            handleFilterChange();
                        }}
                        className="pl-3 pr-8 py-2 text-xs rounded-lg border border-zinc-800 bg-zinc-900/50 text-zinc-200 focus:outline-none focus:border-emerald-500/50 appearance-none cursor-pointer"
                    >
                        <option value="todas">🏢 Todas las sucursales</option>
                        {sucursalesUnicas.map(sucursal => (
                            <option key={sucursal} value={sucursal}>{sucursal}</option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
                </div>

                {/* Limpiar filtros */}
                {(searchTerm || estadoFilter !== 'todos' || sucursalFilter !== 'todas') && (
                    <button
                        onClick={() => {
                            setSearchTerm('');
                            setEstadoFilter('todos');
                            setSucursalFilter('todas');
                            setCurrentPage(1);
                        }}
                        className="px-3 py-2 text-xs rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                    >
                        Limpiar filtros
                    </button>
                )}
            </div>

            {/* Resultados encontrados */}
            <div className="text-xs text-zinc-500">
                Mostrando {paginatedUnidades.length} de {filteredUnidades.length} unidades
                {filteredUnidades.length !== unidadesFisicas.length && ` (filtrados de ${unidadesFisicas.length} totales)`}
            </div>

            {/* Tabla de ubicaciones */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/20 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-zinc-900/50 border-b border-zinc-800 sticky top-0">
                            <tr>
                                <th className="text-left p-3 text-xs font-bold text-zinc-400">📍 Ubicación</th>
                                <th className="text-left p-3 text-xs font-bold text-zinc-400">🔢 Chasis</th>
                                <th className="text-left p-3 text-xs font-bold text-zinc-400">⚙️ Motor</th>
                                <th className="text-left p-3 text-xs font-bold text-zinc-400">🎨 Color</th>
                                <th className="text-left p-3 text-xs font-bold text-zinc-400">📦 Estado</th>
                                <th className="text-left p-3 text-xs font-bold text-zinc-400">🏢 Sucursal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedUnidades.map((uf) => {
                                const estadoInfo = ESTADOS.find(e => e.value === uf.estado_stock);
                                return (
                                    <tr key={uf.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/30 transition-colors">
                                        <td className="p-3">
                                            <span className="font-mono text-emerald-400">
                                                {uf.ubicacion?.rack || '?'}-N{uf.ubicacion?.nivel || '?'}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <span className="font-mono text-xs text-zinc-300">
                                                {uf.nro_serie_chasis}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <span className="font-mono text-xs text-zinc-400">
                                                {uf.nro_motor || '—'}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <span className="text-zinc-300">{uf.color_nombre || '—'}</span>
                                        </td>
                                        <td className="p-3">
                                            <span className={`text-xs px-2 py-0.5 rounded-full bg-${estadoInfo?.color}-500/20 text-${estadoInfo?.color}-400`}>
                                                {estadoInfo?.label || uf.estado_stock}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <span className="text-xs text-zinc-400">
                                                {uf.ubicacion?.sucursal?.nombre || 'Sin sucursal'}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {filteredUnidades.length === 0 && (
                    <div className="text-center py-8 text-zinc-500 text-sm">
                        No se encontraron unidades que coincidan con los filtros.
                    </div>
                )}
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-500">Mostrar</span>
                        <select
                            value={rowsPerPage}
                            onChange={(e) => {
                                setRowsPerPage(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                            className="px-2 py-1 text-xs rounded-lg border border-zinc-800 bg-zinc-900/50 text-zinc-200"
                        >
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                        </select>
                        <span className="text-xs text-zinc-500">por página</span>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => setCurrentPage(1)}
                            disabled={currentPage === 1}
                            className="px-2 py-1 text-xs rounded-lg bg-zinc-800/50 hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-300"
                        >
                            «
                        </button>
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="px-2 py-1 text-xs rounded-lg bg-zinc-800/50 hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-300"
                        >
                            ‹
                        </button>
                        <span className="px-3 py-1 text-xs text-zinc-300">
                            Página {currentPage} de {totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="px-2 py-1 text-xs rounded-lg bg-zinc-800/50 hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-300"
                        >
                            ›
                        </button>
                        <button
                            onClick={() => setCurrentPage(totalPages)}
                            disabled={currentPage === totalPages}
                            className="px-2 py-1 text-xs rounded-lg bg-zinc-800/50 hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-300"
                        >
                            »
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}