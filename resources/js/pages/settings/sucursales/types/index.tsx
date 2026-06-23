export interface Sucursal {
    id: number;
    codigo: string;
    ruc: string;
    nombre: string;
    direccion: string;
    telefono: string;
    email_contacto: string;
    ciudad: string;
    ubigeo: string;
    es_principal: boolean;
    esta_activo: boolean;
    created_at: string;
    updated_at: string;
    users_count?: number;
    deleted_at?: string | null;
    eliminado_por?: {
        id: number;
        username: string;
    };
}