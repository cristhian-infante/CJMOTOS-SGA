<?php

namespace App\Http\Controllers\Logistica;

use App\Http\Controllers\Controller;
use App\Models\Logistica\ContenedorLpn;
use App\Models\Logistica\LpnContenido;
use App\Models\Inventario\Producto;
use App\Models\Inventario\Lote;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Facades\Log;

class LpnContenidoController extends Controller
{
    /**
     * Muestra la página de asignación
     */
    public function index()
    {
        return Inertia::render('plataforma/logistica/Asignacion/index');
    }

    /**
     * AJAX: Buscar LPN/CTN por código
     */
    public function buscarLpn($codigo)
    {
        $lpn = ContenedorLpn::with('ubicacion')
            ->where('codigo_lpn', $codigo)
            ->first();

        if (!$lpn) {
            return response()->json([
                'success' => false,
                'message' => 'LPN/CTN no encontrado'
            ]);
        }

        return response()->json([
            'success' => true,
            'lpn' => [
                'id' => $lpn->id,
                'codigo_lpn' => $lpn->codigo_lpn,
                'tipo_lpn' => $lpn->tipo_lpn,
                'estado' => $lpn->estado,
                'ubicacion' => $lpn->ubicacion ? [
                    'codigo_barras' => $lpn->ubicacion->codigo_barras
                ] : null,
            ]
        ]);
    }

    /**
     * AJAX: Buscar Producto por SKU o código de barras
     */
    public function buscarProducto($codigo)
    {
        $producto = Producto::with(['categoria', 'marca'])
            ->where('codigo_sku', $codigo)
            ->orWhere('codigo_barras', $codigo)
            ->first();

        if (!$producto) {
            return response()->json([
                'success' => false,
                'message' => 'Producto no encontrado'
            ]);
        }

        return response()->json([
            'success' => true,
            'producto' => [
                'id' => $producto->id,
                'codigo_sku' => $producto->codigo_sku,
                'codigo_barras' => $producto->codigo_barras,
                'nombre' => $producto->nombre,
                'es_vehiculo' => (bool) $producto->es_vehiculo,
                'maneja_lote' => (bool) $producto->maneja_lote,
                'categoria' => $producto->categoria ? ['nombre' => $producto->categoria->nombre] : null,
                'marca' => $producto->marca ? ['nombre' => $producto->marca->nombre] : null,
            ]
        ]);
    }

    /**
     * AJAX: Buscar lotes disponibles de un producto
     */
    public function buscarLotesDisponibles($productoId)
    {
        $producto = Producto::findOrFail($productoId);

        if (!$producto->maneja_lote) {
            return response()->json([
                'success' => true,
                'lotes' => []
            ]);
        }

        // Obtener lotes que tienen stock disponible según kardex
        $lotes = Lote::where('producto_id', $productoId)
            ->where(function ($query) {
                $query->whereNull('fecha_vencimiento')
                    ->orWhere('fecha_vencimiento', '>', now());
            })
            ->get()
            ->map(function ($lote) {
                // Calcular stock disponible sumando entradas y salidas del kardex
                $kardexMovimientos = DB::table('kardex')
                    ->where('lote_id', $lote->id)
                    ->orderBy('id', 'asc')
                    ->get();

                $stockActual = 0;
                foreach ($kardexMovimientos as $mov) {
                    if ($mov->tipo_movimiento === 'ENTRADA_COMPRA' || 
                        $mov->tipo_movimiento === 'TRANSFERENCIA_ENTRADA') {
                        $stockActual += $mov->cantidad;
                    } else {
                        $stockActual -= abs($mov->cantidad);
                    }
                }

                return [
                    'id' => $lote->id,
                    'numero_lote' => $lote->numero_lote,
                    'stock_disponible' => max(0, $stockActual),
                ];
            })
            ->filter(function ($lote) {
                return $lote['stock_disponible'] > 0;
            })
            ->values();

        return response()->json([
            'success' => true,
            'lotes' => $lotes
        ]);
    }

    /**
     * POST: Asignar producto a LPN/CTN
     */
    public function asignar(Request $request)
    {
        $request->validate([
            'lpn_id' => 'required|exists:contenedor_lpns,id',
            'producto_id' => 'required|exists:productos,id',
            'lote_id' => 'nullable|exists:lotes,id',
            'cantidad' => 'required|integer|min:1',
        ]);

        $lpn = ContenedorLpn::findOrFail($request->lpn_id);
        $producto = Producto::findOrFail($request->producto_id);

        // Validar: si es vehículo, la cantidad debe ser 1
        if ($producto->es_vehiculo && $request->cantidad != 1) {
            return redirect()->back()->withErrors([
                'cantidad' => 'Los vehículos solo pueden asignarse de 1 unidad por LPN/CTN'
            ]);
        }

        // Validar: el LPN debe estar disponible
        if (!in_array($lpn->estado, ['VACIO', 'CON_STOCK'])) {
            return redirect()->back()->withErrors([
                'lpn' => 'El LPN/CTN no está disponible para asignación'
            ]);
        }

        try {
            DB::beginTransaction();

            // Verificar si ya existe contenido para este LPN y producto/lote
            $existingContent = LpnContenido::where('contenedor_lpn_id', $request->lpn_id)
                ->where('producto_id', $request->producto_id)
                ->when($request->lote_id, function ($query) use ($request) {
                    return $query->where('lote_id', $request->lote_id);
                })
                ->first();

            if ($existingContent) {
                // Actualizar cantidad existente
                $existingContent->update([
                    'cantidad' => $existingContent->cantidad + $request->cantidad,
                    'updated_by' => Auth::id(),
                ]);
            } else {
                // Crear nuevo registro
                LpnContenido::create([
                    'contenedor_lpn_id' => $request->lpn_id,
                    'producto_id' => $request->producto_id,
                    'lote_id' => $request->lote_id,
                    'cantidad' => $request->cantidad,
                    'created_by' => Auth::id(),
                    'updated_by' => Auth::id(),
                ]);
            }

            // Actualizar estado del LPN si estaba vacío
            if ($lpn->estado === 'VACIO') {
                $lpn->update(['estado' => 'CON_STOCK']);
            }

            // Registrar en Kardex
            $this->registrarKardex($lpn, $producto, $request);

            DB::commit();

            return redirect()->back()->with('success', 'Asignación realizada con éxito');

        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Error en asignación LPN: ' . $e->getMessage());
            return redirect()->back()->withErrors([
                'error' => 'Error al realizar la asignación: ' . $e->getMessage()
            ]);
        }
    }

    /**
     * Registrar movimiento en Kardex
     */
    private function registrarKardex($lpn, $producto, $request)
    {
        $sucursalId = $lpn->sucursal_id;

        // Obtener stock anterior del producto en esta sucursal/lote
        $stockAnterior = DB::table('kardex')
            ->where('producto_id', $producto->id)
            ->where('sucursal_id', $sucursalId)
            ->when($request->lote_id, function ($query) use ($request) {
                return $query->where('lote_id', $request->lote_id);
            })
            ->orderBy('id', 'desc')
            ->value('stock_nuevo') ?? 0;

        $stockNuevo = $stockAnterior + $request->cantidad;

        // Obtener costo unitario del producto
        $costoUnitario = $this->getCostoUnitario($producto, $request->lote_id);

        DB::table('kardex')->insert([
            'producto_id' => $producto->id,
            'sucursal_id' => $sucursalId,
            'lote_id' => $request->lote_id,
            'unidad_fisica_id' => null,
            'costo_unitario' => $costoUnitario,
            'precio_operacion' => 0,
            'valor_total_movimiento' => $costoUnitario * $request->cantidad,
            'tipo_movimiento' => 'ENTRADA_COMPRA',
            'cantidad' => $request->cantidad,
            'stock_anterior' => $stockAnterior,
            'stock_nuevo' => $stockNuevo,
            'fecha_movimiento' => now(),
            'referencia_type' => 'App\\Models\\Logistica\\LpnContenido',
            'referencia_id' => null,
            'created_by' => Auth::id(),
            'created_at' => now(),
        ]);
    }

    /**
     * Obtener costo unitario del producto
     */
    private function getCostoUnitario($producto, $loteId = null)
    {
        if ($loteId) {
            $lote = Lote::find($loteId);
            if ($lote) {
                return $lote->precio_compra_unitario;
            }
        }

        // Si no tiene lote, obtener del último movimiento en kardex
        $ultimoCosto = DB::table('kardex')
            ->where('producto_id', $producto->id)
            ->orderBy('id', 'desc')
            ->value('costo_unitario');

        return $ultimoCosto ?? 0;
    }
    public function datosIniciales()
{
    $sucursalId = auth()->user()->sucursal_id;
    
    // Verificar en logs
    \Log::info('Usuario sucursal_id: ' . $sucursalId);
    
    $lpns = ContenedorLpn::where('sucursal_id', $sucursalId)
        ->whereIn('estado', ['VACIO', 'CON_STOCK'])
        ->get();
    
    \Log::info('LPNs encontrados: ' . $lpns->count());
    \Log::info('LPNs: ' . $lpns->pluck('codigo_lpn'));
    
    $productos = Producto::where('esta_activo', 1)
        ->select('id', 'codigo_sku', 'codigo_barras', 'nombre', 'es_vehiculo')
        ->get();
    
    return response()->json([
        'lpns' => $lpns,
        'productos' => $productos,
    ]);
}
}