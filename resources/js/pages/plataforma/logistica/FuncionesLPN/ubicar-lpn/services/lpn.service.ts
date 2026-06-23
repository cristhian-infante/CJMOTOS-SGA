export async function obtenerLpn(codigo: string) {
    const response = await fetch(
        `/api/logistica/lpn/info/${encodeURIComponent(codigo)}`
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || 'Error al obtener información del LPN'
        );
    }

    return result.data;
}