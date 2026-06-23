<?php

namespace App\Http\Controllers\Logistica;

use App\Http\Controllers\Controller;
use App\Models\Logistica\Transferencia;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use App\Models\General\Sucursal;
use App\Models\Inventario\Producto;
use App\Models\Logistica\DetalleTransferencia;
use App\Models\Inventario\UnidadFisica;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use App\Models\Logistica\ContenedorLpn;
use App\Models\Logistica\LpnContenido;
use App\Models\Compras\GuiasRemision;
use App\Services\SunatSimulator;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Validation\Rule;
use App\Models\Inventario\Lote;
use App\Models\Logistica\LpnTrazabilidad;
use App\Models\Inventario\Kardex;
use App\Models\Compras\CompraDetalle;


class TransferenciaController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $canViewAll = $user->can('transferencias.view');
        $sucursalId = $user->sucursal_id;

        $query = Transferencia::with([
            'sucursalConStock:id,codigo,ruc,nombre,direccion,email_contacto,ciudad',
            'sucursalSinStock:id,codigo,ruc,nombre,direccion,email_contacto,ciudad',
            'sucursalSolicitante:id,codigo,ruc,nombre,direccion,email_contacto,ciudad',
            'solicitante:id,nombres,apellidos,username',
            'aprobador:id,nombres,apellidos,username',
            'detalleTransferencia.producto:id,codigo_sku,codigo_barras,nombre',
            'detalleTransferencia.lote:id,numero_lote',
            'detalleTransferencia.unidadFisica:id,nro_serie_chasis,nro_motor',
            'detalleTransferencia.contenedorLpn:id,codigo_lpn'
        ])->orderBy('created_at', 'desc');

        if (!$canViewAll) {
            $query->where(function ($q) use ($sucursalId) {
                $q->where('sucursal_con_stock_id', $sucursalId)
                ->orWhere('sucursal_sin_stock_id', $sucursalId)
                ->orWhere('sucursal_solicitante_id', $sucursalId);
            });
        }

        $transferencia = $query->get();
        // return response()->json([
        //     'transferencia' => $transferencia,
        //     'user_sucursal_id' => $sucursalId,
        //     'can_view_all' => $canViewAll,
        // ]);
        return Inertia::render('plataforma/logistica/transferencia/index', [
            'transferencia' => $transferencia,
            'user_sucursal_id' => $sucursalId,
            'can_view_all' => $canViewAll,
        ]);
    }

    public function show($codigo_transferencia)
    {
        $transferencia = Transferencia::with([
            'sucursalConStock:id,codigo,ruc,nombre,direccion,email_contacto,ciudad',
            'sucursalSinStock:id,codigo,ruc,nombre,direccion,email_contacto,ciudad',
            'sucursalSolicitante:id,codigo,ruc,nombre,direccion,email_contacto,ciudad',
            'solicitante:id,nombres,apellidos,username',
            'aprobador:id,nombres,apellidos,username',
            'rechazado_por:id,nombres,apellidos,username',
            'cargado_por:id,nombres,apellidos,username',
            'enviado_por:id,nombres,apellidos,username',
            'recibido_por:id,nombres,apellidos,username',
            'creado_por:id,nombres,apellidos,username',
            'cancelado_por:id,nombres,apellidos,username',            
            'actualizado_por:id,nombres,apellidos,username',
            'eliminado_por:id,nombres,apellidos,username',
            'detalleTransferencia.producto:id,codigo_sku,codigo_barras,nombre',
            'detalleTransferencia.lote:id,numero_lote',
            'detalleTransferencia.contenedorLpn:id,codigo_lpn',
            'detalleTransferencia.contenedorLpn.contenidos.unidadFisica',
            'detalleTransferencia.contenedorLpn.contenidos.producto',
            'detalleTransferencia.contenedorLpn.contenidos.lote'
        ])->where('codigo_transferencia', $codigo_transferencia)->first();

        if (!$transferencia) {
            abort(404, 'Transferencia no encontrada');
        }

        // Procesar los detalles para incluir las unidades físicas
        foreach ($transferencia->detalleTransferencia as $detalle) {
            $unidades = [];
            
            // Si el detalle tiene un LPN asociado
            if ($detalle->contenedorLpn) {
                foreach ($detalle->contenedorLpn->contenidos as $contenido) {
                    // Solo incluir unidades del mismo producto
                    if ($contenido->producto_id == $detalle->producto_id) {
                        if ($contenido->unidadFisica) {
                            $unidades[] = [
                                'id' => $contenido->unidadFisica->id,
                                'nro_serie_chasis' => $contenido->unidadFisica->nro_serie_chasis,
                                'nro_motor' => $contenido->unidadFisica->nro_motor,
                                'color_nombre' => $contenido->unidadFisica->color_nombre,
                            ];
                        }
                    }
                }
            }
            
            // Agregar las unidades al detalle (no se guarda en BD, solo para la vista)
            $detalle->unidades_fisicas = $unidades;
        }

        // Para depuración - comenta cuando funcione
        //return response()->json($transferencia);

        return Inertia::render('plataforma/logistica/transferencia/show', [
            'detalle_transferencia' => $transferencia,
        ]);
    }

    public function create()
    {
        $user = Auth::user();
        $sucursales = Sucursal::where('esta_activo', true)
            ->get(['id', 'nombre', 'ciudad']);
        $productos = Producto::where('esta_activo', true)
            ->select('id', 'codigo_sku', 'nombre', 'unidad_medida')
            ->get();
        // return response()->json([
        //     'sucursales' => $sucursales,
        //     'productos' => $productos,
        //     'userSucursalId' => $user->sucursal_id,
        // ]);
        return Inertia::render('plataforma/logistica/transferencia/create',[
            'sucursales' => $sucursales,
            'productos' => $productos,
            'userSucursalId' => $user->sucursal_id,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'tipo_solicitud' => 'required|in:ENVIO,SOLICITUD',
            // Nuevos campos obligatorios
            'sucursal_con_stock_id' => 'required|exists:sucursales,id',
            'sucursal_sin_stock_id' => 'required|exists:sucursales,id|different:sucursal_con_stock_id',
            'sucursal_solicitante_id' => 'nullable|exists:sucursales,id',
            'motivo' => 'required|in:reposicion,venta,traslado,devolucion,otro',
            'observaciones' => 'nullable|string|max:500',
            'fecha_requerida' => 'nullable|date|after_or_equal:today',
            'detalles' => 'required|array|min:1',
            'detalles.*.producto_id' => 'required|exists:productos,id',
            'detalles.*.lote_id' => 'nullable|exists:lotes,id',
            'detalles.*.unidad_fisica_id' => 'nullable|exists:unidad_fisicas,id',
            'detalles.*.cantidad' => 'required|integer|min:1',
        ]);

        // Validación adicional: para SOLICITUD, sucursal_solicitante_id es obligatorio
        if ($request->tipo_solicitud === 'SOLICITUD' && !$request->sucursal_solicitante_id) {
            return redirect()->back()
                ->withErrors(['error' => 'Para solicitudes, debe especificar la sucursal solicitante'])
                ->withInput();
        }

        // Validación adicional: para SOLICITUD, sucursal_solicitante_id no puede ser igual a sucursal_con_stock_id
        if ($request->tipo_solicitud === 'SOLICITUD' && $request->sucursal_solicitante_id === $request->sucursal_con_stock_id) {
            return redirect()->back()
                ->withErrors(['error' => 'No puedes solicitar stock a tu propia sucursal'])
                ->withInput();
        }

        // Validación adicional: para ENVIO, sucursal_solicitante_id debe ser null
        if ($request->tipo_solicitud === 'ENVIO' && $request->sucursal_solicitante_id !== null) {
            return redirect()->back()
                ->withErrors(['error' => 'Para envíos, no se debe especificar sucursal solicitante'])
                ->withInput();
        }

        $user = Auth::user();

        try {
            DB::beginTransaction();

            // Generar código único de transferencia según el tipo
            $tipoPrefijo = $request->tipo_solicitud === 'SOLICITUD' ? 'SOL' : 'TRF';
            $codigo = $this->generateCodigoTransferencia($tipoPrefijo);

            // Crear la transferencia con los nuevos campos
            $transferencia = Transferencia::create([
                'codigo_transferencia' => $codigo,
                // Nuevos campos
                'sucursal_con_stock_id' => $request->sucursal_con_stock_id,
                'sucursal_sin_stock_id' => $request->sucursal_sin_stock_id,
                'sucursal_solicitante_id' => $request->sucursal_solicitante_id ?? null,
                'estado' => 'aprobado',
                'fecha_envio' => null,
                'fecha_recepcion' => null,
                'motivo' => $request->motivo,
                'tipo_solicitud' => $request->tipo_solicitud,
                'solicitado_por' => $request->tipo_solicitud === 'SOLICITUD' ? $user->id : null,
                'aprobado_por' => null,
                'fecha_solicitud' => $request->tipo_solicitud === 'SOLICITUD' ? now() : null,
                'fecha_aprobacion' => null,
                'fecha_requerida' => $request->fecha_requerida,
                'motivo_rechazo' => null,
                'observaciones' => $request->observaciones,
                'created_by' => $user->id,
                'updated_by' => null,
            ]);

            // Crear los detalles de la transferencia
            foreach ($request->detalles as $detalle) {
                // Si seleccionó una unidad física específica, marcarla como "separado"
                if (!empty($detalle['unidad_fisica_id'])) {
                    $unidad = UnidadFisica::find($detalle['unidad_fisica_id']);
                    if ($unidad && $unidad->estado_stock === 'disponible') {
                        $unidad->update(['estado_stock' => 'separado']);
                    }
                }

                DetalleTransferencia::create([
                    'transferencia_id' => $transferencia->id,
                    'contenedor_lpn_id' => null,
                    'producto_id' => $detalle['producto_id'],
                    'lote_id' => $detalle['lote_id'] ?? null,
                    'unidad_fisica_id' => $detalle['unidad_fisica_id'] ?? null,
                    'cantidad' => $detalle['cantidad'],
                    'created_by' => $user->id,
                    'updated_by' => null,
                ]);
            }

            DB::commit();

            $mensaje = $request->tipo_solicitud === 'SOLICITUD'
                ? 'Solicitud de transferencia creada exitosamente'
                : 'Transferencia creada exitosamente';

            return redirect()->route('transferencias.index')
                ->with('success', $mensaje);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error al crear transferencia: ' . $e->getMessage(), [
                'user_id' => $user->id,
                'request_data' => $request->except('detalles')
            ]);

            return redirect()->back()
                ->withErrors(['error' => 'Error al crear la transferencia: ' . $e->getMessage()])
                ->withInput();
        }
    }

    private function generateCodigoTransferencia(string $tipo = 'TRF'): string
    {
        $year = date('Y');
        $month = date('m');

        // Buscar el último código del mismo tipo y mismo mes/año
        $last = Transferencia::where('codigo_transferencia', 'like', "{$tipo}-{$year}{$month}-%")
            ->orderBy('id', 'desc')
            ->first();

        if ($last) {
            // Extraer el número de 4 dígitos al final
            preg_match('/-(\d{4})$/', $last->codigo_transferencia, $matches);
            $lastNumber = isset($matches[1]) ? intval($matches[1]) : 0;
            $number = $lastNumber + 1;
        } else {
            $number = 1;
        }

        // Formato: TRF-202606-0001 o SOL-202606-0001
        return $tipo . '-' . $year . $month . '-' . str_pad($number, 4, '0', STR_PAD_LEFT);
    }

    public function aprobarSolicitud($codigo_transferencia)
    {
        $solicitud = Transferencia::where('codigo_transferencia', $codigo_transferencia)->firstOrFail();

        // Validar que sea una solicitud
        if ($solicitud->tipo_solicitud !== 'SOLICITUD') {
            return redirect()->back()->withErrors(['error' => 'Solo se pueden aprobar solicitudes']);
        }

        // Validar que esté pendiente
        if ($solicitud->estado !== 'pendiente') {
            return redirect()->back()->withErrors(['error' => 'Esta solicitud ya fue procesada']);
        }

        // Validar que el usuario sea de la sucursal que tiene el stock (proveedor)
        $user = Auth::user();
        if ($solicitud->sucursal_con_stock_id !== $user->sucursal_id) {
            return redirect()->back()->withErrors(['error' => 'No tienes permiso para aprobar esta solicitud']);
        }

        DB::beginTransaction();

        try {
            // 1. Actualizar la solicitud original
            $solicitud->update([
                'estado' => 'aprobado',
                'aprobado_por' => $user->id,
                'fecha_aprobacion' => now(),
            ]);

            // 2. Generar código para el nuevo envío
            $codigoEnvio = $this->generateCodigoTransferencia('TRF');

            // 3. Crear el ENVÍO basado en la solicitud
            $envio = Transferencia::create([
                'codigo_transferencia' => $codigoEnvio,
                'tipo_solicitud' => 'ENVIO',
                // El origen del envío es quien tiene el stock (proveedor)
                'sucursal_con_stock_id' => $solicitud->sucursal_con_stock_id,
                // El destino del envío es quien solicitó (quien recibirá)
                'sucursal_sin_stock_id' => $solicitud->sucursal_solicitante_id,
                'sucursal_solicitante_id' => null,
                'estado' => 'aprobado', // Estado inicial del envío
                'fecha_envio' => null,
                'fecha_recepcion' => null,
                'motivo' => $solicitud->motivo,
                'solicitado_por' => null,
                'aprobado_por' => $user->id,
                'fecha_solicitud' => null,
                'fecha_aprobacion' => now(),
                'fecha_requerida' => null,
                'motivo_rechazo' => null,
                'observaciones' => "Derivado de solicitud: {$solicitud->codigo_transferencia}",
                'created_by' => $user->id,
                'updated_by' => null,
            ]);

            // 4. Copiar los detalles de la solicitud al envío
            foreach ($solicitud->detalleTransferencia as $detalle) {
                DetalleTransferencia::create([
                    'transferencia_id' => $envio->id,
                    'contenedor_lpn_id' => $detalle->contenedor_lpn_id,
                    'producto_id' => $detalle->producto_id,
                    'lote_id' => $detalle->lote_id,
                    'unidad_fisica_id' => $detalle->unidad_fisica_id,
                    'cantidad' => $detalle->cantidad,
                    'created_by' => $user->id,
                    'updated_by' => null,
                ]);
            }

            DB::commit();

            return redirect()->route('transferencias.index')
                ->with('success', "Solicitud aprobada. Se ha creado el envío: {$codigoEnvio}");

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error al aprobar solicitud: ' . $e->getMessage());

            return redirect()->back()
                ->withErrors(['error' => 'Error al aprobar la solicitud: ' . $e->getMessage()]);
        }
    }

    public function rechazarSolicitud(Request $request, $codigo_transferencia)
    {
        $transferencia = Transferencia::where('codigo_transferencia', $codigo_transferencia)->first();

        if (!$transferencia) {
            return redirect()->back()->withErrors(['error' => 'Transferencia no encontrada']);
        }

        $request->validate([
            'motivo_rechazo' => 'required|string|max:500',
        ]);

        $transferencia->update([
            'estado' => 'cancelado',
            'rechazado_por' => Auth::id(),
            'fecha_rechazo' => now(),
            'motivo_rechazo' => $request->motivo_rechazo,
            'updated_by' => Auth::id(),
        ]);

        return redirect()->route('transferencias.index')
            ->with('success', "Solicitud rechazada correctamente");
    }

    public function cancelarTransferencia(Request $request, $codigo_transferencia)
    {
        $transferencia = Transferencia::where('codigo_transferencia', $codigo_transferencia)->first();

        if (!$transferencia) {
            return redirect()->back()->withErrors(['error' => 'Transferencia no encontrada']);
        }

        $request->validate([
            'motivo_cancelacion' => 'required|string|max:500',
        ]);

        $transferencia->update([
            'estado' => 'cancelado',
            'cancelado_por' => Auth::id(),
            'fecha_cancelacion' => now(),
            'motivo_cancelacion' => $request->motivo_cancelacion,
            'updated_by' => Auth::id(),
        ]);

        return redirect()->route('transferencias.index')
            ->with('success', "Transferencia cancelada correctamente");
    }

    public function cargarTransferencia($codigo_transferencia)
    {
        $transferencia = Transferencia::query()
            ->with(['sucursalConStock:id,nombre','sucursalSinStock:id,nombre',

                'detalleTransferencia' => function ($query) {
                    $query->with(['producto:id,codigo_sku,nombre,unidad_medida,es_vehiculo,maneja_lote'
                    ]);
                }
            ])->where('codigo_transferencia', $codigo_transferencia)->firstOrFail();

        // Actualizamos el estado de la transferencia de aprobado a en Picking
        $transferencia->update([
            'estado' => 'en_picking',
            'cargado_por' => auth()->id(),
            'fecha_cargado' => now(),
        ]);    

        //Validar estado si es solitud o envio
        if (!$transferencia->aprobado_por && $transferencia->tipo_solicitud === 'SOLICITUD') {
            abort(403, 'La transferencia aún no ha sido aprobada.');
        }else if($transferencia->estado_envio !== null && $transferencia->tipo_solicitud === 'ENVIO'){
            abort(403, 'La transferencia ya ha sido enviada.');
        }

        return Inertia::render('plataforma/logistica/transferencia/carga',
            [
                'transferencia' => [
                    'id' => $transferencia->id,
                    'codigo_transferencia' => $transferencia->codigo_transferencia,
                    'sucursal_con_stock' => $transferencia->sucursalConStock?->nombre,
                    'sucursal_sin_stock' => $transferencia->sucursalSinStock?->nombre,
                    'estado' => $transferencia->estado,
                ],

                'detalles' => $transferencia->detalleTransferencia->map(
                    fn($detalleTransferencia) => [
                        'id' => $detalleTransferencia->id,
                        'producto_id' => $detalleTransferencia->producto_id,
                        'sku' => $detalleTransferencia->producto->codigo_sku,
                        'producto' => $detalleTransferencia->producto->nombre,
                        'unidad_medida' => $detalleTransferencia->producto->unidad_medida,
                        'cantidad_solicitada' => $detalleTransferencia->cantidad,
                        'es_vehiculo' => $detalleTransferencia->producto->es_vehiculo,
                        'maneja_lote' => $detalleTransferencia->producto->maneja_lote,
                    ]
                ),
            ]
        );
    }

    public function buscarLpn($codigo_transferencia, $producto_id, $codigo_lpn)
    {
        $transferencia = Transferencia::query()
            ->where('codigo_transferencia', $codigo_transferencia)
            ->firstOrFail();

        $lpn = ContenedorLpn::query()
            ->with([
                'contenidos.producto',
                'contenidos.lote',
                'contenidos.unidadFisica'
            ])
            ->where('codigo_lpn', strtoupper($codigo_lpn))
            ->first();

        if (!$lpn) { 
            return response()->json(['success' => false, 'message' => 'LPN no encontrado'], 404); 
        }

        if ($lpn->sucursal_id !== $transferencia->sucursal_con_stock_id) { 
            return response()->json(['success' => false, 'message' => 'El LPN pertenece a otra sucursal'], 422); 
        }

        // ✅ CORREGIDO: Obtener TODOS los contenidos del producto, no solo el primero
        $contenidosProducto = $lpn->contenidos->where('producto_id', (int) $producto_id);

        if ($contenidosProducto->isEmpty()) { 
            return response()->json(['success' => false, 'message' => 'El LPN no contiene el producto solicitado'], 422); 
        }

        // Sumar la cantidad total
        $cantidadTotal = $contenidosProducto->sum('cantidad');

        // Obtener todas las unidades físicas
        $unidades = [];
        foreach ($contenidosProducto as $contenido) {
            if ($contenido->unidadFisica) {
                $unidades[] = [
                    'id' => $contenido->unidadFisica->id,
                    'nro_serie_chasis' => $contenido->unidadFisica->nro_serie_chasis,
                    'nro_motor' => $contenido->unidadFisica->nro_motor,
                    'color_nombre' => $contenido->unidadFisica->color_nombre,
                ];
            }
        }

        // Tomar el primer lote_id (debería ser el mismo para todas)
        $primerLoteId = $contenidosProducto->first()?->lote_id;
        $primerProducto = $contenidosProducto->first()?->producto;

        return response()->json([
            'success' => true,
            'lpn' => [
                'id' => $lpn->id,
                'codigo_lpn' => $lpn->codigo_lpn,
                'estado' => $lpn->estado,
                'tipo_lpn' => $lpn->tipo_lpn,
            ], 
            'cantidad' => $cantidadTotal,
            'unidades' => $unidades,
            'lote_id' => $primerLoteId, 
            'unidad_fisica_id' => null, // Ya no es una sola unidad
            'producto_id' => $producto_id,
            'sku' => $primerProducto?->codigo_sku,
            'nombre_producto' => $primerProducto?->nombre,
        ]);      
    }

    public function guardarCarga(Request $request, $codigo_transferencia)
    {
        Log::info($request->all());
        $transferencia = Transferencia::where(
            'codigo_transferencia',
            $codigo_transferencia
        )->firstOrFail();

        DB::transaction(function () use ($request, $transferencia) {

            foreach ($request->cargas as $detalleId => $lpns) {

                $detalleOriginal = DetalleTransferencia::findOrFail($detalleId);

                // Eliminamos el detalle original
                $detalleOriginal->delete();

                foreach ($lpns as $lpn) {

                    DetalleTransferencia::create([
                        'transferencia_id' => $transferencia->id,
                        'producto_id'      => $detalleOriginal->producto_id,
                        'contenedor_lpn_id' => $lpn['lpn_id'],
                        'lote_id'           => $lpn['lote_id'],
                        'unidad_fisica_id'  => $lpn['unidad_fisica_id'],
                        'cantidad'          => $lpn['cantidad'],
                        'created_by' => auth()->id(),
                    ]);
                }
            }

            $transferencia->update([
                'estado' => 'cargado',
                'fecha_cargado' => now(),
                'cargado_por' => auth()->id(),
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Transferencia cargada correctamente',
        ]);
    }
    
    public function enviarTransferencia($codigo_transferencia)
    {
        $transferencia = Transferencia::with([
            'detalleTransferencia.producto',
            'detalleTransferencia.contenedorLpn',
            'detalleTransferencia.lote',
            'detalleTransferencia.unidadFisica'
        ])
        ->where('codigo_transferencia', $codigo_transferencia)
        ->firstOrFail();

        if ($transferencia->estado !== 'cargado') {
            return back()->withErrors([
                'error' => 'La transferencia debe estar cargada antes de enviarse.'
            ]);
        }

        DB::transaction(function () use ($transferencia) {
            $sucursalOrigen = $transferencia->sucursal_con_stock_id;
            $userId = auth()->id();

            foreach ($transferencia->detalleTransferencia as $detalle) {
                
                // Obtener el stock ACTUAL antes de la salida
                $stockAnterior = $this->getStockActual(
                    $detalle->producto_id, 
                    $sucursalOrigen, 
                    $detalle->lote_id, 
                    $detalle->unidad_fisica_id
                );
                
                // Obtener el costo unitario ACTUAL
                $costoUnitario = $this->getCostoUnitarioActual(
                    $detalle->producto_id, 
                    $sucursalOrigen, 
                    $detalle->lote_id, 
                    $detalle->unidad_fisica_id
                );
                
                // Calcular valores
                $cantidadSalida = -abs($detalle->cantidad);
                $stockNuevo = $stockAnterior - $detalle->cantidad;
                $valorTotalMovimiento = $costoUnitario * $detalle->cantidad;

                /*
                |--------------------------------------------------------------------------
                | Trazabilidad LPN (si aplica)
                |--------------------------------------------------------------------------
                */
                if ($detalle->contenedor_lpn_id) {
                    LpnTrazabilidad::create([
                        'contenedor_lpn_id'   => $detalle->contenedor_lpn_id,
                        'transferencia_id'    => $transferencia->id,
                        'tipo_movimiento'     => 'TRANSFERENCIA_SALIDA',
                        'sucursal_origen_id'  => $transferencia->sucursal_con_stock_id,
                        'sucursal_destino_id' => $transferencia->sucursal_sin_stock_id,
                        'estado_anterior'     => $detalle->contenedorLpn->estado ?? null,
                        'estado_nuevo'        => 'EN_TRANSITO',
                        'created_by'          => $userId,
                    ]);

                    if ($detalle->contenedorLpn) {
                        $detalle->contenedorLpn->update([
                            'estado' => 'EN_TRANSITO',
                        ]);
                    }
                }

                /*
                |--------------------------------------------------------------------------
                | KARDEX - REGISTRO COMPLETO
                |--------------------------------------------------------------------------
                */
                Kardex::create([
                    // Campos obligatorios
                    'producto_id'           => $detalle->producto_id,
                    'sucursal_id'           => $sucursalOrigen,
                    'lote_id'               => $detalle->lote_id,
                    'unidad_fisica_id'      => $detalle->unidad_fisica_id,
                    'costo_unitario'        => $costoUnitario,
                    'precio_operacion'      => 0, // Transferencias no tienen precio comercial
                    'valor_total_movimiento'=> $valorTotalMovimiento,
                    'tipo_movimiento'       => 'TRANSFERENCIA_SALIDA',
                    'cantidad'              => $cantidadSalida,
                    'stock_anterior'        => $stockAnterior,
                    'stock_nuevo'           => $stockNuevo,
                    'fecha_movimiento'      => now(),
                    'referencia_type'       => 'App\\Models\\Logistica\\Transferencia',
                    'referencia_id'         => $transferencia->id,
                    'created_by'            => $userId,
                    'updated_by'            => null,
                    'deleted_by'            => null,
                    'created_at'            => now(),
                    'updated_at'            => now(),
                    'deleted_at'            => null,
                ]);
            }

            $transferencia->update([
                'estado'       => 'en_ruta',
                'fecha_envio'  => now(),
                'enviado_por'  => $userId,
            ]);
        });

        return redirect()
            ->route('transferencias.index', $transferencia->codigo_transferencia)
            ->with('success', 'Transferencia enviada correctamente');
    }

    public function iniciarRecepcion($codigo_transferencia)
    {
        $transferencia = Transferencia::where('codigo_transferencia', $codigo_transferencia)->first();
        
        if (!$transferencia) {
            return redirect()->back()->withErrors(['error' => 'Transferencia no encontrada']);
        }
        
        // Validar que la transferencia esté en estado 'en_ruta' para poder recibirla
        if ($transferencia->estado !== 'en_ruta') {
            return redirect()->back()->withErrors(['error' => 'Solo se pueden recibir transferencias que están en ruta']);
        }
        
        // Actualizar estado a 'en_recepcion'
        $transferencia->update([
            'estado' => 'en_recepcion',
            'updated_by' => Auth::id(),
        ]);
        
        // Redirigir a la página de recepción
        return redirect()->route('transferencias.recepcion', [
            'codigo_transferencia' => $transferencia->codigo_transferencia
        ])->with('success', 'Iniciando recepción de transferencia');
    }

    public function recepcion($codigo_transferencia)
    {
        $transferencia = Transferencia::where('codigo_transferencia', $codigo_transferencia)
            ->with([
                'detalleTransferencia.producto',
                'detalleTransferencia.lote',
                'detalleTransferencia.contenedorLpn.contenidos.unidadFisica', // ← Cargar unidades del LPN
                'sucursalConStock',
                'sucursalSinStock'
            ])
            ->first();
        
        if (!$transferencia) {
            abort(404, 'Transferencia no encontrada');
        }
        
        // Verificar que esté en estado 'en_recepcion'
        if ($transferencia->estado !== 'en_recepcion') {
            return redirect()->route('transferencias.index')
                ->withErrors(['error' => 'Esta transferencia no está en proceso de recepción']);
        }
        
        // Procesar los detalles para incluir las unidades físicas
        foreach ($transferencia->detalleTransferencia as $detalle) {
            $unidades = [];
            
            // Si el detalle tiene un LPN asociado
            if ($detalle->contenedorLpn && $detalle->contenedorLpn->contenidos) {
                foreach ($detalle->contenedorLpn->contenidos as $contenido) {
                    // Solo incluir unidades del mismo producto
                    if ($contenido->producto_id == $detalle->producto_id) {
                        if ($contenido->unidadFisica) {
                            $unidades[] = [
                                'id' => $contenido->unidadFisica->id,
                                'nro_serie_chasis' => $contenido->unidadFisica->nro_serie_chasis,
                                'nro_motor' => $contenido->unidadFisica->nro_motor,
                                'color_nombre' => $contenido->unidadFisica->color_nombre,
                                'selected' => true, // Por defecto todas seleccionadas
                            ];
                        }
                    }
                }
            }
            
            $detalle->unidades_fisicas = $unidades;
            $detalle->cantidad_recibida = count($unidades); // Inicializar con todas las unidades
        }
        //return response()->json($transferencia);
        return Inertia::render('plataforma/logistica/transferencia/recepcion', [
            'transferencia' => $transferencia
        ]);
    }

    private function getStockActual($productoId, $sucursalId, $loteId = null, $unidadFisicaId = null)
    {
        $query = Kardex::where('producto_id', $productoId)
            ->where('sucursal_id', $sucursalId);
        
        // ✅ CORREGIDO: Filtrar lote_id correctamente (incluyendo NULL)
        if ($loteId === null) {
            $query->whereNull('lote_id');
        } else {
            $query->where('lote_id', $loteId);
        }
    
        if ($unidadFisicaId === null) {
            $query->whereNull('unidad_fisica_id');
        } else {
            $query->where('unidad_fisica_id', $unidadFisicaId);
        }
    
        return floatval($query->sum('cantidad'));
    }

    private function getCostoUnitarioActual($productoId, $sucursalId, $loteId = null, $unidadFisicaId = null)
    {
        // Para vehículos con unidad física específica
        if ($unidadFisicaId) {
            $kardex = Kardex::where('unidad_fisica_id', $unidadFisicaId)
                ->where('costo_unitario', '>', 0)
                ->orderBy('fecha_movimiento', 'desc')
                ->first();
            if ($kardex) {
                return floatval($kardex->costo_unitario);
            }
        }
        
        // Para productos con lote específico
        if ($loteId) {
            $lote = Lote::find($loteId);
            if ($lote && $lote->precio_compra_unitario > 0) {
                return floatval($lote->precio_compra_unitario);
            }
        }
        
        // ✅ Para productos generales (sin lote) - buscar por producto y sucursal
        $ultimoKardex = Kardex::where('producto_id', $productoId)
            ->where('sucursal_id', $sucursalId)
            ->whereNull('lote_id')
            ->whereNull('unidad_fisica_id')
            ->where('costo_unitario', '>', 0)
            ->orderBy('fecha_movimiento', 'desc')
            ->orderBy('id', 'desc')
            ->first();
        
        if ($ultimoKardex) {
            return floatval($ultimoKardex->costo_unitario);
        }
        
        // Buscar en compras
        $compraDetalle = CompraDetalle::where('producto_id', $productoId)
            ->whereHas('compra', function($q) {
                $q->where('estado', 'recibido');
            })
            ->orderBy('created_at', 'desc')
            ->first();
        
        return $compraDetalle ? floatval($compraDetalle->precio_unitario) : 0;
    }

    public function generarGuia(Request $request, $codigo_transferencia)
    {
        $user = Auth::user();
        $transferencia = Transferencia::where('codigo_transferencia', $codigo_transferencia)->firstOrFail();
        
        // Obtener sucursales (ya tienen ubigeo)
        $sucursalOrigen = Sucursal::find($transferencia->sucursal_con_stock_id);
        $sucursalDestino = Sucursal::find($transferencia->sucursal_sin_stock_id);
        
        $request->validate([
            'serie' => 'required|string',
            'fecha_emision' => 'required|date',
            'fecha_inicio_traslado' => 'required|date',
            'motivo_traslado' => 'required|in:01,02,04,08,09,14',
            'modalidad_transporte' => 'required|in:01,02',
            'transportista_ruc' => 'nullable|string|size:11',
            'transportista_razon_social' => 'nullable|string',
            'conductor_dni' => 'nullable|string|size:8',
            'conductor_nombre' => 'nullable|string',
            'conductor_licencia' => 'nullable|string',
            'vehiculo_placa' => 'nullable|string',
            'observaciones' => 'nullable|string',
        ]);
        
        DB::beginTransaction();
        
        try {
            $numeroGuia = $this->generateNumeroGuia();
            
            $guia = GuiasRemision::create([
                'transferencia_id' => $transferencia->id,
                'sucursal_origen_id' => $transferencia->sucursal_con_stock_id,
                'sucursal_destino_id' => $transferencia->sucursal_sin_stock_id,
                'serie' => $request->serie,
                'numero' => $numeroGuia,
                'fecha_emision' => date('Y-m-d H:i:s', strtotime($request->fecha_emision)),
                'fecha_inicio_traslado' => date('Y-m-d H:i:s', strtotime($request->fecha_inicio_traslado)),
                'ubigeo_partida' => $sucursalOrigen->ubigeo,
                'direccion_partida' => $sucursalOrigen->direccion,
                'ubigeo_llegada' => $sucursalDestino->ubigeo,
                'direccion_llegada' => $sucursalDestino->direccion,
                'motivo_traslado' => $request->motivo_traslado,
                'modalidad_transporte' => $request->modalidad_transporte,
                'transportista_ruc' => $request->transportista_ruc,
                'transportista_razon_social' => $request->transportista_razon_social,
                'conductor_dni' => $request->conductor_dni,
                'conductor_nombre' => $request->conductor_nombre,
                'conductor_licencia' => $request->conductor_licencia,
                'vehiculo_placa' => $request->vehiculo_placa,
                'descripcion_sustento' => $request->observaciones,
                'estado_sunat' => 'PENDIENTE',
                'created_by' => $user->id,
            ]);
            
            $sunatSimulator = new \App\Services\SunatSimulator();
            $resultadoSunat = $sunatSimulator->enviarGuia($guia);
            
                   
            DB::commit();
            
            $mensaje = sprintf(
                '✅ Guía %s-%s generada. %s',
                $guia->serie,
                $guia->numero,
                $resultadoSunat['message']
            );
            
            return redirect()->route('transferencias.index')
                ->with($resultadoSunat['success'] ? 'success' : 'warning', $mensaje);
                
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error al generar guía: ' . $e->getMessage());
            
            return redirect()->back()
                ->withErrors(['error' => 'Error al generar la guía: ' . $e->getMessage()]);
        }
    }

    private function generateNumeroGuia()
    {
        // Obtener el último número de guía del año actual
        $year = date('Y');
        $lastGuia = GuiasRemision::where('serie', 'T001')
            ->whereYear('created_at', $year)
            ->orderBy('numero', 'desc')
            ->first();
        
        if ($lastGuia) {
            $lastNumber = intval($lastGuia->numero);
            $newNumber = str_pad($lastNumber + 1, 8, '0', STR_PAD_LEFT);
        } else {
            $newNumber = '00000001';
        }
        
        return $newNumber;
    }

    public function finalizarRecepcion(Request $request, $codigo_transferencia)
    {
        try {
            logger()->info('=== INICIO RECEPCIÓN ===', [
                'codigo_transferencia' => $codigo_transferencia,
                'request_data' => $request->all(), // ← IMPORTANTE: ver qué datos llegan
                'timestamp' => now()
            ]);

            $transferencia = Transferencia::with([
                'detalleTransferencia.producto',
                'detalleTransferencia.contenedorLpn',
                'detalleTransferencia.lote',
                'sucursalConStock',
                'sucursalSinStock'
            ])->where('codigo_transferencia', $codigo_transferencia)->first();
            
            if (!$transferencia) {
                logger()->error('Transferencia no encontrada', ['codigo' => $codigo_transferencia]);
                return redirect()->back()->withErrors(['error' => 'Transferencia no encontrada']);
            }
            
            logger()->info('2. Transferencia encontrada', [
                'id' => $transferencia->id,
                'estado' => $transferencia->estado,
            ]);
            
            if ($transferencia->estado !== 'en_recepcion') {
                logger()->warning('Estado incorrecto', ['estado_actual' => $transferencia->estado]);
                return redirect()->back()->withErrors([ 
                    'error' => 'Esta transferencia no está en proceso de recepción. Estado actual: ' . $transferencia->estado
                ]);
            }
            
            DB::beginTransaction();
            logger()->info('3. Transacción iniciada');
            
            try {
                $sucursalDestinoId = $transferencia->sucursal_sin_stock_id;
                $sucursalOrigenId = $transferencia->sucursal_con_stock_id;
                $usuarioId = Auth::id();
                
                // ==========================================
                // 1. PROCESAR LOS PRODUCTOS RECIBIDOS DEL REQUEST
                // ==========================================
                $productosRequest = collect($request->productos)->keyBy('id');
                
                logger()->info('Productos recibidos en request', [
                    'productos' => $productosRequest->keys()->toArray()
                ]);
                
                foreach ($transferencia->detalleTransferencia as $detalle) {
                    $productoData = $productosRequest->get($detalle->id);
                    
                    if ($productoData) {
                        // ==========================================
                        // ACTUALIZAR DETALLE CON CANTIDAD RECIBIDA Y OBSERVACIONES
                        // ==========================================
                        $cantidadRecibida = (int)($productoData['cantidad_recibida'] ?? $detalle->cantidad);
                        $observaciones = $productoData['observaciones'] ?? null;
                        
                        logger()->info('Actualizando detalle', [
                            'detalle_id' => $detalle->id,
                            'producto' => $detalle->producto->nombre,
                            'cantidad_enviada' => $detalle->cantidad,
                            'cantidad_recibida' => $cantidadRecibida,
                            'observaciones' => $observaciones
                        ]);
                        
                        // ← IMPORTANTE: Guardar en la base de datos
                        $detalle->cantidad_recibida = $cantidadRecibida;
                        $detalle->observaciones_recepcion = $observaciones;
                        $detalle->costo_unitario = $detalle->lote->precio_compra_unitario ?? 0;
                        $detalle->save();  // ← Asegurar que se guarda
                        
                        if ($cantidadRecibida <= 0) {
                            logger()->warning('Cantidad recibida 0, saltando Kardex');
                            continue;
                        }
                        
                        // ==========================================
                        // 2. REGISTRAR KARDEX EN DESTINO (SOLO LO RECIBIDO)
                        // ==========================================
                        logger()->info('Registrando Kardex...');
                        
                        $costoUnitario = $detalle->lote->precio_compra_unitario ?? 0;
                        
                        $ultimoKardex = Kardex::where('producto_id', $detalle->producto_id)
                            ->where('sucursal_id', $sucursalDestinoId)
                            ->where('lote_id', $detalle->lote_id)
                            ->orderBy('id', 'desc')
                            ->first();
                        
                        $stockAnterior = $ultimoKardex ? $ultimoKardex->stock_nuevo : 0;
                        $stockNuevo = $stockAnterior + $cantidadRecibida;
                        
                        Kardex::create([
                            'producto_id'            => $detalle->producto_id,
                            'sucursal_id'            => $sucursalDestinoId,
                            'lote_id'                => $detalle->lote_id,
                            'unidad_fisica_id'       => $detalle->unidad_fisica_id,
                            'costo_unitario'         => $costoUnitario,
                            'precio_operacion'       => 0,
                            'valor_total_movimiento' => $cantidadRecibida * $costoUnitario,
                            'tipo_movimiento'        => 'TRANSFERENCIA_ENTRADA',
                            'cantidad'               => $cantidadRecibida,
                            'stock_anterior'         => $stockAnterior,
                            'stock_nuevo'            => $stockNuevo,
                            'fecha_movimiento'       => now(),
                            'referencia_type'        => 'App\\Models\\Logistica\\Transferencia',
                            'referencia_id'          => $transferencia->id,
                            'created_by'             => $usuarioId,
                        ]);
                        
                        logger()->info('Kardex creado', [
                            'producto_id' => $detalle->producto_id,
                            'cantidad' => $cantidadRecibida,
                            'stock_nuevo' => $stockNuevo
                        ]);
                    } else {
                        logger()->warning('Detalle no encontrado en request', [
                            'detalle_id' => $detalle->id
                        ]);
                    }
                }
                
                // ==========================================
                // 3. BUSCAR BAHÍA DE DESCARGA (Solo si hay LPNs)
                // ==========================================
                $bahiaDescarga = \App\Models\Inventario\Ubicacion::where('sucursal_id', $sucursalDestinoId)
                    ->where('codigo_barras', 'LIKE', 'BAHIA-%')
                    ->first();
                
                if (!$bahiaDescarga) {
                    $bahiaDescarga = \App\Models\Inventario\Ubicacion::create([
                        'sucursal_id' => $sucursalDestinoId,
                        'codigo_barras' => "BAHIA-{$sucursalDestinoId}",
                        'pasillo' => 'BAH',
                        'rack' => 'DESCARGA',
                        'nivel' => 1,
                        'estado' => 'LIBRE',
                        'tipo_almacenamiento' => 'MIXTO',
                        'capacidad_volumetrica' => 100,
                        'created_by' => $usuarioId,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                    logger()->info('Bahía creada', ['id' => $bahiaDescarga->id]);
                }
                
                // ==========================================
                // 4. ACTUALIZAR LPNs (SOLO SI HAY RECEPCIÓN)
                // ==========================================
                foreach ($transferencia->detalleTransferencia as $detalle) {
                    $productoData = $productosRequest->get($detalle->id);
                    $cantidadRecibida = $productoData ? (int)($productoData['cantidad_recibida'] ?? 0) : 0;
                    
                    if ($cantidadRecibida > 0 && $detalle->contenedor_lpn_id && $detalle->contenedorLpn) {
                        $contenedorLpn = $detalle->contenedorLpn;
                        
                        logger()->info('Actualizando LPN', [
                            'codigo_lpn' => $contenedorLpn->codigo_lpn,
                            'sucursal_actual' => $contenedorLpn->sucursal_id,
                            'sucursal_destino' => $sucursalDestinoId
                        ]);
                        
                        $estadoAnteriorLpn = $contenedorLpn->estado;
                        $ubicacionAnteriorId = $contenedorLpn->ubicacion_id;
                        
                        $contenedorLpn->update([
                            'sucursal_id'  => $sucursalDestinoId,
                            'ubicacion_id' => $bahiaDescarga->id,
                            'estado'       => 'CON_STOCK',
                            'updated_by'   => $usuarioId,
                        ]);
                        
                        if ($bahiaDescarga->estado === 'LIBRE') {
                            $bahiaDescarga->update(['estado' => 'OCUPADO']);
                        }
                        
                        if ($ubicacionAnteriorId) {
                            \App\Models\Inventario\Ubicacion::where('id', $ubicacionAnteriorId)
                                ->update(['estado' => 'LIBRE']);
                        }
                        
                        LpnTrazabilidad::create([
                            'contenedor_lpn_id'   => $contenedorLpn->id,
                            'sucursal_origen_id'  => $sucursalOrigenId,
                            'sucursal_destino_id' => $sucursalDestinoId,
                            'transferencia_id'    => $transferencia->id,
                            'tipo_movimiento'     => 'TRANSFERENCIA_ENTRADA',
                            'estado_anterior'     => $estadoAnteriorLpn,
                            'estado_nuevo'        => 'CON_STOCK',
                            'ubicacion_origen_id' => $ubicacionAnteriorId,
                            'ubicacion_destino_id'=> $bahiaDescarga->id,
                            'observaciones'       => "LPN recibido en bahía de descarga",
                            'created_by'          => $usuarioId,
                        ]);
                        
                        logger()->info('LPN actualizado correctamente', [
                            'nueva_sucursal' => $sucursalDestinoId,
                            'nuevo_estado' => 'CON_STOCK'
                        ]);
                    }
                }
                
                // ==========================================
                // 5. ACTUALIZAR TRANSFERENCIA
                // ==========================================
                $transferencia->update([
                    'estado'         => 'recibido',
                    'recibido_por'   => $usuarioId,
                    'fecha_recepcion'=> now(),
                    'updated_by'     => $usuarioId,
                ]);
                
                DB::commit();
                logger()->info('Transferencia recibida exitosamente');
                
                return redirect()->route('transferencias.index')
                    ->with('success', 'Transferencia recibida correctamente.');
                    
            } catch (\Exception $e) {
                DB::rollback();
                logger()->error('ERROR EN TRANSACCIÓN: ' . $e->getMessage(), [
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                    'trace' => $e->getTraceAsString()
                ]);
                return redirect()->back()->withErrors(['error' => 'Error: ' . $e->getMessage()]);
            }
            
        } catch (\Exception $e) {
            logger()->error('ERROR GENERAL: ' . $e->getMessage(), [
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => $e->getTraceAsString()
            ]);
            return redirect()->back()->withErrors(['error' => 'Error inesperado: ' . $e->getMessage()]);
        }
    }

    private function getStockActualEnSucursal($producto_id, $sucursal_id, $lote_id = null, $unidad_fisica_id = null)
    {
        $query = Kardex::where('producto_id', $producto_id)
            ->where('sucursal_id', $sucursal_id);
        
        if ($lote_id) {
            $query->where('lote_id', $lote_id);
        }
        if ($unidad_fisica_id) {
            $query->where('unidad_fisica_id', $unidad_fisica_id);
        }
        
        $ultimo = $query->orderBy('id', 'desc')->first();
        
        return $ultimo ? $ultimo->stock_nuevo : 0;
    }

    // public function packingList($codigo_transferencia)
    // {
    //     $transferencia = Transferencia::where('codigo_transferencia', $codigo_transferencia)
    //         ->with([
    //             'sucursalConStock',
    //             'sucursalSinStock',
    //             'detalleTransferencia.producto',
    //             'detalleTransferencia.lote',
    //             'detalleTransferencia.contenedorLpn.contenidos.unidadFisica',
    //             'detalleTransferencia.contenedorLpn.contenidos.producto',
    //             'detalleTransferencia.contenedorLpn.contenidos.lote'
    //         ])
    //         ->firstOrFail();
        
    //     $detalles = $transferencia->detalleTransferencia;
        
    //     // Preparar datos para la vista
    //     $items = [];
        
    //     foreach ($detalles as $detalle) {
    //         if ($detalle->contenedorLpn) {
    //             $lpn = $detalle->contenedorLpn;
                
    //             foreach ($lpn->contenidos as $contenido) {
    //                 if ($contenido->producto_id != $detalle->producto_id) {
    //                     continue;
    //                 }
                    
    //                 if ($contenido->unidadFisica) {
    //                     $items[] = [
    //                         'lpn' => $lpn->codigo_lpn,
    //                         'sku' => $contenido->producto->codigo_sku,
    //                         'producto' => $contenido->producto->nombre,
    //                         'chasis' => $contenido->unidadFisica->nro_serie_chasis,
    //                         'motor' => $contenido->unidadFisica->nro_motor,
    //                         'color' => $contenido->unidadFisica->color_nombre,
    //                         'lote' => $contenido->lote->numero_lote ?? 'N/A',
    //                     ];
    //                 }
    //             }
    //         } else {
    //             // Productos generales (sin unidad física)
    //             for ($i = 0; $i < $detalle->cantidad; $i++) {
    //                 $items[] = [
    //                     'lpn' => 'N/A',
    //                     'sku' => $detalle->producto->codigo_sku,
    //                     'producto' => $detalle->producto->nombre,
    //                     'chasis' => 'Producto general',
    //                     'motor' => '-',
    //                     'color' => '-',
    //                     'lote' => $detalle->lote->numero_lote ?? 'N/A',
    //                 ];
    //             }
    //         }
    //     }
        
    //     // return response()->json([
    //     //     'transferencia' => $transferencia,
    //     //     'items' => $items,
    //     // ]);
        
        
    //     $pdf = PDF::loadView('pdf.packing-list-transferencia', [
    //         'transferencia' => $transferencia,
    //         'items' => $items,
    //     ]);
        
    //     $pdf->setPaper('letter', 'portrait');
    //     $pdf->setOptions([
    //         'defaultFont' => 'sans-serif',
    //         'isHtml5ParserEnabled' => true,
    //         'isRemoteEnabled' => true,
    //     ]);
        
    //     $filename = "packing-list-{$transferencia->codigo_transferencia}.pdf";
        
    //     if (request()->has('print')) {
    //         return $pdf->stream($filename);
    //     }
        
    //     return $pdf->download($filename);
    // }

    public function edit($codigo_transferencia)
    {
        try {
            $transferencia = Transferencia::where('codigo_transferencia', $codigo_transferencia)
                ->with([
                    'detalleTransferencia.producto',
                    'detalleTransferencia.lote',
                    'sucursalConStock',
                    'sucursalSinStock'
                ])
                ->firstOrFail();

            // Verificar permisos
            $user = Auth::user();
            $isSuperAdmin = $user->can('transferencias.view');
            $isSucursalOrigen = $transferencia->sucursal_con_stock_id === $user->sucursal_id;
            $isSucursalSolicitante = $transferencia->sucursal_solicitante_id === $user->sucursal_id;

            if (!$isSuperAdmin && !$isSucursalOrigen && !$isSucursalSolicitante) {
                return redirect()->route('transferencias.index')
                    ->withErrors(['error' => 'No tiene permisos para editar esta transferencia']);
            }

            $sucursales = Sucursal::where('esta_activo', true)->get();
            $productos = Producto::where('esta_activo', true)
                ->select('id', 'codigo_sku', 'nombre', 'unidad_medida')
                ->get();

            return Inertia::render('plataforma/logistica/transferencia/edit', [
                'transferencia' => $transferencia,
                'sucursales' => $sucursales,
                'productos' => $productos,
                'userSucursalId' => $user->sucursal_id,
            ]);

        } catch (\Exception $e) {
            return redirect()->route('transferencias.index')
                ->withErrors(['error' => 'Error al cargar la transferencia: ' . $e->getMessage()]);
        }
    }

    public function update(Request $request, $codigo_transferencia)
    {
        try {
            $transferencia = Transferencia::where('codigo_transferencia', $codigo_transferencia)->firstOrFail();

            // Verificar que la transferencia esté en estado editable
            $estadosEditables = ['pendiente', 'aprobado'];
            if (!in_array($transferencia->estado, $estadosEditables)) {
                return redirect()->back()->withErrors(['error' => 'Esta transferencia no se puede editar porque ya está en proceso']);
            }

            $request->validate([
                'tipo_solicitud' => 'required|in:ENVIO,SOLICITUD',
                'sucursal_con_stock_id' => 'required|exists:sucursales,id',
                'sucursal_sin_stock_id' => 'required|exists:sucursales,id|different:sucursal_con_stock_id',
                'sucursal_solicitante_id' => 'nullable|exists:sucursales,id',
                'motivo' => 'required|in:reposicion,venta,traslado,devolucion,otro',
                'observaciones' => 'nullable|string|max:500',
                'fecha_requerida' => 'nullable|date|after_or_equal:today',
                'detalles' => 'required|array|min:1',
                'detalles.*.producto_id' => 'required|exists:productos,id',
                'detalles.*.lote_id' => 'nullable|exists:lotes,id',
                'detalles.*.unidad_fisica_id' => 'nullable|exists:unidad_fisicas,id',
                'detalles.*.cantidad' => 'required|integer|min:1',
            ]);

            DB::beginTransaction();

            // Actualizar datos principales
            $transferencia->update([
                'sucursal_con_stock_id' => $request->sucursal_con_stock_id,
                'sucursal_sin_stock_id' => $request->sucursal_sin_stock_id,
                'sucursal_solicitante_id' => $request->tipo_solicitud === 'SOLICITUD' ? $request->sucursal_solicitante_id : null,
                'motivo' => $request->motivo,
                'observaciones' => $request->observaciones,
                'fecha_requerida' => $request->fecha_requerida,
                'updated_by' => Auth::id(),
            ]);

            // Eliminar detalles existentes
            $transferencia->detalleTransferencia()->delete();

            // Crear nuevos detalles
            foreach ($request->detalles as $detalle) {
                DetalleTransferencia::create([
                    'transferencia_id' => $transferencia->id,
                    'contenedor_lpn_id' => null,
                    'producto_id' => $detalle['producto_id'],
                    'lote_id' => $detalle['lote_id'] ?? null,
                    'unidad_fisica_id' => $detalle['unidad_fisica_id'] ?? null,
                    'cantidad' => $detalle['cantidad'],
                    'created_by' => Auth::id(),
                ]);
            }

            DB::commit();

            return redirect()->route('transferencias.index')
                ->with('success', 'Transferencia actualizada correctamente');

        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => 'Error al actualizar: ' . $e->getMessage()]);
        }
    }

    public function packingList($codigo_transferencia)
{
    $transferencia = Transferencia::where('codigo_transferencia', $codigo_transferencia)
        ->with([
            'sucursalConStock',
            'sucursalSinStock',
            'detalleTransferencia.producto',
            'detalleTransferencia.lote',
            'detalleTransferencia.contenedorLpn.contenidos.unidadFisica',
            'detalleTransferencia.contenedorLpn.contenidos.producto',
            'detalleTransferencia.contenedorLpn.contenidos.lote'
        ])
        ->firstOrFail();
    
    $detalles = $transferencia->detalleTransferencia;
    
    // Preparar datos para la vista
    $items = [];
    $lpnCodigo = 'SIN LPN ASIGNADO';
    
    foreach ($detalles as $detalle) {
        if ($detalle->contenedorLpn) {
            $lpn = $detalle->contenedorLpn;
            $lpnCodigo = $lpn->codigo_lpn;
            
            foreach ($lpn->contenidos as $contenido) {
                if ($contenido->producto_id != $detalle->producto_id) {
                    continue;
                }
                
                // Verificar si es vehículo o producto general
                if ($contenido->unidadFisica) {
                    // Es un vehículo
                    $items[] = [
                        'lpn' => $lpn->codigo_lpn,
                        'sku' => $contenido->producto->codigo_sku,
                        'producto' => $contenido->producto->nombre,
                        'chasis' => $contenido->unidadFisica->nro_serie_chasis ?? '-',
                        'motor' => $contenido->unidadFisica->nro_motor ?? '-',
                        'color' => $contenido->unidadFisica->color_nombre ?? '-',
                        'lote' => $contenido->lote->numero_lote ?? 'N/A',
                        'es_vehiculo' => true,
                    ];
                } else {
                    // Es un producto general
                    for ($i = 0; $i < $contenido->cantidad; $i++) {
                        $items[] = [
                            'lpn' => $lpn->codigo_lpn,
                            'sku' => $contenido->producto->codigo_sku,
                            'producto' => $contenido->producto->nombre,
                            'chasis' => 'Producto general',
                            'motor' => '-',
                            'color' => '-',
                            'lote' => $contenido->lote->numero_lote ?? 'N/A',
                            'es_vehiculo' => false,
                        ];
                    }
                }
            }
        } else {
            // Productos generales sin LPN
            for ($i = 0; $i < $detalle->cantidad; $i++) {
                $items[] = [
                    'lpn' => 'N/A',
                    'sku' => $detalle->producto->codigo_sku,
                    'producto' => $detalle->producto->nombre,
                    'chasis' => 'Producto general',
                    'motor' => '-',
                    'color' => '-',
                    'lote' => $detalle->lote->numero_lote ?? 'N/A',
                    'es_vehiculo' => false,
                ];
            }
        }
    }
    
    // Devolver JSON para depuración o continuar con PDF
    // if (request()->has('debug')) {
    //     return response()->json([
    //         'transferencia' => $transferencia,
    //         'items' => $items,
    //         'total_items' => count($items),
    //         'lpn_codigo' => $lpnCodigo
    //     ]);
    // }
    
    $pdf = PDF::loadView('pdf.packing-list-transferencia', [
        'transferencia' => $transferencia,
        'items' => $items,
        'lpnCodigo' => $lpnCodigo,
    ]);
    
    $pdf->setPaper('letter', 'portrait');
    $pdf->setOptions([
        'defaultFont' => 'sans-serif',
        'isHtml5ParserEnabled' => true,
        'isRemoteEnabled' => true,
    ]);
    
    $filename = "packing-list-{$transferencia->codigo_transferencia}.pdf";
    
    if (request()->has('print')) {
        return $pdf->stream($filename);
    }
    
    return $pdf->download($filename);
}
}
