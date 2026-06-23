<?php

namespace App\Http\Controllers\Logistica;

use App\Http\Controllers\Controller;
use App\Models\Logistica\Transferencia;
use App\Models\Logistica\TransferenciaDetalle;
use App\Models\Inventario\Kardex;
use App\Services\KardexService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class TransferenciaController extends Controller
{
    public function index()
    {
        $transferencias = Transferencia::with([
            'sucursalOrigen',
            'sucursalDestino',
            'detalles.producto',
            'detalles.lote',
            'creado_por'
        ])->orderBy('created_at', 'desc')->get();

        return Inertia::render('plataforma/logistica/transferencias/index', [
            'transferencias' => $transferencias
        ]);
    }

    public function create()
    {
        return Inertia::render('plataforma/logistica/transferencias/create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'sucursal_origen_id' => 'required|exists:sucursales,id',
            'sucursal_destino_id' => 'required|exists:sucursales,id|different:sucursal_origen_id',
            'motivo' => 'required|in:reposicion,venta,traslado,devolucion,otro',
            'detalles' => 'required|array|min:1',
            'detalles.*.producto_id' => 'required|exists:productos,id',
            'detalles.*.cantidad' => 'required|integer|min:1',
            'detalles.*.lote_id' => 'nullable|exists:lotes,id',
            'detalles.*.unidad_fisica_id' => 'nullable|exists:unidad_fisicas,id',
        ]);

        DB::beginTransaction();

        try {
            // Generar código de transferencia
            $year = now()->format('Y');
            $lastTransfer = Transferencia::whereYear('created_at', $year)
                ->orderBy('id', 'desc')
                ->first();
            
            $numero = $lastTransfer ? intval(substr($lastTransfer->codigo_transferencia, -5)) + 1 : 1;
            $codigoTransferencia = "TRF-{$year}-" . str_pad($numero, 5, '0', STR_PAD_LEFT);

            $transferencia = Transferencia::create([
                'codigo_transferencia' => $codigoTransferencia,
                'sucursal_origen_id' => $request->sucursal_origen_id,
                'sucursal_destino_id' => $request->sucursal_destino_id,
                'estado' => 'pendiente',
                'motivo' => $request->motivo,
                'observaciones' => $request->observaciones,
                'created_by' => Auth::id(),
            ]);

            foreach ($request->detalles as $detalle) {
                // Obtener costo unitario del producto
                $costo_unitario = 0;
                if ($detalle['lote_id']) {
                    $lote = \App\Models\Inventario\Lote::find($detalle['lote_id']);
                    $costo_unitario = $lote->precio_compra_unitario ?? 0;
                }

                TransferenciaDetalle::create([
                    'transferencia_id' => $transferencia->id,
                    'producto_id' => $detalle['producto_id'],
                    'lote_id' => $detalle['lote_id'] ?? null,
                    'unidad_fisica_id' => $detalle['unidad_fisica_id'] ?? null,
                    'cantidad' => $detalle['cantidad'],
                    'created_by' => Auth::id(),
                ]);

                // ✅ REGISTRAR SALIDA EN KARDEX (ORIGEN)
                KardexService::registrarSalida(
                    producto_id: $detalle['producto_id'],
                    sucursal_id: $request->sucursal_origen_id,
                    cantidad: $detalle['cantidad'],
                    costo_unitario: $costo_unitario,
                    tipo_movimiento: 'TRANSFERENCIA_SALIDA',
                    referencia_type: Transferencia::class,
                    referencia_id: $transferencia->id,
                    lote_id: $detalle['lote_id'] ?? null,
                    unidad_fisica_id: $detalle['unidad_fisica_id'] ?? null
                );

                // Actualizar estado de unidad física si es vehículo
                if ($detalle['unidad_fisica_id']) {
                    \App\Models\Inventario\UnidadFisica::where('id', $detalle['unidad_fisica_id'])
                        ->update(['estado_stock' => 'en_transito']);
                }
            }

            DB::commit();

            return redirect()->route('transferencias.index')
                ->with('success', 'Transferencia creada exitosamente');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Error al crear la transferencia: ' . $e->getMessage());
        }
    }

    public function confirmarRecepcion(Request $request, Transferencia $transferencia)
    {
        if ($transferencia->estado !== 'en_ruta') {
            return back()->with('error', 'La transferencia debe estar en estado "En Ruta" para confirmar la recepción');
        }

        DB::beginTransaction();

        try {
            foreach ($transferencia->detalles as $detalle) {
                // Obtener costo unitario
                $costo_unitario = 0;
                if ($detalle->lote_id) {
                    $costo_unitario = $detalle->lote->precio_compra_unitario ?? 0;
                }

                // ✅ REGISTRAR ENTRADA EN KARDEX (DESTINO)
                KardexService::registrarEntrada(
                    producto_id: $detalle->producto_id,
                    sucursal_id: $transferencia->sucursal_destino_id,
                    cantidad: $detalle->cantidad,
                    costo_unitario: $costo_unitario,
                    tipo_movimiento: 'TRANSFERENCIA_ENTRADA',
                    referencia_type: Transferencia::class,
                    referencia_id: $transferencia->id,
                    lote_id: $detalle->lote_id,
                    unidad_fisica_id: $detalle->unidad_fisica_id
                );

                // Actualizar estado de unidad física
                if ($detalle->unidad_fisica_id) {
                    \App\Models\Inventario\UnidadFisica::where('id', $detalle->unidad_fisica_id)
                        ->update(['estado_stock' => 'disponible']);
                }
            }

            $transferencia->update([
                'estado' => 'recibido',
                'fecha_recepcion' => now(),
                'updated_by' => Auth::id(),
            ]);

            DB::commit();

            return redirect()->route('transferencias.index')
                ->with('success', 'Transferencia recibida exitosamente');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Error al confirmar la recepción: ' . $e->getMessage());
        }
    }

    public function show(Transferencia $transferencia)
    {
        $transferencia->load([
            'sucursalOrigen',
            'sucursalDestino',
            'detalles.producto',
            'detalles.lote',
            'detalles.unidadFisica',
            'creado_por'
        ]);

        return Inertia::render('plataforma/logistica/transferencias/show', [
            'transferencia' => $transferencia
        ]);
    }

    public function destroy(Transferencia $transferencia)
    {
        if ($transferencia->estado !== 'pendiente') {
            return back()->with('error', 'Solo se pueden cancelar transferencias en estado pendiente');
        }

        DB::beginTransaction();

        try {
            // Revertir stock en origen
            foreach ($transferencia->detalles as $detalle) {
                $costo_unitario = $detalle->lote->precio_compra_unitario ?? 0;
                
                // Revertir la salida (entrada)
                KardexService::registrarEntrada(
                    producto_id: $detalle->producto_id,
                    sucursal_id: $transferencia->sucursal_origen_id,
                    cantidad: $detalle->cantidad,
                    costo_unitario: $costo_unitario,
                    tipo_movimiento: 'DEVOLUCION_PROVEEDOR',
                    referencia_type: Transferencia::class,
                    referencia_id: $transferencia->id,
                    lote_id: $detalle->lote_id,
                    unidad_fisica_id: $detalle->unidad_fisica_id
                );

                if ($detalle->unidad_fisica_id) {
                    \App\Models\Inventario\UnidadFisica::where('id', $detalle->unidad_fisica_id)
                        ->update(['estado_stock' => 'disponible']);
                }
            }

            $transferencia->update([
                'estado' => 'cancelado',
                'updated_by' => Auth::id(),
            ]);

            DB::commit();

            return redirect()->route('transferencias.index')
                ->with('success', 'Transferencia cancelada exitosamente');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Error al cancelar la transferencia: ' . $e->getMessage());
        }
    }
}