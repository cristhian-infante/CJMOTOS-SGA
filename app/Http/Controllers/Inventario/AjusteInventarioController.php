<?php

namespace App\Http\Controllers\Inventario;

use App\Http\Controllers\Controller;
use App\Models\Inventario\AjusteStock;
use App\Services\KardexService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class AjusteInventarioController extends Controller
{
    public function index()
    {
        $ajustes = AjusteStock::with([
            'sucursal',
            'producto',
            'lote',
            'creado_por'
        ])->orderBy('created_at', 'desc')->get();

        return Inertia::render('plataforma/inventario/ajustes/index', [
            'ajustes' => $ajustes
        ]);
    }

    public function create()
    {
        return Inertia::render('plataforma/inventario/ajustes/create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'sucursal_id' => 'required|exists:sucursales,id',
            'producto_id' => 'required|exists:productos,id',
            'lote_id' => 'nullable|exists:lotes,id',
            'unidad_fisica_id' => 'nullable|exists:unidad_fisicas,id',
            'cantidad_sistema' => 'required|integer|min:0',
            'cantidad_fisica' => 'required|integer|min:0',
            'motivo' => 'required|in:MERMA,ROBO,ERROR_CONTEO,DETERIORO,OTRO',
            'observaciones' => 'nullable|string|max:500',
        ]);

        DB::beginTransaction();

        try {
            $cantidad_ajuste = $request->cantidad_fisica - $request->cantidad_sistema;
            $tipo_ajuste = $cantidad_ajuste > 0 ? 'INCREMENTO' : 'DECREMENTO';
            
            $ajuste = AjusteStock::create([
                'codigo_ajuste' => $this->generarCodigoAjuste(),
                'sucursal_id' => $request->sucursal_id,
                'producto_id' => $request->producto_id,
                'lote_id' => $request->lote_id,
                'unidad_fisica_id' => $request->unidad_fisica_id,
                'cantidad_sistema' => $request->cantidad_sistema,
                'cantidad_fisica' => $request->cantidad_fisica,
                'cantidad_ajuste' => abs($cantidad_ajuste),
                'tipo_ajuste' => $tipo_ajuste,
                'motivo' => $request->motivo,
                'observaciones' => $request->observaciones,
                'fecha_ajuste' => now(),
                'created_by' => Auth::id(),
            ]);

            // Obtener costo unitario actual del producto
            $ultimoKardex = \App\Models\Inventario\Kardex::where('producto_id', $request->producto_id)
                ->where('sucursal_id', $request->sucursal_id)
                ->orderBy('fecha_movimiento', 'desc')
                ->first();
            
            $costo_unitario = $ultimoKardex ? $ultimoKardex->costo_unitario : 0;

            // ✅ REGISTRAR EN KARDEX
            if ($tipo_ajuste === 'INCREMENTO') {
                KardexService::registrarEntrada(
                    producto_id: $request->producto_id,
                    sucursal_id: $request->sucursal_id,
                    cantidad: abs($cantidad_ajuste),
                    costo_unitario: $costo_unitario,
                    tipo_movimiento: 'AJUSTE_INVENTARIO',
                    referencia_type: AjusteStock::class,
                    referencia_id: $ajuste->id,
                    lote_id: $request->lote_id,
                    unidad_fisica_id: $request->unidad_fisica_id
                );
            } else {
                KardexService::registrarSalida(
                    producto_id: $request->producto_id,
                    sucursal_id: $request->sucursal_id,
                    cantidad: abs($cantidad_ajuste),
                    costo_unitario: $costo_unitario,
                    tipo_movimiento: 'AJUSTE_INVENTARIO',
                    referencia_type: AjusteStock::class,
                    referencia_id: $ajuste->id,
                    lote_id: $request->lote_id,
                    unidad_fisica_id: $request->unidad_fisica_id
                );
            }

            // Actualizar estado de unidad física si aplica
            if ($request->unidad_fisica_id && $tipo_ajuste === 'DECREMENTO') {
                \App\Models\Inventario\UnidadFisica::where('id', $request->unidad_fisica_id)
                    ->update(['estado_stock' => 'faltante']);
            }

            DB::commit();

            return redirect()->route('ajustes-inventario.index')
                ->with('success', 'Ajuste de inventario registrado exitosamente');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Error al registrar el ajuste: ' . $e->getMessage());
        }
    }

    private function generarCodigoAjuste()
    {
        $year = now()->format('Y');
        $lastAjuste = AjusteStock::whereYear('created_at', $year)
            ->orderBy('id', 'desc')
            ->first();
        
        $numero = $lastAjuste ? intval(substr($lastAjuste->codigo_ajuste, -5)) + 1 : 1;
        return "AJ-{$year}-" . str_pad($numero, 5, '0', STR_PAD_LEFT);
    }

    public function show(AjusteStock $ajusteInventario)
    {
        $ajusteInventario->load([
            'sucursal',
            'producto',
            'lote',
            'unidadFisica',
            'creado_por'
        ]);

        return Inertia::render('plataforma/inventario/ajustes/show', [
            'ajuste' => $ajusteInventario
        ]);
    }
}