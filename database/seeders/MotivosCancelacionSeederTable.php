<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\compras\MotivoCancelacion;
use Illuminate\Support\Facades\Schema;

class MotivosCancelacionSeederTable extends Seeder
{
    public function run(): void
    {
        // ✅ Deshabilitar restricciones de clave foránea
        Schema::disableForeignKeyConstraints();
        MotivoCancelacion::truncate();
        Schema::enableForeignKeyConstraints();

        $motivos = [
            // 🔴 MOTIVOS DE PÉRDIDA
            [
                'motivo' => 'Perdida',
                'descripcion' => 'Pérdida de unidades durante el proceso logístico',
                'tipo' => 'perdida',
                'requiere_comentario' => true,
                'orden' => 1,
                'esta_activo' => true,
                'created_by' => 1,
                'updated_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'motivo' => 'Deterioro',
                'descripcion' => 'Unidades en mal estado o dañadas',
                'tipo' => 'perdida',
                'requiere_comentario' => true,
                'orden' => 2,
                'esta_activo' => true,
                'created_by' => 1,
                'updated_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'motivo' => 'Robo',
                'descripcion' => 'Robo de unidades',
                'tipo' => 'perdida',
                'requiere_comentario' => true,
                'orden' => 3,
                'esta_activo' => true,
                'created_by' => 1,
                'updated_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            
            // 🟢 MOTIVOS DE LIBERACIÓN
            [
                'motivo' => 'Cambio de proveedor',
                'descripcion' => 'Se cambió de proveedor para esta orden',
                'tipo' => 'liberacion',
                'requiere_comentario' => false,
                'orden' => 4,
                'esta_activo' => true,
                'created_by' => 1,
                'updated_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'motivo' => 'Renegociación de precios',
                'descripcion' => 'Se renegociaron los precios de las unidades',
                'tipo' => 'liberacion',
                'requiere_comentario' => false,
                'orden' => 5,
                'esta_activo' => true,
                'created_by' => 1,
                'updated_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'motivo' => 'Problemas aduanales',
                'descripcion' => 'Problemas con aduana que impiden la importación',
                'tipo' => 'liberacion',
                'requiere_comentario' => true,
                'orden' => 6,
                'esta_activo' => true,
                'created_by' => 1,
                'updated_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'motivo' => 'Problemas de embarque',
                'descripcion' => 'Se presentaron problemas de embarque',
                'tipo' => 'liberacion',
                'requiere_comentario' => true,
                'orden' => 7,
                'esta_activo' => true,
                'created_by' => 1,
                'updated_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'motivo' => 'Error en creación de OC',
                'descripcion' => 'Se cometió un error en la creación de la orden de compra',
                'tipo' => 'liberacion',
                'requiere_comentario' => true,
                'orden' => 8,
                'esta_activo' => true,
                'created_by' => 1,
                'updated_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach ($motivos as $motivo) {
            MotivoCancelacion::create($motivo);
        }

        $this->command->info('✅ ' . count($motivos) . ' motivos de cancelación insertados correctamente.');
    }
}