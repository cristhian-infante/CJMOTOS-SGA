<?php

namespace App\Services;

use App\Models\Inventario\Kardex;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class KardexService
{
    /**
     * Registrar entrada en Kardex
     */
    public static function registrarEntrada(
        int $producto_id,
        int $sucursal_id,
        float $cantidad,
        float $costo_unitario,
        string $tipo_movimiento,
        string $referencia_type,
        int $referencia_id,
        ?int $lote_id = null,
        ?int $unidad_fisica_id = null,
        float $precio_operacion = 0
    ) {
        return self::registrarMovimiento(
            $producto_id,
            $sucursal_id,
            abs($cantidad),
            $costo_unitario,
            $tipo_movimiento,
            $referencia_type,
            $referencia_id,
            $lote_id,
            $unidad_fisica_id,
            $precio_operacion
        );
    }

    /**
     * Registrar salida en Kardex
     */
    public static function registrarSalida(
        int $producto_id,
        int $sucursal_id,
        float $cantidad,
        float $costo_unitario,
        string $tipo_movimiento,
        string $referencia_type,
        int $referencia_id,
        ?int $lote_id = null,
        ?int $unidad_fisica_id = null,
        float $precio_operacion = 0
    ) {
        return self::registrarMovimiento(
            $producto_id,
            $sucursal_id,
            -abs($cantidad),
            $costo_unitario,
            $tipo_movimiento,
            $referencia_type,
            $referencia_id,
            $lote_id,
            $unidad_fisica_id,
            $precio_operacion
        );
    }

    /**
     * Obtener stock actual
     */
    public static function stockActual(
        int $producto_id,
        int $sucursal_id
    ): float {
        return (float) Kardex::where('producto_id', $producto_id)
            ->where('sucursal_id', $sucursal_id)
            ->orderByDesc('id')
            ->value('stock_nuevo') ?? 0;
    }

    /**
     * Registrar movimiento en Kardex
     */
    private static function registrarMovimiento(
        int $producto_id,
        int $sucursal_id,
        float $cantidad,
        float $costo_unitario,
        string $tipo_movimiento,
        string $referencia_type,
        int $referencia_id,
        ?int $lote_id = null,
        ?int $unidad_fisica_id = null,
        float $precio_operacion = 0
    ) {
        return DB::transaction(function () use (
            $producto_id,
            $sucursal_id,
            $cantidad,
            $costo_unitario,
            $tipo_movimiento,
            $referencia_type,
            $referencia_id,
            $lote_id,
            $unidad_fisica_id,
            $precio_operacion
        ) {
            // Validaciones básicas
            if ($cantidad == 0) {
                throw new \Exception('No se puede registrar un movimiento con cantidad cero.');
            }

            if ($costo_unitario < 0) {
                throw new \Exception('El costo unitario no puede ser negativo.');
            }

            /**
             * Evitar duplicados para movimientos unitarios
             * (vehículos/chasis)
             */
            if ($unidad_fisica_id) {
                $existe = Kardex::where('unidad_fisica_id', $unidad_fisica_id)
                    ->where('tipo_movimiento', $tipo_movimiento)
                    ->where('referencia_type', $referencia_type)
                    ->where('referencia_id', $referencia_id)
                    ->exists();

                if ($existe) {
                    Log::warning("Movimiento duplicado detectado", [
                        'unidad_fisica_id' => $unidad_fisica_id,
                        'tipo_movimiento' => $tipo_movimiento,
                        'referencia_type' => $referencia_type,
                        'referencia_id' => $referencia_id
                    ]);
                    
                    return Kardex::where('unidad_fisica_id', $unidad_fisica_id)
                        ->where('tipo_movimiento', $tipo_movimiento)
                        ->where('referencia_type', $referencia_type)
                        ->where('referencia_id', $referencia_id)
                        ->first();
                }
            }

            /**
             * Lock para evitar problemas de concurrencia
             */
            $ultimoMovimiento = Kardex::where('producto_id', $producto_id)
                ->where('sucursal_id', $sucursal_id)
                ->lockForUpdate()
                ->orderByDesc('id')
                ->first();

            $stock_anterior = $ultimoMovimiento
                ? (float) $ultimoMovimiento->stock_nuevo
                : 0;

            $stock_nuevo = $stock_anterior + $cantidad;

            /**
             * ✅ VALIDACIÓN INTELIGENTE DE STOCK NEGATIVO
             * 
             * - Para SALIDAS (cantidad < 0): NO permitir stock negativo
             * - Para ENTRADAS (cantidad > 0): PERMITIR aunque el stock anterior sea negativo
             *   (esto ayuda a corregir inventarios desfasados)
             */
            if ($stock_nuevo < 0) {
                // Es una SALIDA (cantidad negativa)
                if ($cantidad < 0) {
                    throw new \Exception(
                        "Stock insuficiente para producto ID {$producto_id} en sucursal {$sucursal_id}. " .
                        "Stock actual: {$stock_anterior}, intentando retirar: " . abs($cantidad) . ". " .
                        "Operación: {$tipo_movimiento}, Referencia: {$referencia_type}#{$referencia_id}"
                    );
                }
                
                // Es una ENTRADA (cantidad positiva) - Solo registrar advertencia
                Log::warning("Stock negativo corregido mediante entrada", [
                    'producto_id' => $producto_id,
                    'sucursal_id' => $sucursal_id,
                    'stock_anterior' => $stock_anterior,
                    'cantidad_entrada' => $cantidad,
                    'stock_nuevo' => $stock_nuevo,
                    'tipo_movimiento' => $tipo_movimiento,
                    'referencia_type' => $referencia_type,
                    'referencia_id' => $referencia_id
                ]);
            }

            // Obtener el ID del usuario (puede ser null en comandos/jobs)
            $userId = Auth::check() ? Auth::id() : null;

            $kardex = Kardex::create([
                'producto_id' => $producto_id,
                'sucursal_id' => $sucursal_id,
                'lote_id' => $lote_id,
                'unidad_fisica_id' => $unidad_fisica_id,
                'costo_unitario' => $costo_unitario,
                'precio_operacion' => $precio_operacion,
                'valor_total_movimiento' => abs($cantidad) * $costo_unitario,
                'tipo_movimiento' => $tipo_movimiento,
                'cantidad' => $cantidad,
                'stock_anterior' => $stock_anterior,
                'stock_nuevo' => $stock_nuevo,
                'fecha_movimiento' => now(),
                'referencia_type' => $referencia_type,
                'referencia_id' => $referencia_id,
                'created_by' => $userId,
            ]);

            Log::info("Movimiento de kardex registrado", [
                'kardex_id' => $kardex->id,
                'producto_id' => $producto_id,
                'tipo_movimiento' => $tipo_movimiento,
                'cantidad' => $cantidad,
                'stock_anterior' => $stock_anterior,
                'stock_nuevo' => $stock_nuevo
            ]);

            return $kardex;
        });
    }

    /**
     * Obtener el histórico de stock para un producto
     */
    public static function historicoStock(
        int $producto_id,
        int $sucursal_id,
        ?string $fecha_desde = null,
        ?string $fecha_hasta = null
    ) {
        $query = Kardex::where('producto_id', $producto_id)
            ->where('sucursal_id', $sucursal_id)
            ->orderBy('fecha_movimiento', 'desc');
        
        if ($fecha_desde) {
            $query->where('fecha_movimiento', '>=', $fecha_desde);
        }
        
        if ($fecha_hasta) {
            $query->where('fecha_movimiento', '<=', $fecha_hasta);
        }
        
        return $query->get();
    }

    /**
     * Verificar si un movimiento ya existe (para unidades físicas)
     */
    public static function movimientoYaExiste(
        int $unidad_fisica_id,
        string $tipo_movimiento,
        string $referencia_type,
        int $referencia_id
    ): bool {
        return Kardex::where('unidad_fisica_id', $unidad_fisica_id)
            ->where('tipo_movimiento', $tipo_movimiento)
            ->where('referencia_type', $referencia_type)
            ->where('referencia_id', $referencia_id)
            ->exists();
    }
}