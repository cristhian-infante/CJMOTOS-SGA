<?php

namespace App\Http\Controllers\Ventas;

use App\Http\Controllers\Controller;
use App\Models\Ventas\Venta;
use App\Models\Ventas\VentaDetalle;
use App\Models\Inventario\UnidadFisica;
use App\Models\Inventario\Kardex;
use App\Services\KardexService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class VentaController extends Controller
{
    public function index()
    {
        $ventas = Venta::with([
            'cliente',
            'vendedor',
            'sucursal',
            'detalles.producto'
        ])->orderBy('created_at', 'desc')->get();

        return Inertia::render('plataforma/ventas/index', [
            'ventas' => $ventas
        ]);
    }

    public function create()
    {
        return Inertia::render('plataforma/ventas/create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'sucursal_id' => 'required|exists:sucursales,id',
            'cliente_id' => 'required|exists:clientes,id',
            'tipo_comprobante' => 'required|in:BOLETA,FACTURA,NOTA_VENTA',
            'tipo_venta' => 'required|in:contado,credito,leasing',
            'detalles' => 'required|array|min:1',
            'detalles.*.producto_id' => 'required|exists:productos,id',
            'detalles.*.cantidad' => 'required|integer|min:1',
            'detalles.*.precio_unitario' => 'required|numeric|min:0',
            'detalles.*.lote_id' => 'nullable|exists:lotes,id',
            'detalles.*.unidad_fisica_id' => 'nullable|exists:unidad_fisicas,id',
        ]);

        DB::beginTransaction();

        try {
            // Generar número de comprobante
            $lastVenta = Venta::where('sucursal_id', $request->sucursal_id)
                ->where('tipo_comprobante', $request->tipo_comprobante)
                ->orderBy('id', 'desc')
                ->first();
            
            $numero = $lastVenta ? intval(substr($lastVenta->numero_comprobante, -8)) + 1 : 1;
            $serie = $request->tipo_comprobante === 'BOLETA' ? 'B001' : 'F001';
            $numeroComprobante = str_pad($numero, 8, '0', STR_PAD_LEFT);

            $subtotal = 0;
            foreach ($request->detalles as $detalle) {
                $subtotal += $detalle['cantidad'] * $detalle['precio_unitario'];
            }
            
            $igv = $subtotal * 0.18;
            $total = $subtotal + $igv;

            $venta = Venta::create([
                'sucursal_id' => $request->sucursal_id,
                'cliente_id' => $request->cliente_id,
                'vendedor_id' => Auth::id(),
                'tipo_comprobante' => $request->tipo_comprobante,
                'serie_comprobante' => $serie,
                'numero_comprobante' => $numeroComprobante,
                'fecha_emision' => now(),
                'tipo_venta' => $request->tipo_venta,
                'comision_vendedor' => $request->comision_vendedor ?? 0,
                'cuotas' => $request->cuotas,
                'tasa_interes_mensual' => $request->tasa_interes_mensual,
                'monto_cuota' => $request->monto_cuota,
                'fecha_primer_pago' => $request->fecha_primer_pago,
                'porcentaje_igv' => 18.00,
                'subtotal' => $subtotal,
                'igv_total' => $igv,
                'total' => $total,
                'estado' => $request->tipo_venta === 'contado' ? 'PAGADO' : 'PENDIENTE',
                'metodo_pago' => $request->metodo_pago ?? 'EFECTIVO',
                'created_by' => Auth::id(),
            ]);

            foreach ($request->detalles as $detalle) {
                // Obtener costo unitario del producto (del lote o de la unidad física)
                $costo_unitario = 0;
                if ($detalle['lote_id']) {
                    $lote = \App\Models\Inventario\Lote::find($detalle['lote_id']);
                    $costo_unitario = $lote->precio_compra_unitario ?? 0;
                }

                VentaDetalle::create([
                    'venta_id' => $venta->id,
                    'producto_id' => $detalle['producto_id'],
                    'lote_id' => $detalle['lote_id'] ?? null,
                    'unidad_fisica_id' => $detalle['unidad_fisica_id'] ?? null,
                    'cantidad' => $detalle['cantidad'],
                    'precio_unitario' => $detalle['precio_unitario'],
                    'subtotal' => $detalle['cantidad'] * $detalle['precio_unitario'],
                    'costo_unitario' => $costo_unitario,
                    'comision_detalle' => ($detalle['precio_unitario'] * 0.01) * $detalle['cantidad'],
                    'margen_ganancia' => ($detalle['precio_unitario'] - $costo_unitario) * $detalle['cantidad'],
                    'created_by' => Auth::id(),
                ]);

                // ✅ REGISTRAR EN KARDEX (SALIDA POR VENTA)
                KardexService::registrarSalida(
                    producto_id: $detalle['producto_id'],
                    sucursal_id: $request->sucursal_id,
                    cantidad: $detalle['cantidad'],
                    costo_unitario: $costo_unitario,
                    tipo_movimiento: 'SALIDA_VENTA',
                    referencia_type: Venta::class,
                    referencia_id: $venta->id,
                    lote_id: $detalle['lote_id'] ?? null,
                    unidad_fisica_id: $detalle['unidad_fisica_id'] ?? null,
                    precio_operacion: $detalle['precio_unitario']
                );

                // Actualizar estado de unidad física si es vehículo
                if ($detalle['unidad_fisica_id']) {
                    UnidadFisica::where('id', $detalle['unidad_fisica_id'])
                        ->update(['estado_stock' => 'vendido']);
                }
            }

            DB::commit();

            return redirect()->route('ventas.show', $venta->id)
                ->with('success', 'Venta registrada exitosamente');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Error al registrar la venta: ' . $e->getMessage());
        }
    }

    public function show(Venta $venta)
    {
        $venta->load([
            'cliente',
            'vendedor',
            'sucursal',
            'detalles.producto',
            'detalles.lote',
            'detalles.unidadFisica'
        ]);

        return Inertia::render('plataforma/ventas/show', [
            'venta' => $venta
        ]);
    }

    public function edit(Venta $venta)
    {
        // Solo se pueden editar ventas pendientes
        if ($venta->estado !== 'PENDIENTE') {
            return redirect()->route('ventas.index')
                ->with('error', 'Solo se pueden editar ventas pendientes');
        }

        return Inertia::render('plataforma/ventas/edit', [
            'venta' => $venta->load(['detalles.producto', 'cliente'])
        ]);
    }

    public function update(Request $request, Venta $venta)
    {
        // Similar al store pero para actualizar
        // ...
    }

    public function destroy(Venta $venta)
    {
        // Anular venta (no eliminar físicamente)
        if ($venta->estado === 'ANULADO') {
            return back()->with('error', 'La venta ya está anulada');
        }

        DB::beginTransaction();

        try {
            // Revertir stock (crear movimiento inverso)
            foreach ($venta->detalles as $detalle) {
                KardexService::registrarEntrada(
                    producto_id: $detalle->producto_id,
                    sucursal_id: $venta->sucursal_id,
                    cantidad: $detalle->cantidad,
                    costo_unitario: $detalle->costo_unitario,
                    tipo_movimiento: 'DEVOLUCION_CLIENTE',
                    referencia_type: Venta::class,
                    referencia_id: $venta->id,
                    lote_id: $detalle->lote_id,
                    unidad_fisica_id: $detalle->unidad_fisica_id
                );

                if ($detalle->unidad_fisica_id) {
                    UnidadFisica::where('id', $detalle->unidad_fisica_id)
                        ->update(['estado_stock' => 'disponible']);
                }
            }

            $venta->update([
                'estado' => 'ANULADO',
                'updated_by' => Auth::id(),
            ]);

            DB::commit();

            return redirect()->route('ventas.index')
                ->with('success', 'Venta anulada exitosamente');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Error al anular la venta: ' . $e->getMessage());
        }
    }
}