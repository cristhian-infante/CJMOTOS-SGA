<?php

namespace App\Http\Controllers\Logistica;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use App\Models\Logistica\ContenedorLpn;
use App\Models\Logistica\LpnContenido;
use App\Models\Logistica\LpnTrazabilidad;
use App\Models\Inventario\Ubicacion;
use App\Models\Inventario\Producto;
use App\Models\Inventario\Lote;
use App\Models\General\Sucursal;

class FuncionesLPNController extends Controller
{
    /**
     * Vista para ubicar un LPN en una ubicación física
     */
    public function ubicarLPN()
    {
        $sucursalId = auth()->user()->sucursal_id;
        
        $ubicaciones = Ubicacion::where('sucursal_id', $sucursalId)
            ->select('id', 'codigo_barras', 'pasillo', 'rack', 'nivel', 'estado', 'tipo_almacenamiento')
            ->orderBy('pasillo')
            ->orderBy('rack')
            ->orderBy('nivel')
            ->get();

        return Inertia::render('plataforma/logistica/FuncionesLPN/ubicar-lpn', [
            'ubicaciones' => $ubicaciones,
            'lpn' => null,
        ]);
    }

    /**
     * Vista para extraer productos de un LPN
     */
    public function extraerLPN()
    {
        $sucursalId = auth()->user()->sucursal_id;
        
        $ubicaciones = Ubicacion::where('sucursal_id', $sucursalId)
            ->select('id', 'codigo_barras', 'pasillo', 'rack', 'nivel', 'estado', 'tipo_almacenamiento')
            ->orderBy('pasillo')
            ->orderBy('rack')
            ->orderBy('nivel')
            ->get();

        return Inertia::render('plataforma/logistica/FuncionesLPN/extraer-lpn', [
            'ubicaciones' => $ubicaciones,
            'lpn' => null,
        ]);
    }

    /**
     * Vista para dividir un LPN en múltiples unidades
     */
    public function dividirLPN()
    {
        return Inertia::render('plataforma/logistica/FuncionesLPN/dividir-lpn', [
            'lpn' => null,
        ]);
    }

    /**
     * API: Obtener información de un LPN por su código
     */
    public function getLpnInfo($codigo)
    {
        try {
            $lpn = ContenedorLpn::with([
                'sucursal:id,nombre,codigo',
                'ubicacion:id,codigo_barras,pasillo,rack,nivel,estado',
                'contenidos' => function($query) {
                    $query->with([
                        'producto:id,nombre,codigo_sku,categoria_id,marca_id,unidad_medida',
                        'lote:id,numero_lote,fecha_vencimiento',
                        'unidadFisica:id,nro_serie_chasis,nro_motor,color_nombre'
                    ]);
                }
            ])
            ->where('codigo_lpn', strtoupper(trim($codigo)))
            ->first();
            
            if (!$lpn) {
                return response()->json([
                    'success' => false,
                    'message' => 'LPN no encontrado. Verifica el código e intenta nuevamente.'
                ], 404);
            }

            $response = [
                'id' => $lpn->id,
                'codigo_lpn' => $lpn->codigo_lpn,
                'sucursal_id' => $lpn->sucursal_id,
                'sucursal_nombre' => $lpn->sucursal->nombre ?? 'N/A',
                'ubicacion_id' => $lpn->ubicacion_id,
                'ubicacion_codigo' => $lpn->ubicacion->codigo_barras ?? 'No asignada',
                'ubicacion_actual' => $lpn->ubicacion ? [
                    'id' => $lpn->ubicacion->id,
                    'codigo_barras' => $lpn->ubicacion->codigo_barras,
                ] : null,
                'estado' => $lpn->estado,
                'tipo_lpn' => $lpn->tipo_lpn,
                'contenido' => $lpn->contenidos->map(function($item) {
                    return [
                        'id' => $item->id,
                        'producto_id' => $item->producto_id,
                        'producto_nombre' => $item->producto->nombre ?? 'N/A',
                        'producto_codigo_sku' => $item->producto->codigo_sku ?? 'N/A',
                        'cantidad' => $item->cantidad,
                        'cantidad_disponible' => $item->cantidad,
                        'lote_id' => $item->lote_id,
                        'lote_numero' => $item->lote->numero_lote ?? null,
                        'unidad_fisica_id' => $item->unidad_fisica_id,
                        'unidad_fisica_serie' => $item->unidadFisica->nro_serie_chasis ?? null,
                    ];
                }),
            ];

            return response()->json([
                'success' => true,
                'data' => $response
            ]);

        } catch (\Exception $e) {
            Log::error('Error al obtener información del LPN: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'codigo' => $codigo
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Error al consultar el LPN: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * API: Obtener ubicaciones disponibles por sucursal
     */
    public function getUbicacionesDisponibles(Request $request)
    {
        try {
            $sucursalId = $request->get('sucursal_id', auth()->user()->sucursal_id);
            $excludeUbicacionId = $request->get('exclude_ubicacion_id');
            
            $query = Ubicacion::where('sucursal_id', $sucursalId)
                ->where('estado', 'LIBRE')
                ->select('id', 'codigo_barras', 'pasillo', 'rack', 'nivel', 'tipo_almacenamiento');
            
            if ($excludeUbicacionId) {
                $query->where('id', '!=', $excludeUbicacionId);
            }
            
            $ubicaciones = $query->orderBy('pasillo')
                ->orderBy('rack')
                ->orderBy('nivel')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $ubicaciones
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Procesar la ubicación de un LPN
     */
    public function storeUbicar(Request $request)
    {
        $request->validate([
            'lpn_id' => 'required|exists:contenedor_lpns,id',
            'ubicacion_id' => 'required|exists:ubicaciones,id',
        ]);

        try {
            DB::beginTransaction();

            $lpn = ContenedorLpn::findOrFail($request->lpn_id);
            $ubicacion = Ubicacion::findOrFail($request->ubicacion_id);

            if ($ubicacion->estado !== 'LIBRE') {
                return redirect()->back()->withErrors([
                    'ubicacion_id' => 'La ubicación seleccionada no está disponible. Estado actual: ' . $ubicacion->estado
                ]);
            }

            if ($ubicacion->sucursal_id !== $lpn->sucursal_id) {
                return redirect()->back()->withErrors([
                    'ubicacion_id' => 'La ubicación debe pertenecer a la misma sucursal que el LPN'
                ]);
            }

            $ubicacionAnteriorId = $lpn->ubicacion_id;
            $ubicacionAnteriorCodigo = null;
            
            if ($ubicacionAnteriorId) {
                $ubicacionAnterior = Ubicacion::find($ubicacionAnteriorId);
                if ($ubicacionAnterior) {
                    $ubicacionAnteriorCodigo = $ubicacionAnterior->codigo_barras;
                    $ubicacionAnterior->update(['estado' => 'LIBRE']);
                }
            }

            $lpn->update([
                'ubicacion_id' => $ubicacion->id,
                'updated_by' => auth()->id()
            ]);

            $ubicacion->update(['estado' => 'OCUPADO']);

            LpnTrazabilidad::create([
                'contenedor_lpn_id' => $lpn->id,
                'sucursal_origen_id' => $lpn->sucursal_id,
                'sucursal_destino_id' => null,
                'transferencia_id' => null,
                'tipo_movimiento' => 'ASIGNACION_UBICACION',
                'estado_anterior' => $lpn->estado,
                'estado_nuevo' => $lpn->estado,
                'ubicacion_origen_id' => $ubicacionAnteriorId,
                'ubicacion_destino_id' => $ubicacion->id,
                'unidades_afectadas' => json_encode([
                    'lpn_codigo' => $lpn->codigo_lpn,
                    'ubicacion_anterior' => $ubicacionAnteriorCodigo,
                    'ubicacion_nueva' => $ubicacion->codigo_barras
                ]),
                'observaciones' => 'LPN ubicado manualmente desde la interfaz de ubicación',
                'created_by' => auth()->id(),
            ]);

            DB::commit();

            return redirect()->back()->with('success', sprintf(
                'LPN %s ubicado correctamente en %s',
                $lpn->codigo_lpn,
                $ubicacion->codigo_barras
            ));

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error al ubicar LPN: ' . $e->getMessage());
            return redirect()->back()->withErrors([
                'error' => 'Error al ubicar el LPN: ' . $e->getMessage()
            ]);
        }
    }

    /**
     * Procesar la extracción de productos de un LPN
     */
    public function storeExtraer(Request $request)
    {
        $request->validate([
            'lpn_origen_id' => 'required|exists:contenedor_lpns,id',
            'lpn_destino_id' => 'nullable|exists:contenedor_lpns,id',
            'extracciones' => 'required|array|min:1',
            'extracciones.*.producto_id' => 'required|exists:productos,id',
            'extracciones.*.cantidad' => 'required|integer|min:1',
            'extracciones.*.lote_id' => 'nullable|exists:lotes,id',
            'extracciones.*.unidad_fisica_id' => 'nullable|exists:unidad_fisicas,id',
        ]);

        try {
            DB::beginTransaction();

            $lpnOrigen = ContenedorLpn::with(['sucursal', 'ubicacion'])
                ->findOrFail($request->lpn_origen_id);

            // Verificar que el LPN origen tenga stock
            if ($lpnOrigen->estado !== 'CON_STOCK') {
                throw new \Exception('El LPN origen no tiene stock disponible para extraer');
            }

            // Calcular cantidad total a extraer
            $cantidadTotalExtraer = collect($request->extracciones)->sum('cantidad');
            $cantidadTotalDisponible = LpnContenido::where('contenedor_lpn_id', $lpnOrigen->id)->sum('cantidad');
            $esExtraccionTotal = $cantidadTotalExtraer == $cantidadTotalDisponible;

            // Para extracción parcial, verificar LPN destino
            if (!$esExtraccionTotal && !$request->lpn_destino_id) {
                throw new \Exception('Para extracción parcial, debe especificar un LPN destino');
            }

            $lpnDestino = null;
            if ($request->lpn_destino_id && !$esExtraccionTotal) {
                $lpnDestino = ContenedorLpn::find($request->lpn_destino_id);
                
                if (!$lpnDestino) {
                    throw new \Exception('LPN destino no encontrado');
                }
                
                // Verificar que el LPN destino esté vacío
                $contenidoDestino = LpnContenido::where('contenedor_lpn_id', $lpnDestino->id)->exists();
                if ($contenidoDestino) {
                    throw new \Exception('El LPN destino debe estar vacío para recibir productos');
                }
            }

            // Procesar cada extracción
            $productosExtraidos = [];
            
            foreach ($request->extracciones as $extraccion) {
                if ($extraccion['cantidad'] <= 0) continue;
                
                // Buscar el contenido en el LPN origen
                $contenidoOrigen = LpnContenido::where('contenedor_lpn_id', $lpnOrigen->id)
                    ->where('producto_id', $extraccion['producto_id'])
                    ->when($extraccion['lote_id'] ?? null, function($query, $loteId) {
                        return $query->where('lote_id', $loteId);
                    })
                    ->when($extraccion['unidad_fisica_id'] ?? null, function($query, $unidadId) {
                        return $query->where('unidad_fisica_id', $unidadId);
                    })
                    ->first();

                if (!$contenidoOrigen) {
                    throw new \Exception("Producto no encontrado en el LPN origen");
                }

                if ($extraccion['cantidad'] > $contenidoOrigen->cantidad) {
                    throw new \Exception(sprintf(
                        "No hay suficiente stock del producto. Solicitado: %d, Disponible: %d",
                        $extraccion['cantidad'],
                        $contenidoOrigen->cantidad
                    ));
                }

                // Reducir cantidad en LPN origen
                $contenidoOrigen->decrement('cantidad', $extraccion['cantidad']);
                
                // Guardar información para trazabilidad
                $productosExtraidos[] = [
                    'contenido' => $contenidoOrigen,
                    'cantidad' => $extraccion['cantidad'],
                    'producto_id' => $extraccion['producto_id'],
                    'lote_id' => $extraccion['lote_id'] ?? $contenidoOrigen->lote_id,
                    'unidad_fisica_id' => $extraccion['unidad_fisica_id'] ?? $contenidoOrigen->unidad_fisica_id,
                ];

                // Si el contenido se queda en 0, eliminarlo
                if ($contenidoOrigen->cantidad == 0) {
                    $contenidoOrigen->delete();
                }
            }

            // Verificar si el LPN origen se quedó sin contenido
            $contenidoRestante = LpnContenido::where('contenedor_lpn_id', $lpnOrigen->id)->exists();
            if (!$contenidoRestante) {
                $ubicacionOrigenId = $lpnOrigen->ubicacion_id;
                
                $lpnOrigen->update([
                    'estado' => 'VACIO',
                    'ubicacion_id' => null
                ]);
                
                // Liberar la ubicación del LPN origen
                if ($ubicacionOrigenId) {
                    Ubicacion::where('id', $ubicacionOrigenId)->update(['estado' => 'LIBRE']);
                }
            }

            // Si es extracción parcial, mover productos al LPN destino
            if ($lpnDestino && !$esExtraccionTotal) {
                foreach ($productosExtraidos as $producto) {
                    // Verificar si ya existe ese producto en el LPN destino
                    $contenidoDestino = LpnContenido::where('contenedor_lpn_id', $lpnDestino->id)
                        ->where('producto_id', $producto['producto_id'])
                        ->where('lote_id', $producto['lote_id'])
                        ->first();

                    if ($contenidoDestino) {
                        // Si ya existe, sumar cantidad
                        $contenidoDestino->increment('cantidad', $producto['cantidad']);
                    } else {
                        // Crear nuevo contenido
                        LpnContenido::create([
                            'contenedor_lpn_id' => $lpnDestino->id,
                            'producto_id' => $producto['producto_id'],
                            'compra_detalle_id' => $producto['contenido']->compra_detalle_id,
                            'lote_id' => $producto['lote_id'],
                            'unidad_fisica_id' => $producto['unidad_fisica_id'],
                            'cantidad' => $producto['cantidad'],
                            'created_by' => auth()->id(),
                        ]);
                    }
                }

                // Actualizar estado del LPN destino
                $lpnDestino->update([
                    'estado' => 'CON_STOCK',
                    'updated_by' => auth()->id(),
                ]);
            }

            // Registrar trazabilidad
            $this->registrarTrazabilidadExtraccion($lpnOrigen, $lpnDestino, $productosExtraidos, $esExtraccionTotal);

            DB::commit();

            $mensaje = $esExtraccionTotal 
                ? sprintf('Extracción TOTAL completada. El LPN %s quedó vacío.', $lpnOrigen->codigo_lpn)
                : sprintf('Extracción PARCIAL completada. Se movieron %d unidades al LPN %s', 
                    $cantidadTotalExtraer, 
                    $lpnDestino->codigo_lpn
                );

            return redirect()->back()->with('success', $mensaje);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error al extraer productos del LPN: ' . $e->getMessage());
            return redirect()->back()->withErrors([
                'error' => 'Error al extraer productos: ' . $e->getMessage()
            ]);
        }
    }

    private function registrarTrazabilidadExtraccion($lpnOrigen, $lpnDestino, $productosExtraidos, $esExtraccionTotal)
{
    // Trazabilidad para el LPN origen
    LpnTrazabilidad::create([
        'contenedor_lpn_id' => $lpnOrigen->id,
        'sucursal_origen_id' => $lpnOrigen->sucursal_id,
        'sucursal_destino_id' => $lpnDestino ? $lpnDestino->sucursal_id : null,
        'transferencia_id' => null,
        'tipo_movimiento' => $esExtraccionTotal ? 'VACIADO_TOTAL' : 'VACIADO_PARCIAL',
        'estado_anterior' => 'CON_STOCK',
        'estado_nuevo' => $lpnOrigen->estado,
        'ubicacion_origen_id' => $lpnOrigen->ubicacion_id,
        'ubicacion_destino_id' => $lpnDestino ? $lpnDestino->ubicacion_id : null,
        'unidades_afectadas' => json_encode([
            'productos_extraidos' => $productosExtraidos,
            'lpn_destino' => $lpnDestino ? $lpnDestino->codigo_lpn : null,
            'cantidad_total' => collect($productosExtraidos)->sum('cantidad'),
        ]),
        'observaciones' => $esExtraccionTotal 
            ? 'Extracción total del LPN' 
            : 'Extracción parcial hacia otro LPN',
        'created_by' => auth()->id(),
    ]);

    // Trazabilidad para el LPN destino (si existe)
    if ($lpnDestino) {
        LpnTrazabilidad::create([
            'contenedor_lpn_id' => $lpnDestino->id,
            'sucursal_origen_id' => null,
            'sucursal_destino_id' => $lpnDestino->sucursal_id,
            'transferencia_id' => null,
            'tipo_movimiento' => 'RECEPCION_PARCIAL',
            'estado_anterior' => 'VACIO',
            'estado_nuevo' => 'CON_STOCK',
            'ubicacion_origen_id' => null,
            'ubicacion_destino_id' => $lpnDestino->ubicacion_id,
            'unidades_afectadas' => json_encode([
                'lpn_origen' => $lpnOrigen->codigo_lpn,
                'productos_recibidos' => $productosExtraidos,
            ]),
            'observaciones' => 'Recepción de productos desde extracción parcial',
            'created_by' => auth()->id(),
        ]);
    }
}

    /**
     * Procesar la división de un LPN en múltiples unidades
     */
    public function storeDividir(Request $request)
    {
        $request->validate([
            'lpn_origen_id' => 'required|exists:contenedor_lpns,id',
            'lpn_destino_id' => 'required|exists:contenedor_lpns,id',
            'divisiones' => 'required|array|min:1',
            'divisiones.*.producto_id' => 'required|exists:productos,id',
            'divisiones.*.cantidad' => 'required|integer|min:1',
            'divisiones.*.lote_id' => 'nullable|exists:lotes,id',
            'divisiones.*.unidad_fisica_id' => 'nullable|exists:unidad_fisicas,id',
        ]);

        try {
            DB::beginTransaction();

            $usuario = auth()->user();
            $sucursalUsuarioId = $usuario->sucursal_id;

            // Obtener LPNs con sus relaciones necesarias
            $lpnOrigen = ContenedorLpn::with(['sucursal', 'ubicacion', 'contenidos'])
                ->findOrFail($request->lpn_origen_id);
            
            $lpnDestino = ContenedorLpn::with(['sucursal', 'ubicacion'])
                ->findOrFail($request->lpn_destino_id);

            // ========== VALIDACIONES DE SEGURIDAD ==========
            
            // 1. Validar que el LPN origen tenga stock
            if ($lpnOrigen->estado !== 'CON_STOCK') {
                throw new \Exception("El LPN origen está en estado '{$lpnOrigen->estado}' y no tiene stock disponible para dividir");
            }

            // 2. Validar que el LPN origen tenga contenido
            if ($lpnOrigen->contenidos->isEmpty()) {
                throw new \Exception('El LPN origen no contiene productos para dividir');
            }

            // 3. Validar que ambos LPNs pertenezcan a la misma sucursal del usuario
            if ($lpnOrigen->sucursal_id !== $sucursalUsuarioId) {
                throw new \Exception("El LPN origen pertenece a la sucursal '{$lpnOrigen->sucursal->nombre}'. Solo puedes dividir LPNs de tu sucursal actual.");
            }

            if ($lpnDestino->sucursal_id !== $sucursalUsuarioId) {
                throw new \Exception("El LPN destino pertenece a la sucursal '{$lpnDestino->sucursal->nombre}'. Debe ser de la misma sucursal que el LPN origen.");
            }

            // 4. Validar que el LPN origen y destino sean diferentes
            if ($lpnOrigen->id === $lpnDestino->id) {
                throw new \Exception('El LPN origen y destino no pueden ser el mismo');
            }

            // 5. Validar que el LPN destino esté vacío
            $contenidoDestino = LpnContenido::where('contenedor_lpn_id', $lpnDestino->id)->exists();
            if ($contenidoDestino) {
                throw new \Exception("El LPN destino '{$lpnDestino->codigo_lpn}' no está vacío. Solo puedes dividir hacia un LPN vacío.");
            }

            // 6. Validar que el LPN destino no esté en tránsito o despachado
            if (in_array($lpnDestino->estado, ['EN_TRANSITO', 'DESPACHADO'])) {
                throw new \Exception("El LPN destino está en estado '{$lpnDestino->estado}' y no puede recibir productos");
            }

            // ========== VALIDACIONES DE CANTIDADES ==========
            
            // Verificar que no se intente dividir más de lo disponible
            $cantidadTotalADividir = collect($request->divisiones)->sum('cantidad');
            $cantidadTotalDisponible = $lpnOrigen->contenidos->sum('cantidad');
            
            if ($cantidadTotalADividir <= 0) {
                throw new \Exception('Debe seleccionar al menos un producto para dividir');
            }
            
            if ($cantidadTotalADividir > $cantidadTotalDisponible) {
                throw new \Exception("No se puede dividir {$cantidadTotalADividir} unidades. Solo hay {$cantidadTotalDisponible} unidades disponibles en el LPN origen.");
            }

            // Validar cantidades por producto
            $productosValidados = [];
            
            foreach ($request->divisiones as $division) {
                if ($division['cantidad'] <= 0) continue;
                
                // Buscar el contenido en el LPN origen (considerando lote y unidad física)
                $contenidoOrigen = $lpnOrigen->contenidos
                    ->where('producto_id', $division['producto_id'])
                    ->when($division['lote_id'] ?? null, function($collection, $loteId) {
                        return $collection->where('lote_id', $loteId);
                    })
                    ->when($division['unidad_fisica_id'] ?? null, function($collection, $unidadId) {
                        return $collection->where('unidad_fisica_id', $unidadId);
                    })
                    ->first();
                
                if (!$contenidoOrigen) {
                    $producto = \App\Models\Inventario\Producto::find($division['producto_id']);
                    throw new \Exception("El producto '{$producto->nombre}' no se encuentra en el LPN origen");
                }
                
                if ($division['cantidad'] > $contenidoOrigen->cantidad) {
                    $producto = \App\Models\Inventario\Producto::find($division['producto_id']);
                    throw new \Exception("No hay suficiente stock del producto '{$producto->nombre}'. Solicitado: {$division['cantidad']}, Disponible: {$contenidoOrigen->cantidad}");
                }
                
                $productosValidados[] = [
                    'contenido_origen' => $contenidoOrigen,
                    'producto_id' => $division['producto_id'],
                    'cantidad' => $division['cantidad'],
                    'lote_id' => $division['lote_id'] ?? $contenidoOrigen->lote_id,
                    'unidad_fisica_id' => $division['unidad_fisica_id'] ?? $contenidoOrigen->unidad_fisica_id,
                ];
            }

            // ========== PROCESAR LA DIVISIÓN ==========
            
            $productosMovidos = [];
            
            foreach ($productosValidados as $item) {
                $contenidoOrigen = $item['contenido_origen'];
                
                // Reducir cantidad en LPN origen
                $contenidoOrigen->decrement('cantidad', $item['cantidad']);
                
                // Registrar para trazabilidad
                $productosMovidos[] = [
                    'producto_id' => $item['producto_id'],
                    'cantidad' => $item['cantidad'],
                    'lote_id' => $item['lote_id'],
                    'unidad_fisica_id' => $item['unidad_fisica_id'],
                    'contenido_origen_id' => $contenidoOrigen->id,
                    'compra_detalle_id' => $contenidoOrigen->compra_detalle_id,
                ];
                
                // Eliminar el registro si se quedó en 0
                if ($contenidoOrigen->cantidad == 0) {
                    $contenidoOrigen->delete();
                }
            }
            
            // Agregar productos al LPN destino
            foreach ($productosMovidos as $producto) {
                // Buscar si ya existe el mismo producto/lote en el LPN destino
                $contenidoDestinoItem = LpnContenido::where('contenedor_lpn_id', $lpnDestino->id)
                    ->where('producto_id', $producto['producto_id'])
                    ->where('lote_id', $producto['lote_id'])
                    ->first();
                
                if ($contenidoDestinoItem) {
                    // Si existe, incrementar cantidad
                    $contenidoDestinoItem->increment('cantidad', $producto['cantidad']);
                    $contenidoDestinoItem->update([
                        'updated_by' => auth()->id(),
                    ]);
                } else {
                    // Crear nuevo registro
                    LpnContenido::create([
                        'contenedor_lpn_id' => $lpnDestino->id,
                        'producto_id' => $producto['producto_id'],
                        'compra_detalle_id' => $producto['compra_detalle_id'],
                        'lote_id' => $producto['lote_id'],
                        'unidad_fisica_id' => $producto['unidad_fisica_id'],
                        'cantidad' => $producto['cantidad'],
                        'created_by' => auth()->id(),
                    ]);
                }
            }
            
            // ========== ACTUALIZAR ESTADOS ==========
            
            // Verificar si el LPN origen se quedó sin contenido
            $contenidoRestante = LpnContenido::where('contenedor_lpn_id', $lpnOrigen->id)->exists();
            $ubicacionOrigenId = $lpnOrigen->ubicacion_id;
            
            if (!$contenidoRestante) {
                // LPN origen queda vacío
                $lpnOrigen->update([
                    'estado' => 'VACIO',
                    'ubicacion_id' => null,
                    'updated_by' => auth()->id(),
                ]);
                
                // Liberar la ubicación física
                if ($ubicacionOrigenId) {
                    Ubicacion::where('id', $ubicacionOrigenId)->update(['estado' => 'LIBRE']);
                }
            }
            
            // Actualizar estado del LPN destino a CON_STOCK
            $lpnDestino->update([
                'estado' => 'CON_STOCK',
                'updated_by' => auth()->id(),
            ]);
            
            // ========== REGISTRAR TRAZABILIDAD ==========
            
            $esDivisionTotal = $cantidadTotalADividir == $cantidadTotalDisponible;
            
            // Trazabilidad para el LPN origen
            // Usamos VACIADO_TOTAL o VACIADO_PARCIAL según corresponda
            $tipoMovimientoOrigen = $esDivisionTotal ? 'VACIADO_TOTAL' : 'VACIADO_PARCIAL';
            
            LpnTrazabilidad::create([
                'contenedor_lpn_id' => $lpnOrigen->id,
                'sucursal_origen_id' => $lpnOrigen->sucursal_id,
                'sucursal_destino_id' => $lpnDestino->sucursal_id,
                'transferencia_id' => null,
                'tipo_movimiento' => $tipoMovimientoOrigen,
                'estado_anterior' => 'CON_STOCK',
                'estado_nuevo' => $contenidoRestante ? 'CON_STOCK' : 'VACIO',
                'ubicacion_origen_id' => $ubicacionOrigenId,
                'ubicacion_destino_id' => $lpnDestino->ubicacion_id,
                'unidades_afectadas' => json_encode([
                    'operacion' => 'division',
                    'productos_movidos' => collect($productosMovidos)->map(function($item) {
                        return [
                            'producto_id' => $item['producto_id'],
                            'cantidad' => $item['cantidad'],
                            'lote_id' => $item['lote_id'],
                        ];
                    }),
                    'cantidad_total' => $cantidadTotalADividir,
                    'cantidad_disponible' => $cantidadTotalDisponible,
                    'lpn_destino' => $lpnDestino->codigo_lpn,
                    'lpn_origen' => $lpnOrigen->codigo_lpn,
                ]),
                'observaciones' => $esDivisionTotal 
                    ? "DIVISIÓN TOTAL: Se movieron TODAS las {$cantidadTotalADividir} unidades del LPN {$lpnOrigen->codigo_lpn} hacia {$lpnDestino->codigo_lpn}"
                    : "DIVISIÓN PARCIAL: Se movieron {$cantidadTotalADividir} de {$cantidadTotalDisponible} unidades del LPN {$lpnOrigen->codigo_lpn} hacia {$lpnDestino->codigo_lpn}",
                'created_by' => auth()->id(),
            ]);
            
            // Trazabilidad para el LPN destino
            LpnTrazabilidad::create([
                'contenedor_lpn_id' => $lpnDestino->id,
                'sucursal_origen_id' => $lpnOrigen->sucursal_id,
                'sucursal_destino_id' => $lpnDestino->sucursal_id,
                'transferencia_id' => null,
                'tipo_movimiento' => 'RECEPCION_PARCIAL',
                'estado_anterior' => 'VACIO',
                'estado_nuevo' => 'CON_STOCK',
                'ubicacion_origen_id' => null,
                'ubicacion_destino_id' => $lpnDestino->ubicacion_id,
                'unidades_afectadas' => json_encode([
                    'operacion' => 'recepcion_division',
                    'lpn_origen' => $lpnOrigen->codigo_lpn,
                    'productos_recibidos' => collect($productosMovidos)->map(function($item) {
                        return [
                            'producto_id' => $item['producto_id'],
                            'cantidad' => $item['cantidad'],
                        ];
                    }),
                    'cantidad_total' => $cantidadTotalADividir,
                ]),
                'observaciones' => "Recepción de {$cantidadTotalADividir} unidades desde división del LPN {$lpnOrigen->codigo_lpn}",
                'created_by' => auth()->id(),
            ]);
            
            DB::commit();
            
            // ========== MENSAJES DE ÉXITO ==========
            
            $mensaje = $esDivisionTotal
                ? "✅ División TOTAL completada. El LPN {$lpnOrigen->codigo_lpn} quedó vacío y se movieron todas las unidades al LPN {$lpnDestino->codigo_lpn}."
                : "✅ División PARCIAL completada. Se movieron {$cantidadTotalADividir} unidades del LPN {$lpnOrigen->codigo_lpn} al LPN {$lpnDestino->codigo_lpn}.";
            
            // Registrar en bitácora de actividad
            \Illuminate\Support\Facades\Log::info('División de LPN realizada', [
                'usuario_id' => auth()->id(),
                'usuario_nombre' => $usuario->name ?? $usuario->nombres,
                'lpn_origen' => $lpnOrigen->codigo_lpn,
                'lpn_destino' => $lpnDestino->codigo_lpn,
                'cantidad_movida' => $cantidadTotalADividir,
                'es_total' => $esDivisionTotal,
                'sucursal_id' => $sucursalUsuarioId,
                'productos' => $productosMovidos,
            ]);
            
            return redirect()->back()->with('success', $mensaje);
            
        } catch (\Exception $e) {
            DB::rollBack();
            
            // Registrar error en bitácora
            \Illuminate\Support\Facades\Log::error('Error en división de LPN: ' . $e->getMessage(), [
                'usuario_id' => auth()->id(),
                'request_data' => $request->except('_token'),
                'trace' => $e->getTraceAsString(),
            ]);
            
            return redirect()->back()->withErrors([
                'error' => '❌ ' . $e->getMessage()
            ]);
        }
    }

    /**
     * Obtener contenido de un LPN
     */
    public function getLpnContenido($id)
    {
        try {
            $contenido = LpnContenido::with(['producto', 'lote', 'unidadFisica'])
                ->where('contenedor_lpn_id', $id)
                ->get()
                ->map(function($item) {
                    return [
                        'id' => $item->id,
                        'producto_id' => $item->producto_id,
                        'producto_nombre' => $item->producto->nombre ?? 'N/A',
                        'producto_codigo_sku' => $item->producto->codigo_sku ?? 'N/A',
                        'cantidad' => $item->cantidad,
                        'lote_id' => $item->lote_id,
                        'lote_numero' => $item->lote->numero_lote ?? null,
                        'unidad_fisica_id' => $item->unidad_fisica_id,
                        'unidad_fisica_serie' => $item->unidadFisica->nro_serie_chasis ?? null,
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $contenido
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function getUbicacionInfo($codigoBarras)
{
    try {
        $ubicacion = Ubicacion::with('sucursal:id,nombre')
            ->where('codigo_barras', strtoupper(trim($codigoBarras)))
            ->first();
        
        if (!$ubicacion) {
            return response()->json([
                'success' => false,
                'message' => 'Ubicación no encontrada. Verifica el código e intenta nuevamente.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $ubicacion->id,
                'codigo_barras' => $ubicacion->codigo_barras,
                'pasillo' => $ubicacion->pasillo,
                'rack' => $ubicacion->rack,
                'nivel' => $ubicacion->nivel,
                'estado' => $ubicacion->estado,
                'tipo_almacenamiento' => $ubicacion->tipo_almacenamiento,
                'sucursal_id' => $ubicacion->sucursal_id,
                'sucursal_nombre' => $ubicacion->sucursal->nombre ?? null,
            ]
        ]);

    } catch (\Exception $e) {
        Log::error('Error al obtener información de la ubicación: ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Error al consultar la ubicación: ' . $e->getMessage()
        ], 500);
    }
}
/**
 * API: Obtener todos los LPNs de una ubicación
 */
public function getLpnsPorUbicacion($ubicacionId)
{
    try {
        $lpns = ContenedorLpn::with([
            'sucursal:id,nombre',
            'ubicacion:id,codigo_barras',
            'contenidos' => function($query) {
                $query->with([
                    'producto:id,nombre,codigo_sku',
                    'lote:id,numero_lote',
                    'unidadFisica:id,nro_serie_chasis'
                ]);
            }
        ])
        ->where('ubicacion_id', $ubicacionId)
        ->where('estado', 'CON_STOCK')
        ->get()
        ->map(function($lpn) {
            return [
                'id' => $lpn->id,
                'codigo_lpn' => $lpn->codigo_lpn,
                'tipo_lpn' => $lpn->tipo_lpn,
                'estado' => $lpn->estado,
                'ubicacion_codigo' => $lpn->ubicacion->codigo_barras ?? null,
                'contenido' => $lpn->contenidos->map(function($item) {
                    return [
                        'producto_id' => $item->producto_id,
                        'producto_nombre' => $item->producto->nombre ?? 'N/A',
                        'producto_codigo_sku' => $item->producto->codigo_sku ?? 'N/A',
                        'cantidad_disponible' => $item->cantidad,
                        'lote_id' => $item->lote_id,
                        'lote_numero' => $item->lote->numero_lote ?? null,
                        'unidad_fisica_id' => $item->unidad_fisica_id,
                        'unidad_fisica_serie' => $item->unidadFisica->nro_serie_chasis ?? null,
                    ];
                }),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $lpns
        ]);

    } catch (\Exception $e) {
        Log::error('Error al obtener LPNs por ubicación: ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => $e->getMessage()
        ], 500);
    }
}
}