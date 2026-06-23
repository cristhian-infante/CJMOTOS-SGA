<?php

namespace App\Http\Controllers\Compras;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Compras\Compra;
use App\Models\Compras\Proveedor;
use App\Models\General\Sucursal;
use App\Models\Inventario\Producto;
use App\Models\Finanzas\MetodoPago;
use App\Models\Compras\CompraDetalle;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use App\Models\Inventario\UnidadFisica;
use App\Models\Inventario\Lote;
use Illuminate\Support\Facades\Log;
use App\Models\Logistica\ContenedorLpn;
use App\Models\Logistica\LpnContenido;
use App\Models\Inventario\Ubicacion;
use App\Services\KardexService;

class OrdenCompraController extends Controller
{
    public function index(){
        $ordenes_compras = Compra::query()
        ->with([
                'proveedor:id,razon_social,ruc',
                'sucursal_destino:id,codigo,nombre,ruc',
                'detalles_compra:id,compra_id,producto_id,cantidad_pedida,precio_unitario,subtotal',
                'detalles_compra.producto:id,codigo_sku,codigo_barras,nombre,es_vehiculo',
                'creado_por:id,nombres,username',
                'actualizado_por:id,nombres,username',
                'motivo_cancelacion:id,nombre,tipo,requiere_comentario,orden',
                'unidadesFisicas' => function($query) {
                    $query->select('id', 'compra_id', 'producto_id', 'estado_stock');
                }
        ])->orderBy('created_at', 'desc')->get();
        
        $proveedores = Proveedor::select('id', 'razon_social')->get();
        $sucursales = Sucursal::select('id', 'nombre')->get();

        return Inertia::render('plataforma/operaciones/ordenescompras/index', [
            'ordenes_compras' => $ordenes_compras,
            'proveedores' => $proveedores,
            'sucursales' => $sucursales,
        ]);
    }

    public function show($numero_orden){
    
        $orden_compra = Compra::query()->where('numero_orden', $numero_orden)->firstOrFail();
        
        $orden_compra->load([
            'proveedor:id,ruc,razon_social,correo,telefono,direccion,web',
            'sucursal_destino:id,nombre,ruc,direccion,telefono,email_contacto',
            'creado_por:id,nombres,apellidos,username',
            'actualizado_por:id,nombres,apellidos,username',
            'compraDetalles' => function ($query) {
                $query->select('id', 'compra_id', 'producto_id', 'cantidad_pedida', 'cantidad_recibida', 'precio_unitario', 'descuento', 'subtotal');
            },
            'compraDetalles.producto:id,codigo_sku,codigo_barras,nombre,es_vehiculo',            
            'metodo_pago:id,nombre',
            'unidadesFisicas:id,compra_id,producto_id,lote_id,nro_serie_chasis,nro_motor,color_nombre,estado_stock',
            'pagos:id,compra_id,monto,fecha_pago,numero_transaccion,documento_referencia'
        ]);

        // return response()->json($orden_compra);
        return inertia::render('plataforma/operaciones/ordenescompras/OrdenCompraShow', [
            'detalle_orden_compra' => $orden_compra,
        ]);
    }

    public function showProducts($numero_orden){
    
        $orden_compra = Compra::query()->where('numero_orden', $numero_orden)->firstOrFail();
        
        $orden_compra->load([
            'proveedor:id,ruc,razon_social,correo,telefono,direccion,web',
            'sucursal_destino:id,nombre,ruc,direccion,telefono,email_contacto',
            'creado_por:id,nombres,apellidos,username',
            'actualizado_por:id,nombres,apellidos,username',
            'compraDetalles' => function ($query) {
                $query->select('id', 'compra_id', 'producto_id', 'cantidad_pedida', 'cantidad_recibida', 'precio_unitario', 'descuento', 'subtotal');
            },
            'compraDetalles.producto:id,codigo_sku,codigo_barras,nombre,es_vehiculo',            
            'metodo_pago:id,nombre',
            'unidadesFisicas:id,compra_id,producto_id,lote_id,nro_serie_chasis,nro_motor,color_nombre,estado_stock',
            'pagos:id,compra_id,monto,fecha_pago,numero_transaccion,documento_referencia'
        ]);

        return inertia::render('plataforma/operaciones/ordenescompras/OrdenCompraProducts', [
            'detalle_orden_compra' => $orden_compra,
        ]);
    }

    public function create(){
        $proveedores = Proveedor::where('esta_activo', 1)->select('id', 'razon_social')->get();
        $sucursales = Sucursal::where('esta_activo', 1)->select('id', 'nombre')->get();
        $productos = Producto::where('esta_activo', 1)
            ->select('id', 'codigo_sku', 'codigo_barras', 'nombre', 'es_vehiculo')
            ->get();
        $metodo_pagos = MetodoPago::where('esta_activo', 1)->select('id', 'nombre')->get();    

        
        return Inertia::render('plataforma/operaciones/ordenescompras/create', [
            'proveedores' => $proveedores,
            'sucursales' => $sucursales,
            'productos' => $productos,
            'metodo_pagos' => $metodo_pagos,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'tipo_compra' => 'required|in:local,internacional',
            'sucursal_destino_id' => 'required|exists:sucursales,id',
            'proveedor_id' => 'required|exists:proveedores,id',
            'fecha_compra' => 'required|date',
            'fecha_llegada_estimada' => 'required|date',
            'total' => 'required|numeric|min:0',
            'detalles' => 'required|array|min:1',
            'detalles.*.producto_id' => 'required|exists:productos,id',
            'detalles.*.cantidad_pedida' => 'required|integer|min:1',
            'detalles.*.precio_unitario' => 'required|numeric|min:0',
            'incoterm' => 'nullable|string|in:FOB,CIF,EXW,FCA,CPT',
            'lugar_incoterm' => 'nullable|string|max:255',
            'nro_dua' => 'nullable|string|max:20',
            'nro_bl' => 'nullable|string|max:30',
            'moneda' => 'required|in:PEN,USD,EUR,GTQ,CNY',
            'tipo_cambio' => 'required|numeric|min:0',
            'impuestos' => 'nullable|numeric|min:0',
            'gastos_envio' => 'nullable|numeric|min:0',
            'seguro' => 'nullable|numeric|min:0',
            'gastos_aduana' => 'nullable|numeric|min:0',
            'metodo_pago_id' => 'nullable|exists:metodos_pago,id',
            'observaciones' => 'nullable|string',
        ]);

        DB::beginTransaction();

        try {
            $year = now()->format('Y');
            $lastCompra = Compra::whereYear('created_at', $year)
                ->orderBy('id', 'desc')
                ->first();
            
            $numero = $lastCompra ? intval(substr($lastCompra->numero_orden, -4)) + 1 : 1;
            $numeroOrden = "OC-{$year}-" . str_pad($numero, 4, '0', STR_PAD_LEFT);

            $compra = Compra::create([
                'numero_orden' => $numeroOrden,
                'tipo_compra' => $request->tipo_compra,
                'proveedor_id' => $request->proveedor_id,
                'sucursal_destino_id' => $request->sucursal_destino_id,
                'incoterm' => $request->incoterm,
                'lugar_incoterm' => $request->lugar_incoterm,
                'nro_dua' => $request->nro_dua,
                'nro_bl' => $request->nro_bl,
                'moneda' => $request->moneda,
                'tipo_cambio' => $request->tipo_cambio,
                'impuestos' => $request->impuestos ?? 0,
                'gastos_envio' => $request->gastos_envio ?? 0,
                'seguro' => $request->seguro ?? 0,
                'gastos_aduana' => $request->gastos_aduana ?? 0,
                'total' => $request->total,
                'estado' => 'pendiente',
                'estado_pago' => 'pendiente',
                'fecha_compra' => $request->fecha_compra,
                'fecha_llegada_estimada' => $request->fecha_llegada_estimada,
                'fecha_llegada_real' => null,
                'metodo_pago_id' => $request->metodo_pago_id,
                'observaciones' => $request->observaciones,
                'created_by' => auth()->id(),
            ]);

            foreach ($request->detalles as $detalle) {
                CompraDetalle::create([
                    'compra_id' => $compra->id,
                    'producto_id' => $detalle['producto_id'],
                    'cantidad_pedida' => $detalle['cantidad_pedida'],
                    'cantidad_recibida' => 0,
                    'precio_unitario' => $detalle['precio_unitario'],
                    'subtotal' => $detalle['cantidad_pedida'] * $detalle['precio_unitario'],
                    'created_by' => auth()->id(),
                ]);
            }

            DB::commit();

            return redirect()->route('ordenes-compras.index')
                ->with('success', 'Orden de compra N° ' . $compra->numero_orden . ' creada exitosamente');
                
        } catch (\Exception $e) {
            DB::rollback();
            return back()->with('error', 'Error al crear la orden de compra: ' . $e->getMessage());
        }
    }

    public function edit($numero_orden)
    {
        $ordencompra = Compra::where('numero_orden', $numero_orden)->firstOrFail();

        if ($ordencompra->estado !== 'pendiente') {
            return redirect()->route('ordenes-compras.index')
                ->with('error', 'Solo se pueden editar órdenes en estado pendiente');
        }

        $ordencompra->load(['detalles_compra.producto']);
        
        $proveedores = Proveedor::where('esta_activo', 1)->select('id', 'razon_social')->get();
        $sucursales = Sucursal::where('esta_activo', 1)->select('id', 'nombre')->get();
        $productos = Producto::where('esta_activo', 1)
            ->select('id', 'codigo_sku', 'codigo_barras', 'nombre', 'es_vehiculo')
            ->get();
        $metodo_pagos = MetodoPago::where('esta_activo', 1)->select('id', 'nombre')->get();

        return Inertia::render('plataforma/operaciones/ordenescompras/create', [
            'proveedores' => $proveedores,
            'sucursales' => $sucursales,
            'productos' => $productos,
            'metodo_pagos' => $metodo_pagos,
            'ordencompra' => $ordencompra,
        ]);
    }

    public function update(Request $request, $numero_orden)
    {
        $compra = Compra::where('numero_orden', $numero_orden)->firstOrFail();
        
        if ($compra->estado !== 'pendiente') {
            return back()->with('error', 'Solo se pueden editar órdenes en estado pendiente');
        }

        $request->validate([
            'tipo_compra' => 'required|in:local,internacional',
            'sucursal_destino_id' => 'required|exists:sucursales,id',
            'proveedor_id' => 'required|exists:proveedores,id',
            'fecha_compra' => 'required|date',
            'fecha_llegada_estimada' => 'required|date',
            'total' => 'required|numeric|min:0',
            'detalles' => 'required|array|min:1',
            'detalles.*.producto_id' => 'required|exists:productos,id',
            'detalles.*.cantidad_pedida' => 'required|integer|min:1',
            'detalles.*.precio_unitario' => 'required|numeric|min:0',
            'incoterm' => 'nullable|string|in:FOB,CIF,EXW,FCA,CPT',
            'lugar_incoterm' => 'nullable|string|max:255',
            'nro_dua' => 'nullable|string|max:20',
            'nro_bl' => 'nullable|string|max:30',
            'moneda' => 'required|in:PEN,USD,EUR,GTQ,CNY',
            'tipo_cambio' => 'required|numeric|min:0',
            'impuestos' => 'nullable|numeric|min:0',
            'gastos_envio' => 'nullable|numeric|min:0',
            'seguro' => 'nullable|numeric|min:0',
            'gastos_aduana' => 'nullable|numeric|min:0',
            'metodo_pago_id' => 'nullable|exists:metodos_pago,id',
            'observaciones' => 'nullable|string',
        ]);

        DB::beginTransaction();

        try {
            $compra->update([
                'tipo_compra' => $request->tipo_compra,
                'proveedor_id' => $request->proveedor_id,
                'sucursal_destino_id' => $request->sucursal_destino_id,
                'incoterm' => $request->incoterm,
                'lugar_incoterm' => $request->lugar_incoterm,
                'nro_dua' => $request->nro_dua,
                'nro_bl' => $request->nro_bl,
                'moneda' => $request->moneda,
                'tipo_cambio' => $request->tipo_cambio,
                'impuestos' => $request->impuestos ?? 0,
                'gastos_envio' => $request->gastos_envio ?? 0,
                'seguro' => $request->seguro ?? 0,
                'gastos_aduana' => $request->gastos_aduana ?? 0,
                'total' => $request->total,
                'fecha_compra' => $request->fecha_compra,
                'fecha_llegada_estimada' => $request->fecha_llegada_estimada,
                'metodo_pago_id' => $request->metodo_pago_id,
                'observaciones' => $request->observaciones,
                'updated_by' => auth()->id(),
            ]);

            $compra->detalles_compra()->delete();

            foreach ($request->detalles as $detalle) {
                CompraDetalle::create([
                    'compra_id' => $compra->id,
                    'producto_id' => $detalle['producto_id'],
                    'cantidad_pedida' => $detalle['cantidad_pedida'],
                    'cantidad_recibida' => 0,
                    'precio_unitario' => $detalle['precio_unitario'],
                    'subtotal' => $detalle['cantidad_pedida'] * $detalle['precio_unitario'],
                    'created_by' => auth()->id(),
                ]);
            }

            DB::commit();

            return redirect()->route('ordenes-compras.index')
                ->with('success', 'Orden de compra N° ' . $compra->numero_orden . ' actualizada exitosamente');
            
        } catch (\Exception $e) {
            DB::rollback();
            return back()->with('error', 'Error al actualizar la orden de compra: ' . $e->getMessage());
        }
    }

    public function enviarATransito($numero_orden)
    {
        $compra = Compra::where('numero_orden', $numero_orden)->firstOrFail();

        DB::beginTransaction();

        try {
            if ($compra->estado !== 'confirmado') {
                throw new \Exception('La orden debe estar en estado confirmado para enviarla a tránsito.');
            }

            $unidades = UnidadFisica::where('compra_id', $compra->id)->get();
            
            foreach ($unidades as $unidad) {
                if (in_array($unidad->estado_stock, ['pendiente', 'confirmado'])) {
                    $unidad->update([
                        'estado_stock' => 'en_transito',
                        'updated_by' => Auth::id(),
                    ]);
                }
            }
            
            $unidadesActualizadas = UnidadFisica::where('compra_id', $compra->id)
                ->where('estado_stock', 'en_transito')
                ->count();
            
            $compra->detalles_compra()->update([
                'updated_by' => Auth::id(),
            ]);
            
            $compra->update([
                'estado' => 'en_transito',
                'observaciones' => ($compra->observaciones ? $compra->observaciones . "\n" : '') . 
                                "OC enviada a tránsito el " . now() . " por " . Auth::user()->username,
                'updated_by' => Auth::id(),
            ]);
            
            DB::commit();
            
            $mensaje = "✓ OC N° {$compra->numero_orden} enviada a tránsito correctamente.";
            if ($unidadesActualizadas > 0) {
                $mensaje .= " {$unidadesActualizadas} unidades marcadas como en tránsito.";
            }
            
            return redirect()->route('ordenes-compras.index')
                ->with('success', $mensaje);
                        
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()
                ->with('error', 'Error al enviar la orden a tránsito: ' . $e->getMessage());
        }
    }

    public function Confirmar_Enviar($numero_orden)
    {
        $compra = Compra::where('numero_orden', $numero_orden)->firstOrFail();

        DB::beginTransaction();

        try {
            if ($compra->estado !== 'pendiente') {
                throw new \Exception('La orden debe estar en estado pendiente para enviarla a tránsito.');
            }
            
            $compra->update([
                'estado' => 'en_transito',
                'observaciones' => ($compra->observaciones ? $compra->observaciones . "\n" : '') . 
                                "OC enviada a tránsito el " . now() . " por " . Auth::user()->username,
                'updated_by' => Auth::id(),
            ]);
            
            DB::commit();
            
            return redirect()->route('ordenes-compras.index')
                ->with('success', "✓ OC N° {$compra->numero_orden} enviada a tránsito correctamente.");
                            
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()
                ->with('error', 'Error al enviar la orden a tránsito: ' . $e->getMessage());
        }
    }

    public function cancelar($numero_orden)
    {   
        $compra = Compra::where('numero_orden', $numero_orden)->firstOrFail();

        DB::beginTransaction();
        
        try {
            if ($compra->estado === 'cancelado') {
                throw new \Exception('La orden ya está cancelada.');
            }

            $unidades = UnidadFisica::where('compra_id', $compra->id)->get();
            
            foreach ($unidades as $unidad) {
                $unidad->update([
                    'estado_stock' => 'cancelado',
                    'updated_by' => Auth::id(),
                ]);
            }
            
            $compra->detalles_compra()->update([
                'updated_by' => Auth::id(),
            ]);
            
            $compra->update([
                'estado' => 'cancelado',
                'observaciones' => ($compra->observaciones ? $compra->observaciones . "\n" : '') . 
                                "OC cancelada el " . now() . " por " . Auth::user()->username,
                'updated_by' => Auth::id(),
            ]);
            
            DB::commit();
            
            return redirect()->route('ordenes-compras.index')
                ->with('success', "✓ OC N° {$compra->numero_orden} cancelada correctamente. " . 
                    ($unidades->count() > 0 ? "{$unidades->count()} unidades marcadas como canceladas." : ""));
                    
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()
                ->with('error', 'Error al cancelar la orden: ' . $e->getMessage());
        }
    }

    public function importarVehiculos($numero_orden){
         // Primero buscar la orden
        $orden_compra = Compra::query()
            ->where('numero_orden', $numero_orden)
            ->with([
                'detalles_compra.producto',
                'proveedor',
                'sucursal_destino'            
            ])
            ->firstOrFail();

        // ✅ Verificar el estado usando la variable $orden_compra
        if ($orden_compra->estado !== 'pendiente') {
            return redirect()->back()
                ->with('error', 'La orden debe estar en estado pendiente para importar los vehículos.');
        }

        // Filtrar solo los productos que son vehículos
        $vehiculos = $orden_compra->detalles_compra->filter(function($detalle) {
            return $detalle->producto->es_vehiculo == 1;
        })->values();

        // Si no hay vehículos, redirigir con error
        if ($vehiculos->isEmpty()) {
            return redirect()->back()
                ->with('error', 'Esta orden no contiene productos que sean vehículos.');
        }

        $vehiculosMapped = $vehiculos->map(function($detalle) {
            return [
                'id' => $detalle->id,
                'producto_id' => $detalle->producto_id,
                'producto' => [
                    'id' => $detalle->producto->id,
                    'nombre' => $detalle->producto->nombre,
                    'codigo_sku' => $detalle->producto->codigo_sku,
                ],
                'cantidad_pedida' => $detalle->cantidad_pedida,
                'cantidad_recibida' => $detalle->cantidad_recibida,
                'precio_unitario' => $detalle->precio_unitario,
            ];
        });
        //return response()->json($vehiculosMapped);

        return Inertia::render('plataforma/operaciones/ordenescompras/import', [
            'compra' => $orden_compra,
            'vehiculos' => $vehiculosMapped,
            'proveedor' => $orden_compra->proveedor,
            'sucursal' => $orden_compra->sucursal_destino,
        ]);
    }

    public function storeUnidades(Request $request, $numero_orden)
    {
        try {
            Log::info('Iniciando storeUnidades', [
                'numero_orden' => $numero_orden,
                'unidades_recibidas' => count($request->unidades ?? [])
            ]);

            $compra = Compra::where('numero_orden', $numero_orden)->firstOrFail();
            Log::info('Orden encontrada', ['estado_actual' => $compra->estado]);

            if ($compra->estado !== 'pendiente') {
                return back()->with('error', 'Solo se pueden importar unidades en compras pendientes.');
            }

            // Validar datos
            $validator = validator($request->all(), [
                'unidades' => 'required|array|min:1',
                'unidades.*.producto_id' => 'required|exists:productos,id',
                'unidades.*.nro_serie_chasis' => 'required|string|max:17',
                'unidades.*.nro_motor' => 'required|string|max:17',
                'unidades.*.color_nombre' => 'nullable|string|max:255',
                'unidades.*.anio_fabricacion' => 'nullable|integer|min:1980|max:' . (date('Y') + 1),
                'unidades.*.anio_modelo' => 'nullable|integer|min:1980|max:' . (date('Y') + 1),
            ]);

            if ($validator->fails()) {
                Log::error('Validación fallida', ['errors' => $validator->errors()->toArray()]);
                return back()->with('error', 'Error de validación: ' . $validator->errors()->first());
            }

            $resultado = DB::transaction(function () use ($request, $compra) {
                $unidadesCreadas = 0;
                $errores = [];

                foreach ($request->unidades as $index => $unidad) {
                    try {
                        $chasis = strtoupper(trim($unidad['nro_serie_chasis']));
                        $motor = strtoupper(trim($unidad['nro_motor']));

                        // Validar chasis único
                        if (UnidadFisica::where('nro_serie_chasis', $chasis)->exists()) {
                            $errores[] = "Chasis {$chasis} ya existe en el sistema.";
                            continue;
                        }

                        // Validar motor único
                        if (UnidadFisica::where('nro_motor', $motor)->exists()) {
                            $errores[] = "Motor {$motor} ya existe en el sistema.";
                            continue;
                        }

                        $detalleCompra = CompraDetalle::where('compra_id', $compra->id)
                            ->where('producto_id', $unidad['producto_id'])
                            ->first();

                        if (!$detalleCompra) {
                            $errores[] = "Producto ID {$unidad['producto_id']} no pertenece a esta compra.";
                            continue;
                        }

                        $unidadesExistentes = UnidadFisica::where('compra_id', $compra->id)
                            ->where('producto_id', $unidad['producto_id'])
                            ->count();

                        if ($unidadesExistentes + 1 > $detalleCompra->cantidad_pedida) {
                            $errores[] = "Chasis {$chasis} excede la cantidad pedida ({$detalleCompra->cantidad_pedida}) para este producto.";
                            continue;
                        }

                        $lote = Lote::firstOrCreate(
                            [
                                'compra_id' => $compra->id,
                                'producto_id' => $unidad['producto_id']
                            ],
                            [
                                'numero_lote' => 'LOT-' . str_replace('OC-', '', $compra->numero_orden) . '-' . date('YmdHis'),
                                'precio_compra_unitario' => $detalleCompra->precio_unitario,
                                'precio_venta_publico' => 0,
                                'precio_mayorista' => 0,
                                'moneda' => $compra->moneda,
                                'tipo_cambio' => $compra->tipo_cambio,
                                'fecha_fabricacion' => now(),
                                'created_by' => Auth::id()
                            ]
                        );

                        UnidadFisica::create([
                            'compra_id' => $compra->id,
                            'producto_id' => $unidad['producto_id'],
                            'lote_id' => $lote->id,
                            'nro_serie_chasis' => $chasis,
                            'nro_motor' => $motor,
                            'color_nombre' => $unidad['color_nombre'] ?? 'No especificado',
                            'anio_fabricacion' => $unidad['anio_fabricacion'] ?? date('Y'),
                            'anio_modelo' => $unidad['anio_modelo'] ?? date('Y'),
                            'estado_stock' => 'pendiente',
                            'created_by' => Auth::id(),
                        ]);

                        $unidadesCreadas++;
                        
                    } catch (\Exception $e) {
                        Log::error("Error procesando unidad {$index}", [
                            'error' => $e->getMessage(),
                            'unidad' => $unidad
                        ]);
                        $errores[] = "Error procesando unidad: " . $e->getMessage();
                    }
                }

                Log::info('Unidades creadas en transacción', ['creadas' => $unidadesCreadas]);

                // Actualizar cantidad recibida
                if ($unidadesCreadas > 0) {
                    $agrupado = collect($request->unidades)->groupBy('producto_id');
                    foreach ($agrupado as $productoId => $unidades) {
                        $cantidadRecibida = $unidades->count();
                        $detalle = CompraDetalle::where('compra_id', $compra->id)
                            ->where('producto_id', $productoId)
                            ->first();
                        
                        if ($detalle) {
                            $detalle->increment('cantidad_recibida', $cantidadRecibida);
                            Log::info('Cantidad recibida actualizada', [
                                'producto_id' => $productoId,
                                'nueva_cantidad' => $detalle->cantidad_recibida,
                                'incremento' => $cantidadRecibida
                            ]);
                        }
                    }
                }

                // Cambiar estado de la orden
                Log::info('Verificando cambio de estado', [
                    'unidadesCreadas' => $unidadesCreadas,
                    'estado_actual' => $compra->estado
                ]);

                if ($unidadesCreadas > 0 && $compra->estado === 'pendiente') {
                    $compra->update([
                        'estado' => 'confirmado',
                        'observaciones' => ($compra->observaciones ? $compra->observaciones . "\n" : '') .
                            "OC confirmada automáticamente por importación de {$unidadesCreadas} unidades el " . now() . " por " . (Auth::user()->username ?? 'sistema'),
                        'updated_by' => Auth::id(),
                    ]);
                    Log::info('Estado de orden actualizado a confirmado');
                }

                return ['creadas' => $unidadesCreadas, 'errores' => $errores];
            });

            Log::info('Resultado final de storeUnidades', [
                'creadas' => $resultado['creadas'],
                'errores' => $resultado['errores']
            ]);

            if (!empty($resultado['errores'])) {
                $mensaje = "Importación parcial: Se importaron {$resultado['creadas']} unidades, pero hay errores: " .
                    implode(', ', array_slice($resultado['errores'], 0, 3));

                if (count($resultado['errores']) > 3) {
                    $mensaje .= " y " . (count($resultado['errores']) - 3) . " más.";
                }

                return redirect()->route('ordenes-compras.index', $compra->numero_orden)
                    ->with('warning', $mensaje)
                    ->with('errores_detalle', $resultado['errores']);
            }

            return redirect()->route('ordenes-compras.index', $compra->numero_orden)
                ->with('success', "✓ {$resultado['creadas']} unidades importadas correctamente. La OC ha sido confirmada.");

        } catch (\Exception $e) {
            Log::error('Error crítico en storeUnidades', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return back()->with('error', 'Error al guardar las unidades: ' . $e->getMessage());
        }
    }


    /**incongnitas de aqui */

    public function validarRecepcion($numero_orden)
    {
        // 1° Buscamos la orden de compra
        $orden_compra = Compra::query()->where('numero_orden', $numero_orden)
                            ->with(['detalles_compra.producto',
                                    'unidadesFisicas' => function($query) {
                                        $query->where('estado_stock', 'en_recepcion');
                                    },  
                                    'proveedor','sucursal_destino'])->firstOrFail();
        // validamos que la mercaderia este en recepcion
        if($orden_compra->estado !== 'en_recepcion') {
            return back()->with('error', 'La orden de compra no se encuentra en estado "En Recepción"');
        }
        
        // Preparar datos para vehículos (con unidades físicas)
        $unidadesPorProducto = [];
        $productosGenerales = [];


        foreach ($orden_compra->detalles_compra as $detalle) {
            if ($detalle->producto->es_vehiculo == 1) {
                // Es vehículo - buscar sus unidades físicas
                $unidades = $orden_compra->unidadesFisicas->where('producto_id', $detalle->producto_id);
                
                if ($unidades->count() > 0) {
                    // Asegurar que sea un array de unidades
                    $unidadesArray = $unidades->map(function($u) {
                        return [
                            'id' => $u->id,
                            'producto_id' => $u->producto_id,
                            'nro_serie_chasis' => $u->nro_serie_chasis,
                            'nro_motor' => $u->nro_motor,
                            'color_nombre' => $u->color_nombre,
                            'anio_fabricacion' => $u->anio_fabricacion ?? date('Y'),
                            'estado_stock' => $u->estado_stock,
                        ];
                    })->values()->toArray(); // Asegurar que sea array plano
                    
                    $unidadesPorProducto[$detalle->producto_id] = [
                        'producto' => [
                            'id' => $detalle->producto->id,
                            'codigo_sku' => $detalle->producto->codigo_sku,
                            'nombre' => $detalle->producto->nombre,
                            'es_vehiculo' => $detalle->producto->es_vehiculo,
                        ],
                        'unidades' => $unidadesArray,
                        'cantidad_pedida' => $detalle->cantidad_pedida,
                    ];
                }
            } else {
                // Es producto general - no tiene unidades físicas individuales
                $productosGenerales[] = [
                    'id' => $detalle->id,
                    'producto' => [
                        'id' => $detalle->producto->id,
                        'codigo_sku' => $detalle->producto->codigo_sku,
                        'nombre' => $detalle->producto->nombre,
                        'es_vehiculo' => $detalle->producto->es_vehiculo,
                    ],
                    'cantidad_pedida' => $detalle->cantidad_pedida,
                    'cantidad_recibida' => $detalle->cantidad_recibida,
                ];
            }
        }
        
        $totalVehiculos = $orden_compra->unidadesFisicas->count();
        $totalProductosGenerales = collect($productosGenerales)->sum('cantidad_pedida');
        $totalUnidades = $totalVehiculos + $totalProductosGenerales;


        // return response()->json([
        //     'orden_compra' => $orden_compra,
        //     'unidades_por_producto' => $unidadesPorProducto,
        //     'productos_generales' => $productosGenerales,
        //     'total_vehiculos' => $totalVehiculos,
        //     'total_productos_generales' => $totalProductosGenerales,
        //     'total_unidades' => $totalUnidades,
        //     'sucursal_destino' => $orden_compra->sucursal_destino,
        //     'proveedor' => $orden_compra->proveedor,
        // ]);

        return Inertia::render('plataforma/operaciones/ordenescompras/validar-recepcion', [
            'orden_compra' => $orden_compra,
            'unidades_por_producto' => $unidadesPorProducto,
            'productos_generales' => $productosGenerales,
            'total_vehiculos' => $totalVehiculos,
            'total_productos_generales' => $totalProductosGenerales,
            'total_unidades' => $totalUnidades,
            'sucursal_destino' => $orden_compra->sucursal_destino,
            'proveedor' => $orden_compra->proveedor,
        ]);
    }


    public function iniciarRecepcion(Request $request, $numero_orden)
    {
        try {
            $compra = Compra::where('numero_orden', $numero_orden)->first();
            
            if (!$compra) {
                return back()->with('error', 'Orden de compra no encontrada');
            }

            // Verificar que la orden esté en estado 'en_transito'
            if ($compra->estado !== 'en_transito') {
                return back()->with('error', 'La orden debe estar en estado "En Tránsito" para iniciar la recepción.');
            }

            // Cargar detalles con productos
            $compra->load(['detalles_compra.producto']);

            // ============================================================
            // 1. VERIFICAR PRODUCTOS GENERALES (los que no son vehículos)
            // Usamos cantidad_pedida porque pueden no tener cantidad_recibida
            // ============================================================
            $productosPendientes = 0;
            foreach ($compra->detalles_compra as $detalle) {
                if ($detalle->producto && $detalle->producto->es_vehiculo == 0) {
                    // Para productos generales, la cantidad a recepcionar es la cantidad_pedida
                    $cantidadARecepcionar = $detalle->cantidad_recibida > 0 
                        ? $detalle->cantidad_recibida 
                        : $detalle->cantidad_pedida;
                    
                    // Calcular cuánto ya ha sido asignado a LPN
                    $yaRecepcionado = LpnContenido::where('producto_id', $detalle->producto_id)
                        ->where('compra_detalle_id', $detalle->id)
                        ->whereNull('unidad_fisica_id')
                        ->sum('cantidad');
                    
                    $pendiente = $cantidadARecepcionar - $yaRecepcionado;
                    $productosPendientes += $pendiente;
                }
            }

            // ============================================================
            // 2. VERIFICAR VEHÍCULOS EN TRÁNSITO
            // ============================================================
            $vehiculosEnTransito = UnidadFisica::where('compra_id', $compra->id)
                ->where('estado_stock', 'en_transito')
                ->count();

            // ============================================================
            // 3. LÓGICA DE VALIDACIÓN
            // ============================================================
            $noHayNada = ($vehiculosEnTransito === 0 && $productosPendientes === 0);

            if ($noHayNada) {
                // Log para depuración
                \Log::info('No hay productos pendientes', [
                    'compra_id' => $compra->id,
                    'vehiculos_en_transito' => $vehiculosEnTransito,
                    'productos_pendientes' => $productosPendientes,
                    'detalles' => $compra->detalles_compra->map(function($d) {
                        return [
                            'producto_id' => $d->producto_id,
                            'es_vehiculo' => $d->producto->es_vehiculo ?? null,
                            'cantidad_pedida' => $d->cantidad_pedida,
                            'cantidad_recibida' => $d->cantidad_recibida
                        ];
                    })
                ]);
                
                return back()->with('error', 'No hay productos ni vehículos pendientes de recepción en esta orden de compra.');
            }

            // ============================================================
            // 4. ACTUALIZAR ESTADOS
            // ============================================================
            $mensajePartes = [];
            
            // Actualizar vehículos de 'en_transito' a 'en_recepcion'
            if ($vehiculosEnTransito > 0) {
                $unidadesActualizadas = UnidadFisica::where('compra_id', $compra->id)
                    ->where('estado_stock', 'en_transito')
                    ->update([
                        'estado_stock' => 'en_recepcion', 
                        'updated_by' => Auth::id(),
                    ]);
                $mensajePartes[] = "{$unidadesActualizadas} vehículos en recepción";
            }
            
            if ($productosPendientes > 0) {
                $mensajePartes[] = "{$productosPendientes} productos generales pendientes";
            }

            // Actualizar el estado de la orden
            $compra->update([
                'estado' => 'en_recepcion',
                'observaciones' => ($compra->observaciones ? $compra->observaciones . "\n" : '') .
                    "OC en recepción el " . now() . " por " . (Auth::user()->username ?? 'sistema'),
                'updated_by' => Auth::id(),
            ]);

            Log::info('Orden en recepción', [
                'numero_orden' => $compra->numero_orden,
                'vehiculos_actualizados' => $vehiculosEnTransito,
                'productos_pendientes' => $productosPendientes
            ]);

            $mensaje = "Orden de compra en recepción correctamente. " . implode(" y ", $mensajePartes) . ".";
            return back()->with('success', $mensaje);

        } catch (\Exception $e) {
            Log::error('Error crítico al iniciar la recepción de la orden de compra', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return back()->with('error', 'Error al iniciar la recepción de la orden: ' . $e->getMessage());
        }
    }


   public function comfirmarRecepcion(Request $request, $numero_orden)
    {
        $compra = Compra::where('numero_orden', $numero_orden)->first();
            
        if (!$compra) {
            return back()->with('error', 'Orden de compra no encontrada');
        }

        if ($compra->estado !== 'en_recepcion') {
            return back()->with('error', 'La orden debe estar en estado "En Recepción" para confirmar la recepción.');
        }

        $request->validate([
            'unidades' => 'required|array',
            'unidades.*.tipo' => 'required|in:vehiculo,producto',
            'unidades.*.id' => 'required|integer',
            'unidades.*.estado' => 'required|in:recibido,defectuoso,faltante',
            'unidades.*.cantidad_recibida' => 'required_if:tipo,producto|nullable|integer|min:0',
            'unidades.*.observacion' => 'nullable|string|max:500',
        ]);

        DB::beginTransaction();    

        try {
            $unidadesRecibidas = 0;
            $unidadesDefectuosas = 0;
            $unidadesFaltantes = 0;
            $observacionesGenerales = [];

            // Cargar detalles de compra para obtener precios
            $compra->load('detalles_compra');

            foreach ($request->unidades as $unidadData) {
                if ($unidadData['tipo'] === 'vehiculo') {
                    $unidad = UnidadFisica::find($unidadData['id']);
                    
                    if (!$unidad) {
                        throw new \Exception("Vehículo no encontrado con ID: {$unidadData['id']}");
                    }
                    
                    // Obtener el precio del detalle de compra
                    $detalleCompra = $compra->detalles_compra->firstWhere('producto_id', $unidad->producto_id);
                    $precioUnitario = $detalleCompra?->precio_unitario ?? 0;
                    
                    if ($unidadData['estado'] === 'recibido') {
                        $unidad->update([
                            'estado_stock' => 'disponible',
                            'updated_by' => Auth::id(),
                        ]);
                        $unidadesRecibidas++;
                        
                        // ✅ REGISTRAR EN KARDEX (ENTRADA POR COMPRA)
                        KardexService::registrarEntrada(
                            producto_id: $unidad->producto_id,
                            sucursal_id: $compra->sucursal_destino_id,
                            cantidad: 1,
                            costo_unitario: $precioUnitario,
                            tipo_movimiento: 'ENTRADA_COMPRA',
                            referencia_type: Compra::class,
                            referencia_id: $compra->id,
                            lote_id: $unidad->lote_id,
                            unidad_fisica_id: $unidad->id
                        );
                    } 
                    elseif ($unidadData['estado'] === 'defectuoso') {
                        $unidad->update([
                            'estado_stock' => 'defectuoso',
                            'updated_by' => Auth::id(),
                        ]);
                        $unidadesDefectuosas++;
                        
                        // Registrar en Kardex igualmente (producto defectuoso sigue siendo inventario)
                        KardexService::registrarEntrada(
                            producto_id: $unidad->producto_id,
                            sucursal_id: $compra->sucursal_destino_id,
                            cantidad: 1,
                            costo_unitario: $precioUnitario,
                            tipo_movimiento: 'ENTRADA_COMPRA',
                            referencia_type: Compra::class,
                            referencia_id: $compra->id,
                            lote_id: $unidad->lote_id,
                            unidad_fisica_id: $unidad->id
                        );
                        
                        if (!empty($unidadData['observacion'])) {
                            $observacionesGenerales[] = "Vehículo {$unidad->nro_serie_chasis}: {$unidadData['observacion']}";
                        }
                    } 
                    elseif ($unidadData['estado'] === 'faltante') {
                        $unidad->update([
                            'estado_stock' => 'faltante',
                            'updated_by' => Auth::id(),
                        ]);
                        $unidadesFaltantes++;
                        $observacionesGenerales[] = "Vehículo {$unidad->nro_serie_chasis}: No se recibió físicamente";
                    }
                } 
                else {
                    // Procesar producto general
                    $detalle = CompraDetalle::with('producto')->find($unidadData['id']);
                    
                    if (!$detalle) {
                        throw new \Exception("Detalle de compra no encontrado con ID: {$unidadData['id']}");
                    }
                    
                    $cantidadRecibida = $unidadData['cantidad_recibida'] ?? 0;
                    
                    if ($cantidadRecibida > $detalle->cantidad_pedida) {
                        throw new \Exception("La cantidad recibida para {$detalle->producto->nombre} excede la cantidad pedida");
                    }
                    
                    if ($unidadData['estado'] === 'recibido') {
                        $detalle->update([
                            'cantidad_recibida' => $cantidadRecibida,
                            'updated_by' => Auth::id(),
                        ]);
                        $unidadesRecibidas += $cantidadRecibida;
                        
                        // ✅ REGISTRAR EN KARDEX (ENTRADA POR COMPRA - PRODUCTO GENERAL)
                        if ($cantidadRecibida > 0) {
                            KardexService::registrarEntrada(
                                producto_id: $detalle->producto_id,
                                sucursal_id: $compra->sucursal_destino_id,
                                cantidad: $cantidadRecibida,
                                costo_unitario: $detalle->precio_unitario,
                                tipo_movimiento: 'ENTRADA_COMPRA',
                                referencia_type: Compra::class,
                                referencia_id: $compra->id,
                                lote_id: $detalle->lote_id
                            );
                        }
                    } 
                    elseif ($unidadData['estado'] === 'defectuoso') {
                        $detalle->update([
                            'cantidad_recibida' => $cantidadRecibida,
                            'updated_by' => Auth::id(),
                        ]);
                        $unidadesDefectuosas += $cantidadRecibida;
                        
                        if ($cantidadRecibida > 0) {
                            KardexService::registrarEntrada(
                                producto_id: $detalle->producto_id,
                                sucursal_id: $compra->sucursal_destino_id,
                                cantidad: $cantidadRecibida,
                                costo_unitario: $detalle->precio_unitario,
                                tipo_movimiento: 'ENTRADA_COMPRA',
                                referencia_type: Compra::class,
                                referencia_id: $compra->id,
                                lote_id: $detalle->lote_id
                            );
                        }
                        
                        if (!empty($unidadData['observacion'])) {
                            $observacionesGenerales[] = "Producto {$detalle->producto->nombre}: {$unidadData['observacion']}";
                        }
                    } 
                    elseif ($unidadData['estado'] === 'faltante') {
                        $observacionesGenerales[] = "Producto {$detalle->producto->nombre}: No se recibió ninguna unidad";
                    }
                }
            }

            // Calcular totales
            $totalPedido = $compra->detalles_compra->sum('cantidad_pedida');
            $totalRecibido = $unidadesRecibidas + $unidadesDefectuosas;
            
            if ($totalRecibido == 0) {
                $nuevoEstado = 'cancelado';
                $mensaje = "❌ Recepción fallida. Ninguna unidad fue recibida.";
            } elseif ($totalRecibido == $totalPedido) {
                $nuevoEstado = 'recibido';
                $mensaje = "✅ Recepción completada exitosamente. Todas las unidades recibidas.";
            } else {
                $nuevoEstado = 'recibido_parcial';
                $mensaje = "⚠️ Recepción parcial. Faltan " . ($totalPedido - $totalRecibido) . " unidades.";
            }

            $observacionesCompra = $compra->observaciones;
            if (!empty($observacionesGenerales)) {
                $observacionesCompra = ($observacionesCompra ? $observacionesCompra . "\n\n--- RECEPCIÓN ---\n" : "--- RECEPCIÓN ---\n") 
                                    . implode("\n", $observacionesGenerales);
            }

            $compra->update([
                'estado' => $nuevoEstado,
                'fecha_llegada_real' => now(),
                'observaciones' => $observacionesCompra,
                'updated_by' => Auth::id(),
            ]);

            DB::commit();

            return redirect()->route('ordenes-compras.index')
                ->with('success', $mensaje)
                ->with('stats', [
                    'recibidas' => $unidadesRecibidas,
                    'defectuosas' => $unidadesDefectuosas,
                    'faltantes' => $unidadesFaltantes,
                ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->route('ordenes-compras.index')->with('error', 'Error al procesar la recepción: ' . $e->getMessage());
        }
    }

    /**incongnitas de aqui */
    public function unidadesRecibidas($numero_orden)
    {
        $ordencompra = Compra::where('numero_orden', $numero_orden)->firstOrFail();
        // Cargar relaciones necesarias
        $ordencompra->load([
            'proveedor:id,razon_social,ruc',
            'sucursal_destino:id,nombre',
            'detalles_compra.producto',
            'detalles_compra.lote',
            'unidadesFisicas' => function($query) {
                $query->with(['lote:id,numero_lote', 'producto', 'lpnContenidos.contenedorLpn'])
                    ->orderBy('created_at', 'desc');
            }
        ]);

        // Procesar vehículos (unidades físicas individuales)
        $vehiculos = $ordencompra->unidadesFisicas->filter(function($unidad) {
            return $unidad->producto && $unidad->producto->es_vehiculo == 1;
        })->map(function($unidad) {
            $lpnContenido = $unidad->lpnContenidos->first();
            
            return [
                'id' => $unidad->id,
                'compra_id' => $unidad->compra_id,
                'producto_id' => $unidad->producto_id,
                'lote_id' => $unidad->lote_id,
                'nro_serie_chasis' => $unidad->nro_serie_chasis,
                'nro_motor' => $unidad->nro_motor,
                'color_nombre' => $unidad->color_nombre,
                'anio_fabricacion' => $unidad->anio_fabricacion,
                'anio_modelo' => $unidad->anio_modelo,
                'estado_stock' => $unidad->estado_stock,
                'created_at' => $unidad->created_at,
                'updated_at' => $unidad->updated_at,
                'empaquetado' => !is_null($lpnContenido),
                'lpn_codigo' => $lpnContenido?->contenedorLpn?->codigo_lpn,
                'lpn_id' => $lpnContenido?->contenedor_lpn_id,
                'lote' => $unidad->lote ? [
                    'id' => $unidad->lote->id,
                    'numero_lote' => $unidad->lote->numero_lote,
                ] : null,
                'producto' => [
                    'id' => $unidad->producto->id,
                    'nombre' => $unidad->producto->nombre,
                    'codigo_sku' => $unidad->producto->codigo_sku,
                    'codigo_barras' => $unidad->producto->codigo_barras,
                    'es_vehiculo' => $unidad->producto->es_vehiculo,
                ],
            ];
        })->values();

        // ✅ CORREGIDO: Procesar productos generales con empaquetado y lpn_codigo
        $productosGenerales = [];
        foreach ($ordencompra->detalles_compra as $detalle) {
            if ($detalle->producto && $detalle->producto->es_vehiculo == 0 && $detalle->cantidad_recibida > 0) {
                
                // ✅ Calcular cantidad empaquetada filtrando por compra_detalle_id
                $cantidadEmpaquetada = LpnContenido::whereHas('contenedorLpn', function($q) use ($ordencompra) {
                        $q->where('sucursal_id', $ordencompra->sucursal_destino_id); // ✅ CORREGIDO
                    })
                    ->where('producto_id', $detalle->producto_id)
                    ->where('compra_detalle_id', $detalle->id)
                    ->sum('cantidad');
                
                // ✅ Obtener los LPNs donde está empaquetado este producto
                $lpnContenidos = LpnContenido::whereHas('contenedorLpn', function($q) use ($ordencompra) { // ✅ CORREGIDO
                        $q->where('sucursal_id', $ordencompra->sucursal_destino_id); // ✅ CORREGIDO
                    })
                    ->where('producto_id', $detalle->producto_id)
                    ->where('compra_detalle_id', $detalle->id)
                    ->with('contenedorLpn')
                    ->get();
                
                // ✅ Determinar si está empaquetado (tiene al menos un LPN)
                $empaquetado = $lpnContenidos->isNotEmpty();
                
                // ✅ Obtener los códigos LPN (pueden ser múltiples)
                $lpnCodigos = $lpnContenidos->pluck('contenedorLpn.codigo_lpn')->implode(', ');
                
                $productosGenerales[] = [
                    'id' => $detalle->id,
                    'producto_id' => $detalle->producto_id,
                    'producto_nombre' => $detalle->producto->nombre,
                    'codigo_sku' => $detalle->producto->codigo_sku,
                    'codigo_barras' => $detalle->producto->codigo_barras,
                    'lote_id' => $detalle->lote_id,
                    'lote_numero' => $detalle->lote?->numero_lote ?? 'Sin lote',
                    'cantidad_pedida' => $detalle->cantidad_pedida,
                    'cantidad_recibida' => $detalle->cantidad_recibida,
                    'cantidad_empaquetada' => $cantidadEmpaquetada,
                    'cantidad_pendiente' => $detalle->cantidad_recibida - $cantidadEmpaquetada,
                    'precio_unitario' => $detalle->precio_unitario,
                    // ✅ CAMPOS AGREGADOS
                    'empaquetado' => $empaquetado,
                    'lpn_codigo' => $lpnCodigos ?: null,
                ];
            }
        }

        // LPNs existentes en esta sucursal
        $lpnsDisponibles = ContenedorLpn::where('sucursal_id', $ordencompra->sucursal_destino_id)
            ->whereIn('estado', ['VACIO', 'CON_STOCK'])
            ->with(['contenidos' => function($q) {
                $q->with('producto');
            }])
            ->orderBy('codigo_lpn')
            ->get()
            ->map(function($lpn) {
                return [
                    'id' => $lpn->id,
                    'codigo_lpn' => $lpn->codigo_lpn,
                    'estado' => $lpn->estado,
                    'tipo_lpn' => $lpn->tipo_lpn,
                    'contenidos' => $lpn->contenidos->map(function($contenido) {
                        return [
                            'producto_id' => $contenido->producto_id,
                            'producto_nombre' => $contenido->producto?->nombre,
                            'cantidad' => $contenido->cantidad,
                            'unidad_fisica_id' => $contenido->unidad_fisica_id,
                        ];
                    }),
                ];
            });

        // Ubicaciones disponibles
        $ubicaciones = Ubicacion::where('sucursal_id', $ordencompra->sucursal_destino_id)
            ->where('estado', 'LIBRE')
            ->orderBy('pasillo')
            ->orderBy('rack')
            ->orderBy('nivel')
            ->get(['id', 'codigo_barras', 'pasillo', 'rack', 'nivel', 'estado']);

        $stats = [
            'total_vehiculos' => $vehiculos->count(),
            'total_vehiculos_recibidos' => $vehiculos->count(),
            'total_vehiculos_defectuosos' => 0,
            'vehiculos_empaquetados' => $vehiculos->where('empaquetado', true)->count(),
            'total_productos' => collect($productosGenerales)->sum('cantidad_recibida'),
            'total_productos_empaquetados' => collect($productosGenerales)->sum('cantidad_empaquetada'),
            'total_productos_items' => count($productosGenerales),
        ];

        return Inertia::render('plataforma/operaciones/ordenescompras/unidades-recibidas', [
            'compra' => $ordencompra,
            'vehiculos' => $vehiculos,
            'productosGenerales' => $productosGenerales,
            'lpnsDisponibles' => $lpnsDisponibles,
            'ubicaciones' => $ubicaciones,
            'stats' => $stats,
        ]);
    }

    
}
