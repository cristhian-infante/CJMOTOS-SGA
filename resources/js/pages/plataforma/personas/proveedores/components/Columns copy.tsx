import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { Calendar, DollarSign, Globe, User } from 'lucide-react';
import { DataTableRowActions } from './ActionsCell';

export interface Marca {
    id: number;
    nombre: string;
    descripcion?: string | null;
    logo?: string | null;
    esta_activo: boolean;
}

export interface Categoria {
    id: number;
    nombre: string;
    descripcion?: string | null;
    esta_activo: boolean;
}

export interface Sucursal {
    id: number;
    nombre: string;
    direccion?: string | null;
    esta_activo: boolean;
}

export interface Proveedor {
    id: number;
    slug: string;
    ruc: string;
    razon_social: string;
    nombre_comercial: string | null;
    contacto_nombre: string | null;
    correo: string | null;
    telefono: string | null;
    whatsapp: string | null;
    direccion: string | null;
    web: string | null;
    tipo_persona: 'natural' | 'juridica';
    representante_legal: string | null;
    codigo_contribuyente: string | null;
    pais_origen: string | null;
    codigo_aduanero: string | null;
    numero_partida_arancelaria: string | null;
    incoterm: 'FOB' | 'CIF' | 'EXW' | 'FCA' | 'CPT';
    puerto_embarque: string | null;
    puerto_llegada: string | null;
    tiempo_entrega_dias: number | null;
    es_importador_directo: boolean; // Laravel devuelve 0 o 1, mapeado a boolean
    moneda_contrato: 'PEN' | 'USD' | 'CNY' | 'EUR';
    ajuste_tipo_cambio: boolean;
    plazo_credito_dias: number;
    descuento_volumen_porcentaje: string; // Llega como string decimal "5.00"
    condicion_pago: 'contado' | 'credito' | 'mixto';
    banco: string | null;
    numero_cuenta: string | null;
    tipo_cuenta: 'ahorros' | 'corriente' | null;
    cci: string | null;
    es_fabricante: boolean;
    es_distribuidor: boolean;
    stock_minimo_compra: number | null;
    politica_devolucion_dias: number;
    certificacion_calidad: boolean;
    fecha_ultima_auditoria_calidad: string | null;
    fecha_certificacion_iso: string | null;
    esta_activo: boolean;
    observaciones: string | null;
    clasificacion: 'local' | 'nacional' | 'internacional';

    // IDs de Auditoría
    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;

    // Timestamps nativos de Laravel
    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    // Relaciones Muchos a Muchos cargadas (vía with() en Eloquent)
    marcas?: Marca[];
    categorias?: Categoria[];
    sucursales?: Sucursal[];

    // Relaciones de Usuarios de Auditoría cargadas
    creado_por?: { id: number; name?: string; username?: string } | null;
    actualizado_por?: { id: number; name?: string; username?: string } | null;
    eliminado_por?: { id: number; name?: string; username?: string } | null;
}
export const Columns = (onEdit: (proveedores: Proveedor) => void): ColumnDef<Proveedor>[] => [
    {
        accessorKey: 'razon_social',
        header: 'PROVEEDOR',
        cell: ({ row }) => {
            const razonSocial = row.original.razon_social;
            const ruc = row.original.ruc;
            const nombreComercial = row.original.nombre_comercial;

            return (
                <div className="flex max-w-[220px] flex-col gap-0.5">
                    <span className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">{razonSocial}</span>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] dark:bg-zinc-800">RUC: {ruc}</span>
                        {nombreComercial && <span className="truncate italic">({nombreComercial})</span>}
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: 'clasificacion',
        header: 'CLASIFICACIÓN',
        cell: ({ row }) => {
            const clasificacion = row.original.clasificacion;
            const pais = row.original.pais_origen;

            return (
                <div className="flex items-center gap-2">
                    <Globe size={14} className="shrink-0 text-zinc-400" />
                    <div className="flex flex-col">
                        <span className="text-xs font-semibold text-zinc-800 capitalize dark:text-zinc-200">{clasificacion}</span>
                        <span className="text-[11px] text-zinc-500">{pais || 'No especificado'}</span>
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: 'condicion_pago',
        header: 'PAGO / CRÉDITO',
        cell: ({ row }) => {
            const condicion = row.original.condicion_pago;
            const plazo = row.original.plazo_credito_dias;
            const moneda = row.original.moneda_contrato;

            return (
                <div className="flex items-center gap-2">
                    <DollarSign size={14} className="shrink-0 text-zinc-400" />
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-zinc-700 uppercase dark:text-zinc-300">
                            {condicion} <span className="text-[10px] text-zinc-400">({moneda})</span>
                        </span>
                        {condicion === 'credito' && (
                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">{plazo} días de plazo</span>
                        )}
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: 'esta_activo',
        header: 'ESTADO',
        cell: ({ row }) => {
            const activo = row.original.esta_activo;
            return (
                <Badge
                    variant="outline"
                    className={`gap-1.5 rounded-full border-none px-2.5 py-0.5 text-[11px] font-semibold ${activo ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-zinc-500/10 text-zinc-500'
                        }`}
                >
                    <span className={`h-1.5 w-1.5 rounded-full ${activo ? 'bg-emerald-500' : 'bg-zinc-500'}`} />
                    {activo ? 'Activo' : 'Inactivo'}
                </Badge>
            );
        },
    },
    {
        id: 'registrado_por',
        header: 'REGISTRADO POR',
        cell: ({ row }) => {
            const usuario = row.original.creado_por;
            const fecha = row.original.created_at;
            const date = new Date(fecha ?? '');

            return (
                <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold tracking-tight uppercase">
                        <User size={13} className="text-zinc-400" />
                        <span className="text-blue-600 dark:text-blue-400">@{usuario?.username || 'SISTEMA'}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                        <Calendar size={11} />
                        <span className="capitalize">
                            {date
                                .toLocaleDateString('es-ES', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                    hour12: true,
                                })
                                .replace('.', '')}
                        </span>
                    </div>
                </div>
            );
        },
    },
    {
        id: 'actualizado_por',
        header: 'ACTUALIZADO POR',
        cell: ({ row }) => {
            const usuario = row.original.actualizado_por;
            const fecha = row.original.updated_at;
            const date = new Date(fecha ?? '');

            return (
                <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold tracking-tight uppercase">
                        <User size={13} className="text-zinc-400" />
                        <span className="text-blue-600 dark:text-blue-400">@{usuario?.username || 'SISTEMA'}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                        <Calendar size={11} />
                        <span className="capitalize">
                            {date
                                .toLocaleDateString('es-ES', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                    hour12: true,
                                })
                                .replace('.', '')}
                        </span>
                    </div>
                </div>
            );
        },
    },
    {
        id: 'actions',
        cell: ({ row }) => (
            <div className="flex justify-end">
                <DataTableRowActions row={row} onEdit={onEdit} />
            </div>
        ),
    },
];
