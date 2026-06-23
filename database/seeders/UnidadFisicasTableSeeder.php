<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UnidadFisicasTableSeeder extends Seeder
{
    public function run(): void
    {
        $todasUnidades = [];
        
        // =============================================================
        // HONDA XR150L - 45 unidades (TODAS en LIMA inicialmente)
        // =============================================================
        for ($i = 1; $i <= 45; $i++) {
            $todasUnidades[] = [
                'compra_id' => ($i <= 20) ? 1 : 2,
                'producto_id' => 4,
                'lote_id' => ($i <= 20) ? 1 : 2,
                'nro_serie_chasis' => "93HXR150L7M10023" . sprintf("%02d", $i),
                'nro_motor' => "XR150LE-90234" . sprintf("%02d", $i),
                'color_nombre' => ['Rojo', 'Negro', 'Blanco', 'Azul'][$i % 4],
                'estado_stock' => 'disponible',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        
        // =============================================================
        // YAMAHA MT15 - 43 unidades (TODAS en LIMA inicialmente)
        // =============================================================
        for ($i = 1; $i <= 43; $i++) {
            $todasUnidades[] = [
                'compra_id' => ($i <= 25) ? 3 : 4,
                'producto_id' => 5,
                'lote_id' => ($i <= 25) ? 3 : 4,
                'nro_serie_chasis' => "93YMT15XX8M5001" . sprintf("%02d", $i),
                'nro_motor' => "G3L2E-01452" . sprintf("%02d", $i),
                'color_nombre' => ['Azul Racing', 'Gris Mate', 'Cian Cyber', 'Negro'][$i % 4],
                'estado_stock' => 'disponible',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        
        // =============================================================
        // KTM DUKE 250 - 18 unidades (TODAS en LIMA inicialmente)
        // =============================================================
        for ($i = 1; $i <= 18; $i++) {
            $todasUnidades[] = [
                'compra_id' => 10,
                'producto_id' => 6,
                'lote_id' => 10,
                'nro_serie_chasis' => "93KDUKE25XM7001" . sprintf("%02d", $i),
                'nro_motor' => "DUKE250-7" . sprintf("%02d", $i),
                'color_nombre' => ['Naranja KTM', 'Negro', 'Blanco', 'Plateado'][$i % 4],
                'estado_stock' => 'disponible', 
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        
        foreach ($todasUnidades as $unidad) {
            DB::table('unidad_fisicas')->updateOrInsert(
                ['nro_serie_chasis' => $unidad['nro_serie_chasis']],
                $unidad
            );
        }
        
        $this->command->info('✅ Unidades físicas creadas en LIMA: ' . count($todasUnidades));
    }
}