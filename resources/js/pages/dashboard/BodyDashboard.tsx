import AlertasStock from './components/AlertasStock';
import ComprasMensualesChart from './components/ComprasMensualesChart';
import ComprasVsTransferenciasChart from './components/ComprasVsTransferenciasChart';
import KpiCards from './components/KpiCards';
import ModuloVentasProximamente from './components/ModuloVentasProximamente';
import ProductosPorSucursalChart from './components/ProductosPorSucursalChart';
import TransferenciasPendientesTable from './components/TransferenciasPendientesTable';
import UnidadesFisicasList from './components/UnidadesFisicasList';
import { DashboardData } from './types/dashboard';

interface BodyDashboardProps {
    data?: DashboardData;
}

export default function BodyDashboard({ data }: BodyDashboardProps) {
    if (!data) {
        return (
            <div className="flex h-96 items-center justify-center">
                <div className="text-center px-4">
                    <div className="mb-4 text-6xl">📊</div>
                    <h3 className="mb-2 text-lg font-semibold">Cargando dashboard...</h3>
                    <p className="text-muted-foreground text-sm">Conectando con el servidor</p>
                </div>
            </div>
        );
    }

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('es-PE', {
            style: 'currency',
            currency: 'PEN',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    };

    const comprasData = data.comprasVsTransferencias?.filter(v => v.tipo === 'Compras') || [];
    const transferenciasData = data.comprasVsTransferencias?.filter(v => v.tipo === 'Transferencias') || [];

    const chartData = comprasData.map((compra, index) => ({
        mes: compra.mes,
        Compras: compra.monto,
        Transferencias: transferenciasData[index]?.monto || 0,
    }));

    const getEstadoColor = (estado: string): 'default' | 'secondary' | 'outline' => {
        switch (estado) {
            case 'en_ruta': return 'default';
            case 'en_picking': return 'secondary';
            case 'disponible': return 'default';
            case 'vendido': return 'secondary';
            default: return 'outline';
        }
    };

    const getEstadoText = (estado: string) => {
        switch (estado) {
            case 'en_ruta': return 'En Ruta';
            case 'en_picking': return 'En Picking';
            case 'pendiente': return 'Pendiente';
            case 'disponible': return 'Disponible';
            case 'vendido': return 'Vendido';
            default: return estado;
        }
    };

    const formatElapsedTime = (createdAt: string | null) => {
        if (!createdAt) return 'Fecha no registrada';

        try {
            const created = new Date(createdAt);

            // Verificar si la fecha es válida
            if (isNaN(created.getTime())) {
                return 'Fecha inválida';
            }

            const now = new Date();
            const diffMs = now.getTime() - created.getTime();

            // Si la fecha es futura, mostrar como recién creada
            if (diffMs < 0) {
                return 'Recién creada';
            }

            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

            if (diffDays > 0) {
                let result = `${diffDays} día${diffDays !== 1 ? 's' : ''}`;
                if (diffHours > 0) result += ` ${diffHours} hora${diffHours !== 1 ? 's' : ''}`;
                return result;
            }
            if (diffHours > 0) {
                let result = `${diffHours} hora${diffHours !== 1 ? 's' : ''}`;
                if (diffMinutes > 0) result += ` ${diffMinutes} min`;
                return result;
            }
            if (diffMinutes > 0) {
                return `${diffMinutes} minuto${diffMinutes !== 1 ? 's' : ''}`;
            }
            return 'Recién creada';
        } catch (error) {
            console.error('Error parsing date:', createdAt, error);
            return 'Fecha inválida';
        }
    };

    const formatRemainingTime = (fechaRequerida: string | null) => {
        if (!fechaRequerida) return null;

        try {
            const requerida = new Date(fechaRequerida);

            // Verificar si la fecha es válida
            if (isNaN(requerida.getTime())) {
                return null;
            }

            const ahora = new Date();

            if (requerida < ahora) {
                const diffDays = Math.floor((ahora.getTime() - requerida.getTime()) / (1000 * 60 * 60 * 24));
                if (diffDays > 0) {
                    return ` (Vencido hace ${diffDays} día${diffDays !== 1 ? 's' : ''})`;
                }
                return ' (Vencido)';
            }

            const diffMs = requerida.getTime() - ahora.getTime();
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

            if (diffDays > 0) {
                let result = ` (Requiere en ${diffDays} día${diffDays !== 1 ? 's' : ''}`;
                if (diffHours > 0) {
                    result += ` y ${diffHours} hora${diffHours !== 1 ? 's' : ''}`;
                }
                return result + ')';
            }
            if (diffHours > 0) {
                return ` (Requiere en ${diffHours} hora${diffHours !== 1 ? 's' : ''})`;
            }
            return ' (Requiere hoy)';
        } catch (error) {
            console.error('Error parsing fechaRequerida:', fechaRequerida, error);
            return null;
        }
    };

    return (
        <div className="w-full space-y-4 md:space-y-6">
            <KpiCards
                totalCompras={data.totalCompras}
                totalProductos={data.totalProductos}
                valorInventario={data.valorInventario}
                totalUnidadesFisicas={data.totalUnidadesFisicas}
                transferenciasActivas={data.transferenciasActivas}
                formatCurrency={formatCurrency}
            />

            <ComprasVsTransferenciasChart
                chartData={chartData}
                formatCurrency={formatCurrency}
            />

            <ProductosPorSucursalChart
                sucursales={data.sucursales}
                topProductosGeneral={data.topProductosGeneral}
                productosPorSucursal={data.productosPorSucursal}
                resumenSucursales={data.resumenSucursales}
            />

            <AlertasStock
                stockCritico={data.stockCritico}
                productosAgotados={data.productosAgotados}
            />

            <TransferenciasPendientesTable
                transferencias={data.transferenciasPendientes}
                formatElapsedTime={formatElapsedTime}
                formatRemainingTime={formatRemainingTime}
            />

            <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
                <UnidadesFisicasList
                    unidades={data.unidadesFisicas}
                    getEstadoColor={getEstadoColor}
                    getEstadoText={getEstadoText}
                />
                <ModuloVentasProximamente />
            </div>

            <ComprasMensualesChart
                data={data.comprasPorMes}
                formatCurrency={formatCurrency}
            />
        </div>
    );
}