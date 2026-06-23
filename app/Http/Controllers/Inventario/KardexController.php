<?php

namespace App\Http\Controllers\Inventario;

use App\Http\Controllers\Controller;
use App\Models\Inventario\Kardex;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Inventario\Producto;
use App\Models\General\Sucursal;

class KardexController extends Controller
{
    public function index(Request $request)
    {
        $filters = [
            'producto_id' => $request->get('producto_id'),
            'sucursal_id' => $request->get('sucursal_id'),
            'fecha_desde' => $request->get('fecha_desde'),
            'fecha_hasta' => $request->get('fecha_hasta'),
            'search' => $request->get('search'),
        ];

        $kardexQuery = Kardex::with([
            'producto',
            'sucursal',
            'lote',
            'unidad_fisica',
            'creado_por'
        ]);

        if (!empty($filters['producto_id'])) {
            $kardexQuery->where('producto_id', $filters['producto_id']);
        }

        if (!empty($filters['sucursal_id'])) {
            $kardexQuery->where('sucursal_id', $filters['sucursal_id']);
        }

        if (!empty($filters['fecha_desde'])) {
            $kardexQuery->whereDate('fecha_movimiento', '>=', $filters['fecha_desde']);
        }

        if (!empty($filters['fecha_hasta'])) {
            $kardexQuery->whereDate('fecha_movimiento', '<=', $filters['fecha_hasta']);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $kardexQuery->where(function ($query) use ($search) {
                $query->whereHas('producto', function ($q) use ($search) {
                    $q->where('nombre', 'LIKE', "%{$search}%")
                      ->orWhere('codigo_sku', 'LIKE', "%{$search}%");
                })->orWhereHas('lote', function ($q) use ($search) {
                    $q->where('numero_lote', 'LIKE', "%{$search}%");
                })->orWhereHas('unidad_fisica', function ($q) use ($search) {
                    $q->where('nro_serie_chasis', 'LIKE', "%{$search}%");
                })->orWhere('referencia_id', 'LIKE', "%{$search}%");
            });
        }

        $perPage = $request->get('per_page', 15);
        $kardex = $kardexQuery
            ->orderBy('fecha_movimiento', 'desc')
            ->orderBy('id', 'desc')
            ->paginate($perPage)
            ->withQueryString();

        // ✅ TRANSFORMACIÓN CORREGIDA
        
        $kardex->getCollection()->transform(function ($item) {
            return [
                'id' => $item->id,
                'producto_id' => $item->producto_id,
                'producto_nombre' => $item->producto->nombre ?? 'N/A',
                'sucursal_id' => $item->sucursal_id,
                'sucursal_nombre' => $item->sucursal->nombre ?? 'N/A',
                'lote_id' => $item->lote_id,
                'lote_numero' => $item->lote->numero_lote ?? null,
                'unidad_fisica_id' => $item->unidad_fisica_id,
                'vin' => $item->unidad_fisica->nro_serie_chasis ?? null,
                'costo_unitario' => (float)$item->costo_unitario,
                'precio_operacion' =>(float) $item->precio_operacion,
                'tipo_movimiento' => $item->tipo_movimiento,
                'cantidad' => (float)$item->cantidad,
                'stock_anterior' => (float)$item->stock_anterior,
                'stock_nuevo' => (float)$item->stock_nuevo,
                'fecha_movimiento' => $item->fecha_movimiento,
                'documento_tipo' => $this->getDocumentoTipo($item->referencia_type),
                'documento_numero' => $item->referencia_id,
                'usuario' => $item->creado_por ? $item->creado_por->nombres . ' ' . $item->creado_por->apellidos : 'Sistema',
            ];
        });

        $stats = $this->calculateStats($kardexQuery, $filters);
        $productos = Producto::where('esta_activo', 1)->orderBy('nombre')->get(['id', 'nombre', 'codigo_sku']);
        $sucursales = Sucursal::where('esta_activo', 1)->orderBy('nombre')->get(['id', 'nombre']);

        //return response()->json([$sucursales, $productos, $kardex, $stats]);
        return Inertia::render('plataforma/inventario/kardex/index', [
            'sucursales' => $sucursales,
            'productos' => $productos,
            'kardex' => $kardex,
            'stats' => $stats,
        ]);
    }

    private function calculateStats($query, array $filters)
    {
        $statsQuery = clone $query;
        $statsQuery->getQuery()->orders = null;
        $movimientos = $statsQuery->get();
        
        // ✅ Calcular entradas correctamente (solo ENTRADA_COMPRA)
        $totalEntradas = $movimientos->where('tipo_movimiento', 'ENTRADA_COMPRA')->sum('cantidad');
        
        // ✅ Calcular salidas correctamente (TRANSFERENCIA_SALIDA)
        $totalSalidas = $movimientos->where('tipo_movimiento', 'TRANSFERENCIA_SALIDA')->sum(function($item) { 
            return abs($item->cantidad); 
        });
        
        // ✅ Stock actual = entradas - salidas
        $stockActual = $totalEntradas - $totalSalidas;
        
        // ✅ Valor del inventario (último stock por producto)
        $valorInventario = 0;
        $productosProcesados = [];
        
        // Ordenar por fecha descendente para obtener el último estado
        $movimientosOrdenados = $movimientos->sortByDesc('fecha_movimiento');
        
        foreach ($movimientosOrdenados as $mov) {
            if (!in_array($mov->producto_id, $productosProcesados) && $mov->stock_nuevo > 0) {
                $productosProcesados[] = $mov->producto_id;
                $valorInventario += $mov->stock_nuevo * $mov->costo_unitario;
            }
        }
        
        return [
            'stock_actual' => (float) $stockActual,
            'total_entradas' => (float) $totalEntradas,  // ✅ Esto debe ser 1006
            'total_salidas' => (float) $totalSalidas,    // ✅ Esto debe ser 5
            'total_movimientos' => $movimientos->count(),
            'valor_inventario' => (float) $valorInventario,
        ];
    }

    private function getDocumentoTipo(?string $referenciaType): string
    {
        if (!$referenciaType) return 'SISTEMA';
        
        $mapping = [
            'App\\Models\\Compras\\Compra' => 'COMPRA',
            'App\\Models\\Ventas\\Venta' => 'VENTA',
            'App\\Models\\Logistica\\Transferencia' => 'TRANSFERENCIA',
            'App\\Models\\Inventario\\AjusteStock' => 'AJUSTE',
        ];
        
        return $mapping[$referenciaType] ?? 'OTRO';
    }
}