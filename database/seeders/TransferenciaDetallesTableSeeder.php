<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Logistica\DetalleTransferencia;
use App\Models\Logistica\Transferencia;
use App\Models\Logistica\ContenedorLpn;
use Carbon\Carbon;

class TransferenciaDetallesTableSeeder extends Seeder
{
    public function run(): void
    {
        $transferencia1 = Transferencia::where('codigo_transferencia', 'TRF-2025-00001')->first();
        $transferencia2 = Transferencia::where('codigo_transferencia', 'TRF-2025-00002')->first();
        $transferencia3 = Transferencia::where('codigo_transferencia', 'SOL-2026-00001')->first();
        
        // ✅ CORREGIDO: Buscar LPNs específicos por su contenido
        
        // Buscar un LPN que contenga Hondas (producto_id 4)
        $lpnHondas = ContenedorLpn::whereHas('contenidos', function($query) {
                $query->where('producto_id', 4);
            })
            ->where('sucursal_id', 1)
            ->first();
        
        // Buscar un LPN que contenga Yamahas (producto_id 5)
        $lpnYamahas = ContenedorLpn::whereHas('contenidos', function($query) {
                $query->where('producto_id', 5);
            })
            ->where('sucursal_id', 1)
            ->first();
        
        // Mostrar información de depuración
        $this->command->info("🔍 LPN para Hondas: " . ($lpnHondas ? $lpnHondas->codigo_lpn : 'NO ENCONTRADO'));
        $this->command->info("🔍 LPN para Yamahas: " . ($lpnYamahas ? $lpnYamahas->codigo_lpn : 'NO ENCONTRADO'));
        
        $detalles = [
            // Detalle Transferencia 1: 2 Hondas
            [
                'transferencia_id' => $transferencia1->id,
                'contenedor_lpn_id' => $lpnHondas?->id,
                'producto_id' => 4,
                'lote_id' => 1,
                'unidad_fisica_id' => null,
                'cantidad' => 2,
                'created_by' => 1,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ],
            
            // Detalle Transferencia 2: 3 Yamahas
            [
                'transferencia_id' => $transferencia2->id,
                'contenedor_lpn_id' => $lpnYamahas?->id,
                'producto_id' => 5,
                'lote_id' => 3,
                'unidad_fisica_id' => null,
                'cantidad' => 3,
                'created_by' => 1,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ],

            // SOLICITUD 3: Aceite y Filtros
            [
                'transferencia_id' => $transferencia3?->id,
                'contenedor_lpn_id' => null,
                'producto_id' => 1,
                'lote_id' => null,
                'unidad_fisica_id' => null,
                'cantidad' => 50,
                'created_by' => 4,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ],
            [
                'transferencia_id' => $transferencia3?->id,
                'contenedor_lpn_id' => null,
                'producto_id' => 3,
                'lote_id' => null,
                'unidad_fisica_id' => null,
                'cantidad' => 30,
                'created_by' => 4,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ],
        ];
        
        foreach ($detalles as $detalle) {
            DetalleTransferencia::create($detalle);
        }
        
        $this->command->info('✅ Detalles de transferencia creados: ' . count($detalles));
    }
}