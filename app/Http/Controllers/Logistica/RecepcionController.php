<?php

namespace App\Http\Controllers\Logistica;

use App\Http\Controllers\Controller;
use App\Models\Compras\Compra;
use App\Models\Compras\CompraDetalle;
use App\Models\Logistica\ContenedorLpn;
use App\Models\Logistica\LpnContenido;
use App\Models\Inventario\Producto;
use App\Models\Inventario\Lote;
use App\Models\Inventario\UnidadFisica;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Facades\Log; 

class RecepcionController extends Controller
{
    /**
     * Lista de compras agrupadas por estado
     */
    public function listaCompras()
    {
        $compras = Compra::whereIn('estado', ['en_transito', 'en_recepcion', 'recibido', 'recibido_parcial'])
            ->with(['sucursal_destino', 'proveedor', 'detalles_compra.producto', 'unidadesFisicas'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function($compra) {
                
                // Calcular productos generales
                $productosPendientes = 0;
                $productosRecepcionados = 0;
                $productosEsperados = 0;
                
                foreach ($compra->detalles_compra as $detalle) {
                    if ($detalle->producto && $detalle->producto->es_vehiculo == 0) {
                        $productosEsperados += $detalle->cantidad_recibida;
                        
                        $cantidadAsignada = LpnContenido::where('producto_id', $detalle->producto_id)
                            ->where('compra_detalle_id', $detalle->id)
                            ->whereNull('unidad_fisica_id')
                            ->sum('cantidad');
                        
                        $productosRecepcionados += $cantidadAsignada;
                        $productosPendientes += ($detalle->cantidad_recibida - $cantidadAsignada);
                    }
                }
                
                // Calcular vehículos
                $vehiculosEsperados = $compra->unidadesFisicas->count();
                $vehiculosAsignados = $compra->unidadesFisicas
                    ->filter(function($unidad) {
                        return LpnContenido::where('unidad_fisica_id', $unidad->id)->exists();
                    })
                    ->count();
                $vehiculosPendientes = $vehiculosEsperados - $vehiculosAsignados;
                
                $totalPendientes = $productosPendientes + $vehiculosPendientes;
                $totalEsperado = $productosEsperados + $vehiculosEsperados;
                $totalRecepcionado = $productosRecepcionados + $vehiculosAsignados;
                
                return [
                    'id' => $compra->id,
                    'numero_orden' => $compra->numero_orden,
                    'proveedor' => $compra->proveedor->razon_social ?? 'N/A',
                    'sucursal' => $compra->sucursal_destino->nombre ?? 'N/A',
                    'fecha_compra' => $compra->fecha_compra,
                    'fecha_llegada_estimada' => $compra->fecha_llegada_estimada,
                    'productos_esperados' => $productosEsperados,
                    'productos_recepcionados' => $productosRecepcionados,
                    'productos_pendientes' => $productosPendientes,
                    'vehiculos_esperados' => $vehiculosEsperados,
                    'vehiculos_recepcionados' => $vehiculosAsignados,
                    'vehiculos_pendientes' => $vehiculosPendientes,
                    'total_pendientes' => $totalPendientes,
                    'total_esperado' => $totalEsperado,
                    'total_recepcionado' => $totalRecepcionado,
                    'estado' => $compra->estado,
                    'porcentaje' => $totalEsperado > 0 ? round(($totalRecepcionado / $totalEsperado) * 100, 1) : 0,
                ];
            });
        
        $comprasEnTransito = $compras->filter(fn($c) => $c['estado'] === 'en_transito')->values();
        $comprasEnRecepcion = $compras->filter(fn($c) => $c['estado'] === 'en_recepcion')->values();
        $comprasCompletadas = $compras->filter(fn($c) => $c['estado'] === 'recibido' && $c['total_pendientes'] === 0)->values();
        $comprasParciales = $compras->filter(fn($c) => $c['estado'] === 'recibido' && $c['total_pendientes'] > 0)->values();

        // return response()->json([
        //     'comprasEnTransito' => $comprasEnTransito,
        //     'comprasEnRecepcion' => $comprasEnRecepcion,
        //     'comprasParciales' => $comprasParciales,
        //     'comprasCompletadas' => $comprasCompletadas,
        // ]);
        return Inertia::render('plataforma/logistica/recepcion/lista', [
            'comprasEnTransito' => $comprasEnTransito,
            'comprasEnRecepcion' => $comprasEnRecepcion,
            'comprasParciales' => $comprasParciales,
            'comprasCompletadas' => $comprasCompletadas,
            'flash' => session()->only(['success', 'error', 'warning', 'info']),
        ]);
    }

    /**
     * Muestra la página de recepción activa (empaquetar productos)
     */
        public function index(Compra $compra)
    {
        if (!in_array($compra->estado, ['en_transito', 'en_recepcion', 'recibido', 'recibido_parcial'])) {
            return redirect()->route('recepcion.lista')
                ->with('error', 'No se puede acceder a esta orden.');
        }

        $compra->load([
            'detalles_compra.producto',
            'detalles_compra.lote',
            'sucursal_destino',
            'proveedor',
            'unidadesFisicas' => fn($q) => $q->with(['producto', 'lote'])
        ]);

        // ============================================================
        // 1. PROCESAR PRODUCTOS GENERALES
        // ============================================================
        $productos = [];
        $totalProductosEsperados = 0;
        $totalProductosAsignados = 0;
        
        foreach ($compra->detalles_compra as $detalle) {
            if ($detalle->producto && $detalle->producto->es_vehiculo == 0 && $detalle->cantidad_recibida > 0) {
                
                $asignaciones = LpnContenido::where('producto_id', $detalle->producto_id)
                    ->where('compra_detalle_id', $detalle->id)
                    ->whereNull('unidad_fisica_id')
                    ->with(['contenedorLpn'])
                    ->get();
                
                $cantidadAsignada = $asignaciones->sum('cantidad');
                $cantidadPendiente = $detalle->cantidad_recibida - $cantidadAsignada;
                
                $totalProductosEsperados += $detalle->cantidad_recibida;
                $totalProductosAsignados += $cantidadAsignada;
                
                $productos[] = [
                    'tipo' => 'producto',
                    'detalle_id' => $detalle->id,
                    'producto_id' => $detalle->producto_id,
                    'nombre' => $detalle->producto->nombre,
                    'codigo_sku' => $detalle->producto->codigo_sku,
                    'codigo_barras' => $detalle->producto->codigo_barras,
                    'cantidad_recibida' => $detalle->cantidad_recibida,
                    'cantidad_asignada' => $cantidadAsignada,
                    'cantidad_pendiente' => $cantidadPendiente,
                    'lote_id' => $detalle->lote_id,
                    'lote_numero' => $detalle->lote?->numero_lote ?? 'Sin lote',
                    'esta_completo' => $cantidadPendiente === 0,
                    'asignaciones' => $asignaciones->map(fn($a) => [
                        'id' => $a->id,
                        'lpn_codigo' => $a->contenedorLpn?->codigo_lpn,
                        'cantidad' => $a->cantidad,
                        'fecha' => $a->created_at,
                    ]),
                ];
            }
        }

        // ============================================================
        // 2. PROCESAR VEHÍCULOS
        // ============================================================
        $vehiculos = [];
        $totalVehiculosEsperados = $compra->unidadesFisicas->count();
        $totalVehiculosAsignados = 0;
        
        foreach ($compra->unidadesFisicas as $unidad) {
            $asignacion = LpnContenido::where('unidad_fisica_id', $unidad->id)
                ->with(['contenedorLpn'])
                ->first();
            $estaAsignado = !is_null($asignacion);
            
            if ($estaAsignado) {
                $totalVehiculosAsignados++;
            }
            
            $vehiculos[] = [
                'tipo' => 'vehiculo',
                'id' => $unidad->id,
                'producto_id' => $unidad->producto_id,
                'nombre' => $unidad->producto->nombre,
                'codigo_sku' => $unidad->producto->codigo_sku,
                'nro_serie_chasis' => $unidad->nro_serie_chasis,
                'nro_motor' => $unidad->nro_motor,
                'color_nombre' => $unidad->color_nombre,
                'lote_id' => $unidad->lote_id,
                'lote_numero' => $unidad->lote?->numero_lote ?? 'Sin lote',
                'esta_completo' => $estaAsignado,
                'asignacion' => $asignacion ? [
                    'id' => $asignacion->id,
                    'lpn_codigo' => $asignacion->contenedorLpn?->codigo_lpn,
                    'fecha' => $asignacion->created_at,
                ] : null,
            ];
        }

        // ============================================================
        // 3. SEPARAR PENDIENTES Y COMPLETADOS
        // ============================================================
        $itemsPendientes = collect($productos)->filter(fn($p) => $p['cantidad_pendiente'] > 0)->values();
        $vehiculosPendientes = collect($vehiculos)->filter(fn($v) => !$v['esta_completo'])->values();
        $itemsCompletados = collect(array_merge(
            collect($productos)->filter(fn($p) => $p['cantidad_pendiente'] === 0)->values()->toArray(),
            collect($vehiculos)->filter(fn($v) => $v['esta_completo'])->values()->toArray()
        ));

        // ============================================================
        // 4. CALCULAR STATS
        // ============================================================
        $stats = [
            'total_productos_esperados' => $totalProductosEsperados,
            'total_productos_asignados' => $totalProductosAsignados,
            'total_productos_pendientes' => $totalProductosEsperados - $totalProductosAsignados,
            'total_vehiculos_esperados' => $totalVehiculosEsperados,
            'total_vehiculos_asignados' => $totalVehiculosAsignados,
            'total_vehiculos_pendientes' => $totalVehiculosEsperados - $totalVehiculosAsignados,
            'total_esperado' => $totalProductosEsperados + $totalVehiculosEsperados,
            'total_asignado' => $totalProductosAsignados + $totalVehiculosAsignados,
            'porcentaje' => 0,
        ];
        
        if ($stats['total_esperado'] > 0) {
            $stats['porcentaje'] = round(($stats['total_asignado'] / $stats['total_esperado']) * 100, 1);
        }

        // ============================================================
        // 5. LPNS DISPONIBLES - CON DEPURACIÓN COMPLETA
        // ============================================================
        
               
        // 🔍 DEPURACIÓN 3: LPNs con filtro de estado
        $lpnsDisponibles = ContenedorLpn::where('sucursal_id', $compra->sucursal_destino_id)
            ->whereIn('estado', ['VACIO', 'CON_STOCK'])
            ->orderBy('codigo_lpn')
            ->get()
            ->map(function($lpn) {
                // Obtener cantidad de vehículos en este LPN
                $cantidadVehiculos = LpnContenido::where('contenedor_lpn_id', $lpn->id)
                    ->whereNotNull('unidad_fisica_id')
                    ->count();
                
                // Obtener cantidad de productos en este LPN
                $cantidadProductos = LpnContenido::where('contenedor_lpn_id', $lpn->id)
                    ->whereNull('unidad_fisica_id')
                    ->sum('cantidad');
                
                // 🔥 Obtener productos diferentes en este LPN (para CTN)
                $productosDiferentes = LpnContenido::where('contenedor_lpn_id', $lpn->id)
                    ->whereNull('unidad_fisica_id')
                    ->with(['producto'])
                    ->get()
                    ->groupBy('producto_id')
                    ->map(function($items, $productoId) {
                        $firstItem = $items->first();
                        return [
                            'producto_id' => $productoId,
                            'nombre' => $firstItem->producto->nombre,
                            'sku' => $firstItem->producto->codigo_sku,
                            'cantidad_total' => $items->sum('cantidad'),
                        ];
                    })
                    ->values();
                
                return [
                    'id' => $lpn->id,
                    'codigo_lpn' => $lpn->codigo_lpn,
                    'estado' => $lpn->estado,
                    'tipo_lpn' => $lpn->tipo_lpn,
                    'tiene_vehiculos' => $cantidadVehiculos > 0,
                    'cantidad_vehiculos' => $cantidadVehiculos,
                    'cantidad_productos' => $cantidadProductos,
                    'productos_diferentes' => $productosDiferentes,
                ];
            });
        

        return Inertia::render('plataforma/logistica/recepcion/index', [
            'compra' => $compra,
            'itemsPendientes' => $itemsPendientes,
            'vehiculosPendientes' => $vehiculosPendientes,
            'itemsCompletados' => $itemsCompletados,
            'lpnsDisponibles' => $lpnsDisponibles,
            'stats' => $stats,
            'puedeEditar' => $compra->estado === 'en_recepcion',
            'flash' => session()->only(['success', 'error', 'warning', 'info']),
        ]);
    }

    /**
     * Iniciar recepción de una orden (cambia de en_transito a en_recepcion)
     */
    public function iniciarRecepcion(Request $request, $numero_orden)
    {
        try {
            $compra = Compra::where('numero_orden', $numero_orden)->first();
            
            if (!$compra) {
                return back()->with('error', 'Orden de compra no encontrada');
            }

            if ($compra->estado !== 'en_transito') {
                return back()->with('error', 'La orden debe estar en estado "En Tránsito" para iniciar la recepción.');
            }

            // Actualizar vehículos de 'en_transito' a 'en_recepcion'
            UnidadFisica::where('compra_id', $compra->id)
                ->where('estado_stock', 'en_transito')
                ->update(['estado_stock' => 'en_recepcion', 'updated_by' => Auth::id()]);

            // Actualizar estado de la orden
            $compra->update([
                'estado' => 'en_recepcion',
                'observaciones' => ($compra->observaciones ? $compra->observaciones . "\n" : '') .
                    "Recepción iniciada el " . now() . " por " . (Auth::user()->username ?? 'sistema'),
                'updated_by' => Auth::id(),
            ]);

            return redirect()->route('recepcion.index', $compra->numero_orden)
                ->with('success', "Recepción iniciada correctamente.");

        } catch (\Exception $e) {
            return back()->with('error', 'Error: ' . $e->getMessage());
        }
    }

    /**
     * Finalizar recepción de una orden
     */
    public function finalizarRecepcion(Request $request, $numero_orden)
    {
        try {
            $compra = Compra::where('numero_orden', $numero_orden)->first();
            
            if (!$compra) {
                return back()->with('error', 'Orden de compra no encontrada');
            }

            if ($compra->estado !== 'en_recepcion') {
                return back()->with('error', 'La orden debe estar en estado "En Recepción" para finalizarla.');
            }

            // Verificar si hay pendientes
            $compra->load(['detalles_compra.producto', 'unidadesFisicas']);
            
            $tienePendientes = false;
            
            foreach ($compra->detalles_compra as $detalle) {
                if ($detalle->producto && $detalle->producto->es_vehiculo == 0 && $detalle->cantidad_recibida > 0) {
                    $asignado = LpnContenido::where('producto_id', $detalle->producto_id)
                        ->where('compra_detalle_id', $detalle->id)
                        ->whereNull('unidad_fisica_id')
                        ->sum('cantidad');
                    
                    if ($asignado < $detalle->cantidad_recibida) {
                        $tienePendientes = true;
                        break;
                    }
                }
            }
            
            $vehiculosPendientes = $compra->unidadesFisicas
                ->filter(fn($u) => !LpnContenido::where('unidad_fisica_id', $u->id)->exists())
                ->count();
            
            if ($vehiculosPendientes > 0) {
                $tienePendientes = true;
            }
            
            if ($tienePendientes) {
                return back()->with('warning', 'No se puede finalizar. Aún hay items pendientes de asignar a LPN/CTN.');
            }

            $compra->update([
                'estado' => 'recibido',
                'fecha_llegada_real' => now(),
                'observaciones' => ($compra->observaciones ? $compra->observaciones . "\n" : '') .
                    "Recepción finalizada el " . now() . " por " . (Auth::user()->username ?? 'sistema'),
                'updated_by' => Auth::id(),
            ]);

            return redirect()->route('recepcion.lista')
                ->with('success', "Orden {$compra->numero_orden} recepcionada completamente.");

        } catch (\Exception $e) {
            return back()->with('error', 'Error: ' . $e->getMessage());
        }
    }

    /**
     * Ver detalle de una orden completada
     */
    public function showDetalle(Compra $compra)
    {
        $compra->load([
            'detalles_compra.producto',
            'unidadesFisicas' => fn($q) => $q->with(['producto', 'lote']),
            'sucursal_destino',
            'proveedor'
        ]);

        $vehiculos = [];
        foreach ($compra->unidadesFisicas as $unidad) {
            $lpnContenido = LpnContenido::where('unidad_fisica_id', $unidad->id)
                ->with(['contenedorLpn'])
                ->first();
            
            if ($lpnContenido && $lpnContenido->contenedorLpn) {
                $lpn = $lpnContenido->contenedorLpn;
                $ubicacion = $lpn->ubicacion;
                
                $vehiculos[] = [
                    'tipo' => 'vehiculo',
                    'vin' => $unidad->nro_serie_chasis,
                    'nro_motor' => $unidad->nro_motor,
                    'color' => $unidad->color_nombre,
                    'producto_nombre' => $unidad->producto->nombre,
                    'producto_sku' => $unidad->producto->codigo_sku,
                    'lote' => $unidad->lote?->numero_lote ?? 'Sin lote',
                    'lpn' => $lpn->codigo_lpn,
                    'ubicacion' => $ubicacion ? "{$ubicacion->pasillo}-{$ubicacion->rack}-{$ubicacion->nivel}" : 'Sin ubicación',
                    'sucursal' => $compra->sucursal_destino->nombre,
                ];
            }
        }

        $productos = [];
        foreach ($compra->detalles_compra as $detalle) {
            if ($detalle->producto && $detalle->producto->es_vehiculo == 0) {
                $lpnContenidos = LpnContenido::where('producto_id', $detalle->producto_id)
                    ->where('compra_detalle_id', $detalle->id)
                    ->whereNull('unidad_fisica_id')
                    ->with(['contenedorLpn.ubicacion'])
                    ->get();
                
                foreach ($lpnContenidos as $contenido) {
                    $lpn = $contenido->contenedorLpn;
                    $ubicacion = $lpn?->ubicacion;
                    
                    $productos[] = [
                        'tipo' => 'producto',
                        'sku' => $detalle->producto->codigo_sku,
                        'codigo_barras' => $detalle->producto->codigo_barras,
                        'producto_nombre' => $detalle->producto->nombre,
                        'lote' => $detalle->lote?->numero_lote ?? 'Sin lote',
                        'cantidad' => $contenido->cantidad,
                        'lpn' => $lpn?->codigo_lpn,
                        'ubicacion' => $ubicacion ? "{$ubicacion->pasillo}-{$ubicacion->rack}-{$ubicacion->nivel}" : 'Sin ubicación',
                        'sucursal' => $compra->sucursal_destino->nombre,
                        'fecha' => $contenido->created_at,
                    ];
                }
            }
        }

        $items = array_merge($vehiculos, $productos);

        return Inertia::render('plataforma/logistica/recepcion/detalle-completado', [
            'compra' => $compra,
            'items' => $items,
            'vehiculosCount' => count($vehiculos),
            'productosCount' => count($productos),
        ]);
    }

    /**
     * Asignar producto general a un LPN/CTN
     */
    public function asignarProducto(Request $request)
    {
        $request->validate([
            'compra_detalle_id' => 'required|exists:compra_detalles,id',
            'producto_id' => 'required|exists:productos,id',
            'lpn_id' => 'required|exists:contenedor_lpns,id',
            'cantidad' => 'required|integer|min:1',
            'lote_id' => 'nullable|exists:lotes,id',
        ]);

        $detalleCompra = CompraDetalle::with(['compra.sucursal_destino', 'producto'])->findOrFail($request->compra_detalle_id);
        $lpn = ContenedorLpn::with('sucursal')->findOrFail($request->lpn_id);

        // Validación: sucursal
        if ($lpn->sucursal_id != $detalleCompra->compra->sucursal_destino_id) {
            return back()->with('error', "El LPN/CTN {$lpn->codigo_lpn} no pertenece a la sucursal destino.");
        }

        // Validación: No permitir si el LPN tiene vehículos
        $tieneVehiculos = LpnContenido::where('contenedor_lpn_id', $request->lpn_id)
            ->whereNotNull('unidad_fisica_id')
            ->exists();
        
        if ($tieneVehiculos) {
            return back()->with('error', "No puedes mezclar productos con vehículos en el mismo LPN/CTN.");
        }

        // Calcular cantidad pendiente total para este detalle
        $totalAsignadoEnOrden = LpnContenido::where('compra_detalle_id', $request->compra_detalle_id)
            ->whereNull('unidad_fisica_id')
            ->sum('cantidad');
        
        $cantidadPendiente = $detalleCompra->cantidad_recibida - $totalAsignadoEnOrden;
        
        if ($request->cantidad > $cantidadPendiente) {
            return back()->with('error', "No puedes recepcionar más de {$cantidadPendiente} unidades de este producto.");
        }

        DB::beginTransaction();

        try {
            // Buscar si ya existe un contenido con el mismo LPN y producto
            $existingContent = LpnContenido::where('contenedor_lpn_id', $request->lpn_id)
                ->where('producto_id', $request->producto_id)
                ->where('compra_detalle_id', $request->compra_detalle_id)
                ->whereNull('unidad_fisica_id')
                ->first();
            
            if ($existingContent) {
                $existingContent->update([
                    'cantidad' => $existingContent->cantidad + $request->cantidad,
                    'updated_by' => Auth::id(),
                ]);
            } else {
                LpnContenido::create([
                    'contenedor_lpn_id' => $request->lpn_id,
                    'producto_id' => $request->producto_id,
                    'compra_detalle_id' => $request->compra_detalle_id,
                    'lote_id' => $request->lote_id,
                    'unidad_fisica_id' => null,
                    'cantidad' => $request->cantidad,
                    'created_by' => Auth::id(),
                    'updated_by' => Auth::id(),
                ]);
            }

            // Actualizar estado del LPN si estaba vacío
            if ($lpn->estado === 'VACIO') {
                $lpn->update(['estado' => 'CON_STOCK']);
            }
            
            //$this->registrarKardex($detalleCompra, $request, $request->cantidad);

            DB::commit();
            
            return back()->with('success', "{$request->cantidad} unidades de {$detalleCompra->producto->nombre} asignadas a {$lpn->codigo_lpn}");

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Error al asignar: ' . $e->getMessage());
        }
    }

    /**
     * Asignar vehículo a un LPN/CTN
     */
    public function asignarVehiculo(Request $request)
    {
        $request->validate([
            'unidad_fisica_id' => 'required|exists:unidad_fisicas,id',
            'lpn_id' => 'required|exists:contenedor_lpns,id',
        ]);

        $unidad = UnidadFisica::with(['producto', 'lote'])->findOrFail($request->unidad_fisica_id);
        $lpn = ContenedorLpn::with('sucursal')->findOrFail($request->lpn_id);
        
        $compra = Compra::find($unidad->compra_id);
        
        if (!$compra) {
            return back()->with('error', "No se pudo determinar la compra del vehículo.");
        }
        
        $compraDetalle = CompraDetalle::where('compra_id', $compra->id)
            ->where('producto_id', $unidad->producto_id)
            ->first();

        // Validación: sucursal
        if ($lpn->sucursal_id != $compra->sucursal_destino_id) {
            return back()->with('error', "El LPN/CTN {$lpn->codigo_lpn} no pertenece a la sucursal destino.");
        }

        // Validación: CTN solo permite 1 vehículo y no puede tener productos
        if ($lpn->tipo_lpn === 'CTN') {
            $tieneProductos = LpnContenido::where('contenedor_lpn_id', $lpn->id)
                ->whereNull('unidad_fisica_id')
                ->exists();
            
            if ($tieneProductos) {
                return back()->with('error', "Este CTN tiene productos. No se pueden mezclar con vehículos.");
            }
            
            $tieneVehiculo = LpnContenido::where('contenedor_lpn_id', $lpn->id)
                ->whereNotNull('unidad_fisica_id')
                ->exists();
            
            if ($tieneVehiculo) {
                return back()->with('error', "Este CTN ya tiene un vehículo asignado. Solo permite 1.");
            }
        }

        // Validación: LPN puede tener múltiples vehículos pero no puede tener productos
        if ($lpn->tipo_lpn === 'LPN') {
            $tieneProductos = LpnContenido::where('contenedor_lpn_id', $lpn->id)
                ->whereNull('unidad_fisica_id')
                ->exists();
            
            if ($tieneProductos) {
                return back()->with('error', "Este LPN tiene productos. No se pueden mezclar con vehículos.");
            }
        }

        // Validación: Vehículo no asignado previamente
        $yaAsignado = LpnContenido::where('unidad_fisica_id', $unidad->id)->exists();
        if ($yaAsignado) {
            return back()->with('error', "El vehículo con chasis {$unidad->nro_serie_chasis} ya fue asignado.");
        }

        DB::beginTransaction();

        try {
            LpnContenido::create([
                'contenedor_lpn_id' => $request->lpn_id,
                'producto_id' => $unidad->producto_id,
                'compra_detalle_id' => $compraDetalle?->id,
                'lote_id' => $unidad->lote_id,
                'unidad_fisica_id' => $unidad->id,
                'cantidad' => 1,
                'created_by' => Auth::id(),
                'updated_by' => Auth::id(),
            ]);

            // Actualizar estado del LPN si estaba vacío
            if ($lpn->estado === 'VACIO') {
                $lpn->update(['estado' => 'CON_STOCK']);
            }
            
            // Actualizar estado del vehículo
            $unidad->update(['estado_stock' => 'disponible']);
            
            //$this->registrarKardexVehiculo($unidad, $lpn, $compraDetalle);

            DB::commit();

            return back()->with('success', "Vehículo {$unidad->nro_serie_chasis} asignado a {$lpn->codigo_lpn}");

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Error al asignar vehículo: ' . $e->getMessage());
        }
    }
   
}