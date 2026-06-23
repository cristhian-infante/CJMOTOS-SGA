// config/empresa.ts
export const empresaConfig = {
    nombre: import.meta.env.VITE_APP_NAME || "CJ Motos",
    slogan: import.meta.env.VITE_APP_SLOGAN || "Logística y Distribución Automotriz",
    direccion: import.meta.env.VITE_APP_ADDRESS || "Av. Javier Prado Este 1840",
    ciudad: import.meta.env.VITE_APP_CITY || "San Borja, Lima, Perú",
    telefono: import.meta.env.VITE_APP_PHONE || "(01) 2345678",
    ruc: import.meta.env.VITE_APP_RUC || "20521394183",
    email: import.meta.env.VITE_APP_EMAIL || "contacto@cjmotos.com",
    web: import.meta.env.VITE_APP_WEB || "www.cjmotos.com",
};

// También puedes guardar los datos de la sucursal principal
export const sucursalPrincipal = {
    id: 1,
    nombre: import.meta.env.VITE_SUCURSAL_NOMBRE || "Casa Central",
    direccion: import.meta.env.VITE_SUCURSAL_DIRECCION || "Av. Javier Prado Este 1840",
    telefono: import.meta.env.VITE_SUCURSAL_TELEFONO || "(01) 2345678",
};