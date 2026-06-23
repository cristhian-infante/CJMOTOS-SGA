<?php

namespace App\Http\Controllers\Inventario;

use App\Http\Controllers\Controller;
use App\Models\Inventario\Ubicacion;
use Illuminate\Http\Request;
use App\Models\Compras\Compra;
use App\Models\Inventario\UnidadFisica;
use App\Models\Inventario\Producto;
use App\Models\Logistica\ContenedorLpn;
use App\Models\Logistica\LpnContenido;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;


class UbicacionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $ordenesPendientes = Compra::whereIn('estado', ['recibido', 'recibido_parcial'])
            ->with(['proveedor:id,razon_social', 'detalles_compra.producto'])
            ->get()
            ->filter(function($compra) {
                $totalRecibido = 0;
                $totalEmpaquetado = 0;
                
                foreach ($compra->detalles_compra as $detalle) {
                    if ($detalle->producto->es_vehiculo == 1) {
                        $unidadesRecibidas = UnidadFisica::where('compra_id', $compra->id)
                            ->where('producto_id', $detalle->producto_id)
                            ->whereIn('estado_stock', ['disponible', 'defectuoso'])
                            ->count();
                        
                        $unidadesEmpaquetadas = LpnContenido::whereHas('contenedorLpn', function($q) use ($compra) {
                                $q->where('sucursal_id', $compra->sucursal_destino_id);
                            })
                            ->where('producto_id', $detalle->producto_id)
                            ->whereNotNull('unidad_fisica_id')
                            ->count();
                        
                        $totalRecibido += $unidadesRecibidas;
                        $totalEmpaquetado += $unidadesEmpaquetadas;
                    } else {
                        // Para productos generales
                        $recibido = $detalle->cantidad_recibida;
                        $empaquetado = LpnContenido::whereHas('contenedorLpn', function($q) use ($compra) {
                                $q->where('sucursal_id', $compra->sucursal_destino_id);
                            })
                            ->where('producto_id', $detalle->producto_id)
                            ->whereNull('unidad_fisica_id')
                            ->sum('cantidad');
                        
                        $totalRecibido += $recibido;
                        $totalEmpaquetado += $empaquetado;
                    }
                }
                
                return $totalRecibido > $totalEmpaquetado;
            })
            ->map(function($compra) {
                $totalRecibido = 0;
                $totalEmpaquetado = 0;
                
                foreach ($compra->detalles_compra as $detalle) {
                    if ($detalle->producto->es_vehiculo == 1) {
                        $unidadesRecibidas = UnidadFisica::where('compra_id', $compra->id)
                            ->where('producto_id', $detalle->producto_id)
                            ->whereIn('estado_stock', ['disponible', 'defectuoso'])
                            ->count();
                        
                        $unidadesEmpaquetadas = LpnContenido::whereHas('contenedorLpn', function($q) use ($compra) {
                                $q->where('sucursal_id', $compra->sucursal_destino_id);
                            })
                            ->where('producto_id', $detalle->producto_id)
                            ->whereNotNull('unidad_fisica_id')
                            ->count();
                        
                        $totalRecibido += $unidadesRecibidas;
                        $totalEmpaquetado += $unidadesEmpaquetadas;
                    } else {
                        $recibido = $detalle->cantidad_recibida;
                        $empaquetado = LpnContenido::whereHas('contenedorLpn', function($q) use ($compra) {
                                $q->where('sucursal_id', $compra->sucursal_destino_id);
                            })
                            ->where('producto_id', $detalle->producto_id)
                            ->whereNull('unidad_fisica_id')
                            ->sum('cantidad');
                        
                        $totalRecibido += $recibido;
                        $totalEmpaquetado += $empaquetado;
                    }
                }
                
                return [
                    'id' => $compra->id,
                    'numero_orden' => $compra->numero_orden,
                    'proveedor' => $compra->proveedor,
                    'unidades_pendientes' => $totalRecibido - $totalEmpaquetado,
                ];
            })
            ->filter(fn($o) => $o['unidades_pendientes'] > 0)
            ->values();

        // LPN actual del usuario (si existe)
        $lpnActual = null;
        
        return Inertia::render('plataforma/almacen/UbicarProductos', [
            'ordenesPendientes' => $ordenesPendientes,
            'lpnActual' => $lpnActual,
            'ultimosEscaneos' => session('ultimos_escaneos', []),
        ]);
    }

    public function buscarLpn(Request $request)
    {
        $request->validate(['codigo_lpn' => 'required|string']);
        
        $lpn = ContenedorLpn::where('codigo_lpn', $request->codigo_lpn)
            ->with(['contenidos.producto'])
            ->first();
        
        if (!$lpn) {
            return response()->json([
                'success' => false,
                'message' => 'LPN no encontrado. Verifique el código.'
            ]);
        }
        
        return response()->json([
            'success' => true,
            'lpn' => [
                'id' => $lpn->id,
                'codigo_lpn' => $lpn->codigo_lpn,
                'estado' => $lpn->estado,
                'ubicacion' => $lpn->ubicacion,
                'contenidos' => $lpn->contenidos,
            ]
        ]);
    }
    public function buscarProducto(Request $request)
    {
        $request->validate([
            'codigo' => 'required|string',
            'lpn_id' => 'required|exists:contenedor_lpns,id',
        ]);
        
        $lpn = ContenedorLpn::find($request->lpn_id);
        $codigo = $request->codigo;
        
        // Buscar por VIN/chasis en unidades físicas
        $unidad = UnidadFisica::where('nro_serie_chasis', $codigo)
            ->with('producto', 'compra')
            ->first();
        
        if ($unidad) {
            // Verificar que la unidad pertenezca a la misma sucursal
            if ($unidad->compra->sucursal_destino_id != $lpn->sucursal_id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Este producto pertenece a otra sucursal'
                ]);
            }
            
            // Verificar si ya está empaquetado
            $yaEmpaquetado = LpnContenido::where('unidad_fisica_id', $unidad->id)->exists();
            if ($yaEmpaquetado) {
                return response()->json([
                    'success' => false,
                    'message' => 'Este vehículo ya fue ubicado en un LPN'
                ]);
            }
            
            return response()->json([
                'success' => true,
                'producto' => [
                    'producto_id' => $unidad->producto_id,
                    'unidad_fisica_id' => $unidad->id,
                    'nombre' => $unidad->producto->nombre,
                    'nro_serie_chasis' => $unidad->nro_serie_chasis,
                    'nro_motor' => $unidad->nro_motor,
                    'color' => $unidad->color_nombre,
                    'tipo' => 'vehiculo',
                ]
            ]);
        }
        
        // Buscar por SKU o código de barras en productos generales
        $producto = Producto::where('codigo_sku', $codigo)
            ->orWhere('codigo_barras', $codigo)
            ->first();
        
        if ($producto) {
            // Buscar compra con este producto pendiente
            $compra = Compra::where('sucursal_destino_id', $lpn->sucursal_id)
                ->whereIn('estado', ['recibido', 'recibido_parcial'])
                ->whereHas('detalles_compra', function($q) use ($producto) {
                    $q->where('producto_id', $producto->id)
                      ->whereRaw('cantidad_recibida > cantidad_empaquetada');
                })
                ->first();
            
            if (!$compra) {
                return response()->json([
                    'success' => false,
                    'message' => 'No hay unidades pendientes de este producto'
                ]);
            }
            
            $detalle = $compra->detalles_compra()->where('producto_id', $producto->id)->first();
            $empaquetado = LpnContenido::where('producto_id', $producto->id)->sum('cantidad');
            $pendiente = $detalle->cantidad_recibida - $empaquetado;
            
            return response()->json([
                'success' => true,
                'producto' => [
                    'producto_id' => $producto->id,
                    'nombre' => $producto->nombre,
                    'codigo_sku' => $producto->codigo_sku,
                    'cantidad' => 1,
                    'pendiente' => $pendiente,
                    'tipo' => 'producto',
                ]
            ]);
        }
        
        return response()->json([
            'success' => false,
            'message' => 'Producto no encontrado'
        ]);
    }

    public function confirmarUbicacion(Request $request)
    {
        $request->validate([
            'lpn_id' => 'required|exists:contenedor_lpns,id',
            'producto_id' => 'required|exists:productos,id',
            'unidad_fisica_id' => 'nullable|exists:unidad_fisicas,id',
            'cantidad' => 'required|integer|min:1',
        ]);
        
        DB::beginTransaction();
        
        try {
            $lpn = ContenedorLpn::find($request->lpn_id);
            
            if ($request->unidad_fisica_id) {
                // Vehículo individual
                LpnContenido::create([
                    'contenedor_lpn_id' => $lpn->id,
                    'producto_id' => $request->producto_id,
                    'unidad_fisica_id' => $request->unidad_fisica_id,
                    'cantidad' => 1,
                    'created_by' => Auth::id(),
                ]);
                
                // Actualizar estado de la unidad
                UnidadFisica::where('id', $request->unidad_fisica_id)
                    ->update(['estado_stock' => 'empaquetado']);
            } else {
                // Producto general
                $contenido = LpnContenido::firstOrNew([
                    'contenedor_lpn_id' => $lpn->id,
                    'producto_id' => $request->producto_id,
                    'unidad_fisica_id' => null,
                ]);
                $contenido->cantidad = ($contenido->cantidad ?? 0) + $request->cantidad;
                $contenido->created_by = $contenido->created_by ?? Auth::id();
                $contenido->updated_by = Auth::id();
                $contenido->save();
            }
            
            // Actualizar estado del LPN
            if ($lpn->estado === 'VACIO') {
                $lpn->update(['estado' => 'CON_STOCK']);
            }
            
            // Registrar en sesión para mostrar en UI
            $ultimos = session('ultimos_escaneos', []);
            array_unshift($ultimos, [
                'codigo' => $request->unidad_fisica_id ? 'VIN: ' . $request->unidad_fisica_id : 'SKU: ' . $request->producto_id,
                'producto' => Producto::find($request->producto_id)->nombre,
                'fecha' => now()->format('H:i:s'),
            ]);
            session(['ultimos_escaneos' => array_slice($ultimos, 0, 10)]);
            
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Producto ubicado correctamente'
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }
    
    public function generarEtiquetas(Request $request, $ordenId)
    {
        $compra = Compra::findOrFail($ordenId);
        
        // Generar PDF con etiquetas
        // ... lógica para generar etiquetas individuales por producto
        
        return response()->json([
            'success' => true,
            'cantidad' => 0, // Total de etiquetas generadas
            'pdf_url' => route('almacen.descargar-etiquetas', $ordenId),
        ]);
    }
}