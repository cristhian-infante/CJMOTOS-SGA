<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Inventario\Kardex;
use App\Models\Inventario\Producto;
use App\Models\General\Sucursal;
use App\Models\Inventario\Lote;
use App\Models\Compras\Compra;
use App\Models\Compras\CompraDetalle;
use App\Models\Logistica\Transferencia;
use Carbon\Carbon;

class KardexTableSeeder extends Seeder
{
    public function run(): void
    {
        // Limpiar tabla primero
        Kardex::truncate();
        
        $sucursalLima = Sucursal::where('codigo', 'CJM-LIM-01')->first()->id;
        $sucursalPiura = Sucursal::where('codigo', 'CJM-PIU-01')->first()->id;
        
        $this->command->info("\n========== INICIANDO KARDEX SEEDER ==========\n");
        
        $kardexEntries = [];
        $stockTracker = [];
        
        // =============================================================
        // 1. PRIMERO: REGISTRAR TODAS LAS ENTRADAS POR COMPRA
        // (Esto asegura que el stock base sea correcto)
        // =============================================================
        
        $compraDetalles = CompraDetalle::with(['compra', 'producto', 'lote'])
            ->orderBy('compra_id') // Ordenar por compra para respetar cronología
            ->get();
        
        foreach ($compraDetalles as $detalle) {
            $compra = $detalle->compra;
            $producto = $detalle->producto;
            $lote = $detalle->lote;
            
            if (!$producto) continue;
            
            $key = "{$producto->id}_{$sucursalLima}_" . ($lote?->id ?? 'sin_lote');
            $stockAnterior = $stockTracker[$key] ?? 0;
            $cantidad = $detalle->cantidad_recibida;
            $costoUnitario = $detalle->precio_unitario;
            
            $kardexEntries[] = [
                'producto_id' => $producto->id,
                'sucursal_id' => $sucursalLima,
                'lote_id' => $lote?->id,
                'unidad_fisica_id' => null,
                'costo_unitario' => $costoUnitario,
                'precio_operacion' => $costoUnitario,
                'valor_total_movimiento' => $costoUnitario * $cantidad,
                'tipo_movimiento' => 'ENTRADA_COMPRA',
                'cantidad' => $cantidad,
                'stock_anterior' => $stockAnterior,
                'stock_nuevo' => $stockAnterior + $cantidad,
                'fecha_movimiento' => $compra->fecha_compra,
                'referencia_type' => 'App\\Models\\Compras\\Compra',
                'referencia_id' => $compra->id,
                'created_by' => 1,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ];
            
            $stockTracker[$key] = $stockAnterior + $cantidad;
        }
        
        $this->command->info("✅ 1. Entradas de compra registradas: " . count($kardexEntries));
        
        // =============================================================
        // 2. TRANSFERENCIA LIMA -> PIURA (2 Hondas)
        // AHORA el stockTracker ya tiene el stock correcto de las compras
        // =============================================================
        
        $transferencia1 = Transferencia::where('codigo_transferencia', 'TRF-2025-00001')->first();
        $loteHonda = Lote::where('numero_lote', 'LOTE-HONDA-001')->first();
        $productoHonda = Producto::where('codigo_sku', 'MOT-001')->first();
        
        if ($transferencia1 && $loteHonda && $productoHonda) {
            // ✅ Verificar stock suficiente antes de registrar
            $key = "{$productoHonda->id}_{$sucursalLima}_{$loteHonda->id}";
            $stockAnterior = $stockTracker[$key] ?? 0;
            $cantidadSalida = -2;
            
            // Validar que haya stock suficiente
            if ($stockAnterior + $cantidadSalida < 0) {
                $this->command->warn("⚠️ Stock insuficiente para transferencia 1. Se omite.");
            } else {
                // SALIDA de Lima
                $kardexEntries[] = [
                    'producto_id' => $productoHonda->id,
                    'sucursal_id' => $sucursalLima,
                    'lote_id' => $loteHonda->id,
                    'unidad_fisica_id' => null,
                    'costo_unitario' => 9500,
                    'precio_operacion' => 0,
                    'valor_total_movimiento' => 19000,
                    'tipo_movimiento' => 'TRANSFERENCIA_SALIDA',
                    'cantidad' => $cantidadSalida,
                    'stock_anterior' => $stockAnterior,
                    'stock_nuevo' => $stockAnterior + $cantidadSalida,
                    'fecha_movimiento' => $transferencia1->fecha_envio,
                    'referencia_type' => 'App\\Models\\Logistica\\Transferencia',
                    'referencia_id' => $transferencia1->id,
                    'created_by' => 1,
                    'created_at' => Carbon::now(),
                    'updated_at' => Carbon::now(),
                ];
                
                $stockTracker[$key] = $stockAnterior + $cantidadSalida;
                
                // ENTRADA a Piura
                $keyPiura = "{$productoHonda->id}_{$sucursalPiura}_{$loteHonda->id}";
                $stockAnteriorPiura = $stockTracker[$keyPiura] ?? 0;
                
                $kardexEntries[] = [
                    'producto_id' => $productoHonda->id,
                    'sucursal_id' => $sucursalPiura,
                    'lote_id' => $loteHonda->id,
                    'unidad_fisica_id' => null,
                    'costo_unitario' => 9500,
                    'precio_operacion' => 0,
                    'valor_total_movimiento' => 19000,
                    'tipo_movimiento' => 'TRANSFERENCIA_ENTRADA',
                    'cantidad' => 2,
                    'stock_anterior' => $stockAnteriorPiura,
                    'stock_nuevo' => $stockAnteriorPiura + 2,
                    'fecha_movimiento' => $transferencia1->fecha_recepcion,
                    'referencia_type' => 'App\\Models\\Logistica\\Transferencia',
                    'referencia_id' => $transferencia1->id,
                    'created_by' => 1,
                    'created_at' => Carbon::now(),
                    'updated_at' => Carbon::now(),
                ];
                
                $stockTracker[$keyPiura] = $stockAnteriorPiura + 2;
                $this->command->info("✅ Transferencia 1: 2 Hondas de Lima → Piura");
            }
        }
        
        // =============================================================
        // 3. TRANSFERENCIA LIMA -> CHICLAYO (3 Yamahas) - CORREGIDA
        // =============================================================
        
        $transferencia2 = Transferencia::where('codigo_transferencia', 'TRF-2025-00002')->first();
        $loteYamaha = Lote::where('numero_lote', 'LOTE-YAMAHA-001')->first();
        $productoYamaha = Producto::where('codigo_sku', 'MOT-002')->first();
        
        if ($transferencia2 && $loteYamaha && $productoYamaha) {
            $key = "{$productoYamaha->id}_{$sucursalLima}_{$loteYamaha->id}";
            $stockAnterior = $stockTracker[$key] ?? 0;
            $cantidadSalida = -3;
            
            // ✅ Validar que haya stock suficiente
            if ($stockAnterior + $cantidadSalida < 0) {
                $this->command->warn("⚠️ Stock insuficiente para transferencia 2. Stock actual: {$stockAnterior}, se omite.");
                $this->command->warn("   Esto indica que las compras de Yamaha MT15 no se registraron antes de la transferencia.");
            } else {
                // SALIDA de Lima
                $kardexEntries[] = [
                    'producto_id' => $productoYamaha->id,
                    'sucursal_id' => $sucursalLima,
                    'lote_id' => $loteYamaha->id,
                    'unidad_fisica_id' => null,
                    'costo_unitario' => 9800,
                    'precio_operacion' => 0,
                    'valor_total_movimiento' => 29400,
                    'tipo_movimiento' => 'TRANSFERENCIA_SALIDA',
                    'cantidad' => $cantidadSalida,
                    'stock_anterior' => $stockAnterior,
                    'stock_nuevo' => $stockAnterior + $cantidadSalida,
                    'fecha_movimiento' => $transferencia2->fecha_envio,
                    'referencia_type' => 'App\\Models\\Logistica\\Transferencia',
                    'referencia_id' => $transferencia2->id,
                    'created_by' => 1,
                    'created_at' => Carbon::now(),
                    'updated_at' => Carbon::now(),
                ];
                
                $stockTracker[$key] = $stockAnterior + $cantidadSalida;
                
                // ENTRADA a Chiclayo (sucursal 3)
                $sucursalChiclayo = Sucursal::where('codigo', 'CJM-CHI-01')->first()->id;
                $keyChiclayo = "{$productoYamaha->id}_{$sucursalChiclayo}_{$loteYamaha->id}";
                $stockAnteriorChiclayo = $stockTracker[$keyChiclayo] ?? 0;
                
                $kardexEntries[] = [
                    'producto_id' => $productoYamaha->id,
                    'sucursal_id' => $sucursalChiclayo,
                    'lote_id' => $loteYamaha->id,
                    'unidad_fisica_id' => null,
                    'costo_unitario' => 9800,
                    'precio_operacion' => 0,
                    'valor_total_movimiento' => 29400,
                    'tipo_movimiento' => 'TRANSFERENCIA_ENTRADA',
                    'cantidad' => 3,
                    'stock_anterior' => $stockAnteriorChiclayo,
                    'stock_nuevo' => $stockAnteriorChiclayo + 3,
                    'fecha_movimiento' => $transferencia2->fecha_recepcion ?? $transferencia2->fecha_envio,
                    'referencia_type' => 'App\\Models\\Logistica\\Transferencia',
                    'referencia_id' => $transferencia2->id,
                    'created_by' => 1,
                    'created_at' => Carbon::now(),
                    'updated_at' => Carbon::now(),
                ];
                
                $stockTracker[$keyChiclayo] = $stockAnteriorChiclayo + 3;
                $this->command->info("✅ Transferencia 2: 3 Yamahas de Lima → Chiclayo");
            }
        }
        
        // =============================================================
        // 4. GUARDAR TODOS LOS REGISTROS
        // =============================================================
        
        foreach ($kardexEntries as $entry) {
            Kardex::create($entry);
        }
        
        $this->command->info("\n✅ Total registros en Kardex: " . count($kardexEntries));
        
        // Mostrar stock final de Yamaha MT15 en Lima
        $stockFinalYamaha = $stockTracker["5_{$sucursalLima}_3"] ?? 0;
        $this->command->info("\n📊 Stock final YAMAHA MT15 en Lima: {$stockFinalYamaha} unidades");
        
        if ($stockFinalYamaha < 0) {
            $this->command->error("⚠️ ¡ALERTA! Stock negativo detectado. Revisa el orden de los movimientos.");
        } else {
            $this->command->info("✅ Stock correcto (no negativo)");
        }
    }
}