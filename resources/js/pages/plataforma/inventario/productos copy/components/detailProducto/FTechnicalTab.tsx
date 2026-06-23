import { ProductoEspecificaciones } from '../../types/producto';

interface Props {
    especificaciones: ProductoEspecificaciones[];
}

export default function TechnicalTab({ especificaciones }: Props) {
    // ✅ Ahora siempre es array, solo verificamos si está vacío
    if (!especificaciones || especificaciones.length === 0) {
        return (
            <div className="p-8 border border-dashed border-zinc-800 rounded-xl text-center text-sm text-zinc-500 italic animate-in fade-in duration-150">
                Este artículo no cuenta con especificaciones de ingeniería asignadas.
            </div>
        );
    }

    const data = especificaciones[0];

    const Row = ({ label, value, fullWidth = false }: { label: string; value: string | number | null | undefined; fullWidth?: boolean }) => (
        <div className={`flex ${fullWidth ? 'flex-col gap-1 py-3' : 'justify-between items-center py-2'} border-b border-zinc-800 text-xs`}>
            <span className="text-zinc-500 w-1/3">{label}</span>
            <span className={`text-zinc-200 font-medium ${fullWidth ? 'w-full' : 'text-right w-2/3'}`}>
                {value && value !== 'null' ? value : '—'}
            </span>
        </div>
    );

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-150">
            {/* GRUPO 1: TREN MOTORIZADO */}
            <div className="p-5 rounded-xl border border-zinc-800 bg-zinc-900/10 space-y-1">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider border-b border-zinc-800 pb-2 mb-3">⚙️ Motor y Propulsión</h4>
                <Row label="Tipo de Vehículo" value={data.tipo_vehiculo} />
                <Row label="Cilindraje" value={data.cilindraje} />
                <Row label="Ciclo de Motor" value={data.ciclo_motor} />
                <Row label="Configuración del Bloque" value={data.tipo_motor} />
                <Row label="Número de Válvulas" value={data.nro_valvulas} />
                <Row label="Potencia Máxima" value={data.potencia_maxima} />
                <Row label="Torque Máximo" value={data.torque_maximo} />
                <Row label="Alimentación" value={data.alimentacion} />
                <Row label="Sistema de Refrigeración" value={data.sistema_refrigeracion} />
                <Row label="Tipo de Encendido" value={data.sistema_encendido} />
                <Row label="Norma de Emisiones" value={data.norma_emisiones} />
                <Row label="País de Origen" value={data.origen_pais} />
            </div>

            {/* GRUPO 2: TRANSMISIÓN Y SUSPENSIÓN */}
            <div className="p-5 rounded-xl border border-zinc-800 bg-zinc-900/10 space-y-1">
                <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider border-b border-zinc-800 pb-2 mb-3">⛓️ Transmisión y Chasis</h4>
                <Row label="Tipo de Transmisión" value={data.tipo_transmision} />
                <Row label="Transmisión Final" value={data.transmision_final} />
                <Row label="Tipo de Tracción" value={data.tipo_traccion} />
                <Row label="Embrague / Clutch" value={data.tipo_clutch} />
                <Row label="Estructura Chasis" value={data.tipo_chasis} />
                <Row label="Suspensión Delantera" value={data.suspension_delantera} />
                <Row label="Suspensión Trasera" value={data.suspension_trasera} />
                <Row label="Posición de Manejo" value={data.posicion_manejo} />
                <Row label="Detalle de Transmisión" value={data.transmision_detalle} fullWidth={!!data.transmision_detalle} />
            </div>

            {/* GRUPO 3: FRENOS Y RUEDAS */}
            <div className="p-5 rounded-xl border border-zinc-800 bg-zinc-900/10 space-y-1">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider border-b border-zinc-800 pb-2 mb-3">⭕ Frenado y Neumáticos</h4>
                <Row label="Freno Delantero" value={data.freno_delantero_tipo} />
                <Row label="Freno Trasero" value={data.freno_trasero_tipo} />
                <Row label="Asistencia / Tecnología Frenado" value={data.tecnologia_frenado} />
                <Row label="Neumático Delantero" value={data.medida_neumatico_delantero} />
                <Row label="Neumático Trasero" value={data.medida_neumatico_trasero} />
                <Row label="Tipo de Rin" value={data.tipo_rin} />
            </div>

            {/* GRUPO 4: DIMENSIONES Y COMPONENTES */}
            <div className="p-5 rounded-xl border border-zinc-800 bg-zinc-900/10 space-y-1">
                <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider border-b border-zinc-800 pb-2 mb-3">📐 Dimensiones, Carga y Eléctrico</h4>
                <Row label="Peso en Seco" value={data.peso_seco_kg ? `${data.peso_seco_kg} kg` : null} />
                <Row label="Tanque Combustible" value={data.capacidad_tanque_galones} />
                <Row label="Capacidad de Carga Máx" value={data.capacidad_carga_kg ? `${data.capacidad_carga_kg} kg` : null} />
                <Row label="Dimensiones (L x An x Al)" value={data.dimensiones_largo_ancho_alto} />
                <Row label="Altura al Suelo" value={data.distancia_suelo_mm} />
                <Row label="Año Fabricación / Modelo" value={data.anio_fabricacion_modelo} />
                <Row label="Tecnología de Iluminación" value={data.tipo_iluminacion} />
                <Row label="Consola / Tablero" value={data.tipo_tablero} />
                <Row label="N° Parte Fabricante" value={data.nro_parte_fabricante} />
                <Row label="Material de Construcción" value={data.material_construccion} />
                <Row label="Modelos Compatibles" value={data.modelos_compatibles} fullWidth={!!data.modelos_compatibles} />
            </div>

            {/* NOTAS ADICIONALES DE EQUIPAMIENTO */}
            {data.extras_equipamiento && (
                <div className="md:col-span-2 p-4 rounded-xl border border-zinc-800 bg-zinc-900/5">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Equipamiento Extra de Fábrica</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed bg-zinc-950 p-3 rounded-lg border border-zinc-900 font-mono whitespace-pre-wrap">
                        {data.extras_equipamiento}
                    </p>
                </div>
            )}
        </div>
    );
}