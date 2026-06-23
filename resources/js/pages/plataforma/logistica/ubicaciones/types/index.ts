export interface Ubicaciones {
    id: number;
    sucursal_id: number;
    sucursal: Sucursal;
    codigo_barras: string;
    pasillo: string;
    rack: string;
    nivel: number;
    estado: string;
    tipo_almacenamiento: string;
    capacidad_volumetrica: number;
    created_by: number;
    updated_by: number;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    creado_por: User;
    actualizado_por: User;
    eliminado_por: User | null;

}

interface User {
    id: number;
    sucursal_id: number;
    tipo_documento: string;
    documento: string;
    nombres: string;
    apellidos: string;
    email: string;
    username: string;
    email_verified_at: string;
    requiere_cambio_contrasena: number;
    telefono: string;
    direccion: string;
    sexo: string;
    esta_activo: number;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;
}

interface Sucursal {
    id: number;
    codigo: string;
    ruc: string;
    nombre: string;
    direccion: string;
    telefono: string;
    email_contacto: string;
    ciudad: string;
    esta_activo: boolean;
    es_principal: boolean;
    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}