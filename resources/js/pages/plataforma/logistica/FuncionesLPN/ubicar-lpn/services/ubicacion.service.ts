export async function obtenerUbicacion(codigo: string) {
    const response = await fetch(
        `/api/logistica/ubicacion/info/${encodeURIComponent(codigo)}`
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || 'Error al obtener la ubicación'
        );
    }

    return result.data;
}