export interface DashboardData {
    sucursales: Array<{ id: number; nombre: string; codigo: string }>;
    totalCompras: number;
    totalProductos: number;
    valorInventario: number;
    totalUnidadesFisicas: number;
    transferenciasActivas: number;
    topProductosGeneral: Array<{ producto_id: number; producto: string; stock_total: number }>;
    productosPorSucursal: Record<number, Array<{
        sucursal_id: number;
        sucursal: string;
        producto_id: number;
        producto: string;
        stock_actual: number;
    }>>;
    comprasVsTransferencias: Array<{ mes: string; tipo: string; monto: number }>;
    stockCritico: Array<{ sucursal: string; producto: string; stock_actual: number; stock_minimo_alerta: number }>;
    productosAgotados: Array<{ sucursal: string; producto: string }>;
    transferenciasPendientes: Array<{
        codigo_transferencia: string;
        origen: string;
        destino: string;
        estado: string;
        total_unidades: number;
        created_at: string;
        fecha_requerida: string | null;
        tiempo_transcurrido: string;
    }>;
    unidadesFisicas: Array<{ vin: string; modelo: string; color: string; estado: string; ubicacion_actual: string; numero_lote: string }>;
    resumenSucursales: Array<{ id: number; nombre: string; stock_total: number; transferencias_recibidas: number }>;
    comprasPorMes: Array<{ mes: string; total: number }>;
}