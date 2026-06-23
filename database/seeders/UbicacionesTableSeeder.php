<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Inventario\Ubicacion;

class UbicacionesTableSeeder extends Seeder
{
    public function run(): void
    {
        // =============================================================
        // BAHÍA DE DESCARGA - PARA TODAS LAS SUCURSALES
        // =============================================================
        $bahias = [
            ['sucursal_id' => 1, 'nombre' => 'BAHIA DE DESCARGA - LIMA'],
            ['sucursal_id' => 2, 'nombre' => 'BAHIA DE DESCARGA - PIURA'],
            ['sucursal_id' => 3, 'nombre' => 'BAHIA DE DESCARGA - CHICLAYO'],
        ];
        
        foreach ($bahias as $bahia) {
            Ubicacion::create([
                'sucursal_id' => $bahia['sucursal_id'],
                'codigo_barras' => "BAHIA-{$bahia['sucursal_id']}",
                'pasillo' => 'BAH',
                'rack' => 'DESCARGA',
                'nivel' => 1,
                'estado' => 'LIBRE',
                'tipo_almacenamiento' => 'MIXTO',
                'capacidad_volumetrica' => 100,  // Capacidad grande para descarga
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
        
        $this->command->info('✅ Bahías de descarga creadas para todas las sucursales');
        
        // =============================================================
        // SUCURSAL 1 - LIMA (CASA CENTRAL) - ALMACENAMIENTO REAL
        // =============================================================
        $ubicacionesLima = [];
        
        // VEHÍCULOS: Racks A1-A16 (16 racks) × 4 niveles × 2 vehículos = 128 vehículos
        for ($rack = 1; $rack <= 16; $rack++) {
            for ($nivel = 1; $nivel <= 4; $nivel++) {
                $ubicacionesLima[] = [
                    'sucursal_id' => 1,
                    'codigo_barras' => "01-A{$rack}-0{$nivel}",
                    'pasillo' => 'A',
                    'rack' => "A{$rack}",
                    'nivel' => $nivel,
                    'estado' => 'LIBRE',
                    'tipo_almacenamiento' => 'VIN',
                    'capacidad_volumetrica' => 2,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }
        
        // PRODUCTOS GENERALES: Racks E1-E20 (20 racks) × 4 niveles
        for ($rack = 1; $rack <= 20; $rack++) {
            for ($nivel = 1; $nivel <= 4; $nivel++) {
                $ubicacionesLima[] = [
                    'sucursal_id' => 1,
                    'codigo_barras' => "01-E{$rack}-0{$nivel}",
                    'pasillo' => 'E',
                    'rack' => "E{$rack}",
                    'nivel' => $nivel,
                    'estado' => 'LIBRE',
                    'tipo_almacenamiento' => 'REPUESTOS',
                    'capacidad_volumetrica' => 10,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }
        
        foreach ($ubicacionesLima as $ubicacion) {
            Ubicacion::create($ubicacion);
        }
        
        $this->command->info('✅ Ubicaciones creadas en LIMA: ' . count($ubicacionesLima));
        
        // =============================================================
        // SUCURSAL 2 - PIURA - ALMACENAMIENTO REAL
        // =============================================================
        $ubicacionesPiura = [];
        
        // VEHÍCULOS: Racks A1-A8 (8 racks) × 4 niveles = 32 vehículos
        for ($rack = 1; $rack <= 8; $rack++) {
            for ($nivel = 1; $nivel <= 4; $nivel++) {
                $ubicacionesPiura[] = [
                    'sucursal_id' => 2,
                    'codigo_barras' => "02-A{$rack}-0{$nivel}",
                    'pasillo' => 'A',
                    'rack' => "A{$rack}",
                    'nivel' => $nivel,
                    'estado' => 'LIBRE',
                    'tipo_almacenamiento' => 'VIN',
                    'capacidad_volumetrica' => 2,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }
        
        // PRODUCTOS GENERALES: Racks E1-E10 (10 racks) × 4 niveles
        for ($rack = 1; $rack <= 10; $rack++) {
            for ($nivel = 1; $nivel <= 4; $nivel++) {
                $ubicacionesPiura[] = [
                    'sucursal_id' => 2,
                    'codigo_barras' => "02-E{$rack}-0{$nivel}",
                    'pasillo' => 'E',
                    'rack' => "E{$rack}",
                    'nivel' => $nivel,
                    'estado' => 'LIBRE',
                    'tipo_almacenamiento' => 'REPUESTOS',
                    'capacidad_volumetrica' => 10,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }
        
        foreach ($ubicacionesPiura as $ubicacion) {
            Ubicacion::create($ubicacion);
        }
        
        $this->command->info('✅ Ubicaciones creadas en PIURA: ' . count($ubicacionesPiura));
        
        // =============================================================
        // SUCURSAL 3 - CHICLAYO - ALMACENAMIENTO REAL
        // =============================================================
        $ubicacionesChiclayo = [];
        
        // VEHÍCULOS: Racks A1-A6 (6 racks) × 4 niveles = 24 vehículos
        for ($rack = 1; $rack <= 6; $rack++) {
            for ($nivel = 1; $nivel <= 4; $nivel++) {
                $ubicacionesChiclayo[] = [
                    'sucursal_id' => 3,
                    'codigo_barras' => "03-A{$rack}-0{$nivel}",
                    'pasillo' => 'A',
                    'rack' => "A{$rack}",
                    'nivel' => $nivel,
                    'estado' => 'LIBRE',
                    'tipo_almacenamiento' => 'VIN',
                    'capacidad_volumetrica' => 2,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }
        
        // PRODUCTOS GENERALES: Racks E1-E8 (8 racks) × 4 niveles
        for ($rack = 1; $rack <= 8; $rack++) {
            for ($nivel = 1; $nivel <= 4; $nivel++) {
                $ubicacionesChiclayo[] = [
                    'sucursal_id' => 3,
                    'codigo_barras' => "03-E{$rack}-0{$nivel}",
                    'pasillo' => 'E',
                    'rack' => "E{$rack}",
                    'nivel' => $nivel,
                    'estado' => 'LIBRE',
                    'tipo_almacenamiento' => 'REPUESTOS',
                    'capacidad_volumetrica' => 10,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }
        
        foreach ($ubicacionesChiclayo as $ubicacion) {
            Ubicacion::create($ubicacion);
        }
        
        $this->command->info('✅ Ubicaciones creadas en CHICLAYO: ' . count($ubicacionesChiclayo));
        
        $this->command->info('🎉 TOTAL DE UBICACIONES CREADAS: ' . 
            (count($bahias) + count($ubicacionesLima) + count($ubicacionesPiura) + count($ubicacionesChiclayo)));
    }
}