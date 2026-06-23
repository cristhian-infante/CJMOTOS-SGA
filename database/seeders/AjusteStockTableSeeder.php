<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Inventario\AjusteStock;
use Carbon\Carbon;

class AjusteStockTableSeeder extends Seeder
{
    public function run(): void
    {
         $ajustesStock = [
            // Ajuste por merma en Lima
            [
                'codigo_ajuste' => 'AJ-2025-00001',
                'sucursal_id' => 1,
                'producto_id' => 1,
                'lote_id' => null,
                'unidad_fisica_id' => null,
                'cantidad_sistema' => 30,
                'cantidad_fisica' => 28,
                'cantidad_ajuste' => -2,
                'tipo_ajuste' => 'DECREMENTO',
                'motivo' => 'MERMA',
                'observaciones' => 'Derrame de 2 unidades de aceite en almacén',
                'fecha_ajuste' => '2025-04-10 09:00:00',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // Ajuste por error de conteo en Piura
            [
                'codigo_ajuste' => 'AJ-2025-00002',
                'sucursal_id' => 1,
                'producto_id' => 4,
                'lote_id' => 2,
                'unidad_fisica_id' => null,
                'cantidad_sistema' => 3,
                'cantidad_fisica' => 4,
                'cantidad_ajuste' => 1,
                'tipo_ajuste' => 'INCREMENTO',
                'motivo' => 'ERROR_CONTEO',
                'observaciones' => 'Se encontró una unidad no registrada en sistema',
                'fecha_ajuste' => '2025-04-12 11:30:00',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // Ajuste por deterioro de batería
            [
                'codigo_ajuste' => 'AJ-2025-00003',
                'sucursal_id' => 1,
                'producto_id' => 2,
                'lote_id' => null,
                'unidad_fisica_id' => null,
                'cantidad_sistema' => 15,
                'cantidad_fisica' => 13,
                'cantidad_ajuste' => -2,
                'tipo_ajuste' => 'DECREMENTO',
                'motivo' => 'DETERIORO',
                'observaciones' => 'Baterías vencidas por fecha de fabricación',
                'fecha_ajuste' => '2025-04-15 14:00:00',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // Ajuste sobre unidad específica
            [
                'codigo_ajuste' => 'AJ-2025-00004',
                'sucursal_id' => 1,
                'producto_id' => 4,
                'lote_id' => 1,
                'unidad_fisica_id' => 5,
                'cantidad_sistema' => 1,
                'cantidad_fisica' => 0,
                'cantidad_ajuste' => -1,
                'tipo_ajuste' => 'DECREMENTO',
                'motivo' => 'DETERIORO',
                'observaciones' => 'Moto con daño estructural grave, dada de baja',
                'fecha_ajuste' => '2025-04-18 10:00:00',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach($ajustesStock as $ajuste){
            AjusteStock::create($ajuste);
        }
    }
}
