<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use App\Models\Compras\Compra;
use App\Models\Inventario\Producto;
use App\Models\Inventario\Kardex;
use App\Models\Inventario\Lote;
use App\Models\Logistica\Transferencia;
use App\Models\General\Sucursal;

class DashboardController extends Controller
{
    public function index()
    {
        // Obtener todas las sucursales para el filtro
        $sucursales = Sucursal::where('esta_activo', 1)
            ->select('id', 'nombre', 'codigo')
            ->get();
        
        // ========== 1. KPI's GLOBALES ==========
        $totalCompras = Compra::whereYear('fecha_compra', now()->year)
            ->where('estado', '!=', 'cancelado')
            ->sum('total') ?? 0;
        
        $totalProductos = Producto::where('esta_activo', 1)->count();
        
        $valorInventario = DB::table('kardex as k1')
            ->join('productos as p', 'k1.producto_id', '=', 'p.id')
            ->whereIn('k1.id', function ($query) {
                $query->select(DB::raw('MAX(id)'))
                    ->from('kardex as k2')
                    ->groupBy('k2.producto_id', 'k2.sucursal_id', 'k2.lote_id');
            })
            ->where('k1.stock_nuevo', '>', 0)
            ->sum(DB::raw('k1.stock_nuevo * k1.costo_unitario')) ?? 0;
        
        $totalUnidadesFisicas = DB::table('unidad_fisicas')
            ->where('estado_stock', 'disponible')
            ->count();
        
        $transferenciasActivas = Transferencia::whereIn('estado', ['pendiente', 'en_picking', 'en_ruta'])
            ->count();
        
        // ========== 2. TOP PRODUCTOS POR STOCK (CORREGIDO) ==========
        $topProductosGeneral = DB::table('kardex as k1')
            ->join('productos as p', 'k1.producto_id', '=', 'p.id')
            ->whereIn('k1.id', function ($query) {
                $query->select(DB::raw('MAX(id)'))
                    ->from('kardex as k2')
                    ->groupBy('k2.producto_id', 'k2.sucursal_id');
            })
            ->select(
                'p.id as producto_id',
                'p.nombre as producto',
                DB::raw('ROUND(SUM(k1.stock_nuevo), 0) as stock_total') // ✅ SIN CAST
            )
            ->groupBy('p.id', 'p.nombre')
            ->orderByDesc('stock_total')
            ->limit(10)
            ->get()
            ->map(function ($item) {
                return [
                    'producto_id' => (int) $item->producto_id,
                    'producto' => $item->producto,
                    'stock_total' => (int) $item->stock_total,
                ];
            });
        
        // Datos por sucursal individual
        $productosPorSucursal = DB::table('kardex as k1')
            ->join('productos as p', 'k1.producto_id', '=', 'p.id')
            ->join('sucursales as s', 'k1.sucursal_id', '=', 's.id')
            ->whereIn('k1.id', function ($query) {
                $query->select(DB::raw('MAX(id)'))
                    ->from('kardex as k2')
                    ->groupBy('k2.producto_id', 'k2.sucursal_id');
            })
            ->select(
                's.id as sucursal_id',
                's.nombre as sucursal',
                'p.id as producto_id',
                'p.nombre as producto',
                DB::raw('ROUND(k1.stock_nuevo, 0) as stock_actual')
            )
            ->where('k1.stock_nuevo', '>', 0)
            ->orderBy('s.nombre')
            ->orderByDesc('stock_actual')
            ->get()
            ->groupBy('sucursal_id');
        
        // ========== 3. COMPRAS VS TRANSFERENCIAS ==========
        $comprasVsTransferencias = collect();
        for ($i = 5; $i >= 0; $i--) {
            $mesFecha = now()->subMonths($i);
            $nombreMes = $mesFecha->format('M Y');
            
            $comprasMes = Compra::whereYear('fecha_compra', $mesFecha->year)
                ->whereMonth('fecha_compra', $mesFecha->month)
                ->where('estado', '!=', 'cancelado')
                ->sum('total') ?? 0;
            
            $transferenciasMes = Transferencia::whereYear('created_at', $mesFecha->year)
                ->whereMonth('created_at', $mesFecha->month)
                ->whereIn('estado', ['recibido', 'en_ruta'])
                ->count() ?? 0;
            
            $comprasVsTransferencias->push([
                'mes' => $nombreMes,
                'tipo' => 'Compras',
                'monto' => $comprasMes,
            ]);
            
            $comprasVsTransferencias->push([
                'mes' => $nombreMes,
                'tipo' => 'Transferencias',
                'monto' => $transferenciasMes * 1000,
            ]);
        }
        
        // ========== 4. ALERTAS DE STOCK ==========
        $stockCritico = DB::table('kardex as k1')
            ->join('productos as p', 'k1.producto_id', '=', 'p.id')
            ->join('sucursales as s', 'k1.sucursal_id', '=', 's.id')
            ->whereIn('k1.id', function ($query) {
                $query->select(DB::raw('MAX(id)'))
                    ->from('kardex as k2')
                    ->groupBy('k2.producto_id', 'k2.sucursal_id');
            })
            ->whereColumn('k1.stock_nuevo', '<=', 'p.stock_minimo_alerta')
            ->where('k1.stock_nuevo', '>', 0)
            ->select(
                's.nombre as sucursal',
                'p.nombre as producto',
                DB::raw('ROUND(k1.stock_nuevo, 0) as stock_actual'),
                'p.stock_minimo_alerta'
            )
            ->get();
        
        $productosAgotados = DB::table('kardex as k1')
            ->join('productos as p', 'k1.producto_id', '=', 'p.id')
            ->join('sucursales as s', 'k1.sucursal_id', '=', 's.id')
            ->whereIn('k1.id', function ($query) {
                $query->select(DB::raw('MAX(id)'))
                    ->from('kardex as k2')
                    ->groupBy('k2.producto_id', 'k2.sucursal_id');
            })
            ->where('k1.stock_nuevo', 0)
            ->select(
                's.nombre as sucursal',
                'p.nombre as producto'
            )
            ->get();
        
        // ========== 5. TRANSFERENCIAS PENDIENTES ==========
        $transferenciasPendientes = Transferencia::with(['sucursalConStock', 'sucursalSinStock'])
            ->whereIn('estado', ['pendiente', 'en_picking', 'en_ruta'])
            ->get()
            ->map(function ($transferencia) {
                $totalUnidades = DB::table('transferencia_detalles')
                    ->where('transferencia_id', $transferencia->id)
                    ->sum('cantidad');
                
                return [
                    'codigo_transferencia' => $transferencia->codigo_transferencia,
                    'origen' => $transferencia->sucursalConStock->nombre ?? 'N/A',
                    'destino' => $transferencia->sucursalSinStock->nombre ?? 'N/A',
                    'estado' => $transferencia->estado,
                    'total_unidades' => $totalUnidades,
                    'created_at' => $transferencia->created_at ? $transferencia->created_at->toISOString() : null,
                    'fecha_requerida' => $transferencia->fecha_requerida ?? null,
                ];
            });
        
        // ========== 6. UNIDADES FÍSICAS ==========
        $unidadesFisicas = DB::table('unidad_fisicas as u')
            ->join('productos as p', 'u.producto_id', '=', 'p.id')
            ->join('lotes as l', 'u.lote_id', '=', 'l.id')
            ->join('compras as c', 'u.compra_id', '=', 'c.id')
            ->join('sucursales as s', 'c.sucursal_destino_id', '=', 's.id')
            ->where('p.es_vehiculo', 1)
            ->select(
                'u.nro_serie_chasis as vin',
                'p.nombre as modelo',
                'u.color_nombre as color',
                'u.estado_stock as estado',
                's.nombre as ubicacion_actual',
                'l.numero_lote'
            )
            ->orderByRaw("CASE u.estado_stock 
                WHEN 'disponible' THEN 1 
                WHEN 'separado' THEN 2 
                WHEN 'vendido' THEN 3 
                ELSE 4 END")
            ->orderByDesc('u.created_at')
            ->limit(10)
            ->get();
        
        // ========== 7. RESUMEN POR SUCURSAL ==========
        $resumenSucursales = Sucursal::where('esta_activo', 1)
            ->get()
            ->map(function ($sucursal) {
                $stockSucursal = DB::table('kardex as k1')
                    ->where('k1.sucursal_id', $sucursal->id)
                    ->whereIn('k1.id', function ($query) {
                        $query->select(DB::raw('MAX(id)'))
                            ->from('kardex as k2')
                            ->groupBy('k2.producto_id', 'k2.sucursal_id');
                    })
                    ->sum(DB::raw('ROUND(k1.stock_nuevo, 0)'));
                
                $transferenciasRecibidas = Transferencia::where('sucursal_sin_stock_id', $sucursal->id)
                    ->where('estado', 'recibido')
                    ->count();
                
                $transferenciasEnviadas = Transferencia::where('sucursal_con_stock_id', $sucursal->id)
                    ->where('estado', 'recibido')
                    ->count();
                
                $solicitudesPendientes = Transferencia::where('sucursal_solicitante_id', $sucursal->id)
                    ->where('tipo_solicitud', 'SOLICITUD')
                    ->whereIn('estado', ['pendiente', 'en_picking'])
                    ->count();
                
                return [
                    'id' => (int) $sucursal->id,
                    'nombre' => $sucursal->nombre,
                    'stock_total' => (int) $stockSucursal,
                    'transferencias_recibidas' => (int) $transferenciasRecibidas,
                    'transferencias_enviadas' => (int) $transferenciasEnviadas,
                    'solicitudes_pendientes' => (int) $solicitudesPendientes,
                ];
            });
        
        // ========== 8. COMPRAS POR MES ==========
        $comprasPorMes = collect();
        for ($i = 1; $i <= 12; $i++) {
            $comprasMes = Compra::whereYear('fecha_compra', now()->year)
                ->whereMonth('fecha_compra', $i)
                ->where('estado', '!=', 'cancelado')
                ->sum('total') ?? 0;
            
            $comprasPorMes->push([
                'mes' => now()->month($i)->format('M'),
                'total' => (float) $comprasMes,
            ]);
        }
        
        return Inertia::render('dashboard', [
            'data' => [
                'sucursales' => $sucursales,
                'totalCompras' => $totalCompras,
                'totalProductos' => $totalProductos,
                'valorInventario' => $valorInventario,
                'totalUnidadesFisicas' => $totalUnidadesFisicas,
                'transferenciasActivas' => $transferenciasActivas,
                'topProductosGeneral' => $topProductosGeneral,
                'productosPorSucursal' => $productosPorSucursal,
                'comprasVsTransferencias' => $comprasVsTransferencias,
                'stockCritico' => $stockCritico,
                'productosAgotados' => $productosAgotados,
                'transferenciasPendientes' => $transferenciasPendientes,
                'unidadesFisicas' => $unidadesFisicas,
                'resumenSucursales' => $resumenSucursales,
                'comprasPorMes' => $comprasPorMes,
            ],
        ]);
    }
}