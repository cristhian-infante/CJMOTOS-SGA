<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Logistica\Transferencia;
use Carbon\Carbon;

class TransferenciasTableSeeder extends Seeder
{
    public function run(): void
    {
        $transferencias = [
            // Transferencia 1: LIMA -> PIURA (Hondas) - COMPLETADA
            [
                'codigo_transferencia' => 'TRF-2025-00001',
                'sucursal_con_stock_id' => 1,
                'sucursal_sin_stock_id' => 2,
                'sucursal_solicitante_id' => null,
                'estado' => 'recibido',
                'fecha_cargado' => '2025-04-28 09:00:00',
                'fecha_envio' => '2025-04-28 10:00:00',
                'fecha_recepcion' => '2025-05-03 14:30:00',
                'motivo' => 'reposicion',
                'tipo_solicitud' => 'ENVIO',
                'cargado_por' => 1,
                'enviado_por' => 1,
                'recibido_por' => 4,
                'observaciones' => 'Transferencia de 2 unidades Honda XR150',
                'created_by' => 1,
                'created_at' => '2025-04-25 09:00:00',
                'updated_at' => '2025-05-03 14:30:00',
            ],
            
            // Transferencia 2: LIMA -> CHICLAYO (Yamahas) - EN RUTA
            [
                'codigo_transferencia' => 'TRF-2025-00002',
                'sucursal_con_stock_id' => 1,
                'sucursal_sin_stock_id' => 3,
                'sucursal_solicitante_id' => null,
                'estado' => 'en_ruta',
                'fecha_cargado' => '2025-05-31 15:00:00',
                'fecha_envio' => '2025-06-01 09:30:00',
                'fecha_recepcion' => null,
                'motivo' => 'venta',
                'tipo_solicitud' => 'ENVIO',
                'cargado_por' => 1,
                'enviado_por' => 1,
                'recibido_por' => null,
                'observaciones' => 'Transferencia de 3 unidades Yamaha MT15',
                'created_by' => 1,
                'created_at' => '2025-05-28 15:00:00',
                'updated_at' => '2025-06-01 09:30:00',
            ],
            
            // Transferencia 3: PIURA -> LIMA (Solicitud de repuestos) - PENDIENTE
            [
                'codigo_transferencia' => 'SOL-2026-00001',
                'sucursal_con_stock_id' => 1,  // Lima tiene el stock
                'sucursal_sin_stock_id' => 2,  // Piura recibe
                'sucursal_solicitante_id' => 2, // Piura solicita
                'estado' => 'pendiente',
                'fecha_cargado' => null,
                'fecha_envio' => null,
                'fecha_recepcion' => null,
                'motivo' => 'reposicion',
                'tipo_solicitud' => 'SOLICITUD',
                'solicitado_por' => 4,
                'aprobado_por' => null,
                'cargado_por' => null,
                'enviado_por' => null,
                'recibido_por' => null,
                'fecha_solicitud' => '2026-06-01 10:00:00',
                'fecha_aprobacion' => null,
                'fecha_requerida' => '2026-06-15',
                'motivo_rechazo' => null,
                'observaciones' => 'Solicitud de aceites y filtros para mantenimiento',
                'created_by' => 4,
                'created_at' => '2026-06-01 10:00:00',
                'updated_at' => '2026-06-01 10:00:00',
            ],
        ];
        
        foreach ($transferencias as $transferencia) {
            Transferencia::create($transferencia);
        }
        
        $this->command->info('✅ Transferencias creadas: ' . count($transferencias));
    }
}