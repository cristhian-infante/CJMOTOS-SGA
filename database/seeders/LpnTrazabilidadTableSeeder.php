<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Logistica\LpnTrazabilidad;
use App\Models\Logistica\ContenedorLpn;
use App\Models\Logistica\Transferencia;
use Carbon\Carbon;

class LpnTrazabilidadTableSeeder extends Seeder
{
    public function run(): void
    {
        LpnTrazabilidad::truncate();
        
        $this->command->info("\n========== INICIANDO LPN TRAZABILIDAD SEEDER ==========\n");
        
        $trazabilidad = [];
        
        // =============================================================
        // 1. CREACIÓN DE LPNs (todos los LPNs y CTNs)
        // Usamos fechas coherentes con las compras (2025-2026)
        // =============================================================
        
        $todosLosLpns = ContenedorLpn::all();
        
        // Fecha de creación: un poco antes de la primera transferencia
        $fechaCreacion = Carbon::create(2025, 5, 20, 10, 0, 0);
        
        foreach ($todosLosLpns as $lpn) {
            $trazabilidad[] = [
                'contenedor_lpn_id' => $lpn->id,
                'sucursal_origen_id' => null,
                'sucursal_destino_id' => $lpn->sucursal_id,
                'transferencia_id' => null,
                'tipo_movimiento' => 'CREACION',
                'estado_anterior' => null,
                'estado_nuevo' => $lpn->estado,
                'ubicacion_origen_id' => null,
                'ubicacion_destino_id' => $lpn->ubicacion_id,
                'observaciones' => "LPN/CTN creado en sucursal",
                'created_by' => 1,
                'created_at' => $fechaCreacion,  // ← FECHA COHERENTE
                'updated_at' => Carbon::now(),
            ];
        }
        
        // =============================================================
        // 2. TRANSFERENCIA 1: LIMA -> PIURA (LPN de Hondas)
        // =============================================================
        
        $transferencia1 = Transferencia::where('codigo_transferencia', 'TRF-2025-00001')->first();
        $lpnHondas = ContenedorLpn::where('tipo_lpn', 'LPN')->first();
        
        if ($transferencia1 && $lpnHondas) {
            // Salida de Lima
            $trazabilidad[] = [
                'contenedor_lpn_id' => $lpnHondas->id,
                'sucursal_origen_id' => 1,
                'sucursal_destino_id' => 2,
                'transferencia_id' => $transferencia1->id,
                'tipo_movimiento' => 'TRANSFERENCIA_SALIDA',
                'estado_anterior' => 'CON_STOCK',
                'estado_nuevo' => 'EN_TRANSITO',
                'ubicacion_origen_id' => $lpnHondas->ubicacion_id,
                'ubicacion_destino_id' => null,
                'observaciones' => 'LPN enviado a Piura con 2 Honda XR150',
                'created_by' => 1,
                'created_at' => $transferencia1->fecha_envio ?? Carbon::create(2025, 4, 28, 10, 0, 0),
                'updated_at' => Carbon::now(),
            ];
        }
        
        // =============================================================
        // 3. TRANSFERENCIA 2: LIMA -> CHICLAYO (LPN de Yamahas)
        // =============================================================
        
        $transferencia2 = Transferencia::where('codigo_transferencia', 'TRF-2025-00002')->first();
        $lpnYamahas = ContenedorLpn::where('tipo_lpn', 'LPN')->skip(1)->first();
        
        if ($transferencia2 && $lpnYamahas) {
            // Salida de Lima
            $trazabilidad[] = [
                'contenedor_lpn_id' => $lpnYamahas->id,
                'sucursal_origen_id' => 1,
                'sucursal_destino_id' => 3,
                'transferencia_id' => $transferencia2->id,
                'tipo_movimiento' => 'TRANSFERENCIA_SALIDA',
                'estado_anterior' => 'CON_STOCK',
                'estado_nuevo' => 'EN_TRANSITO',
                'ubicacion_origen_id' => $lpnYamahas->ubicacion_id,
                'ubicacion_destino_id' => null,
                'observaciones' => 'LPN enviado a Chiclayo con 3 Yamaha MT15',
                'created_by' => 1,
                'created_at' => $transferencia2->fecha_envio ?? Carbon::create(2025, 6, 1, 9, 30, 0),
                'updated_at' => Carbon::now(),
            ];
            
            
        }
        
        // =============================================================
        // 4. GUARDAR
        // =============================================================
        
        foreach ($trazabilidad as $item) {
            LpnTrazabilidad::create($item);
        }
        
        $this->command->info("✅ LpnTrazabilidad creada con " . count($trazabilidad) . " registros");
    }
}