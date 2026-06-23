<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Inventario\ProductoEspecificacion;

class ProductoEspecificacionesTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $EspecificacionesVehiculos = [
            [
                'id' => 1,
                'producto_id' => 4,
                'tipo_vehiculo' => 'Chacra / Todo Terreno', // Por su categoría On-Off / Trail
                'cilindraje' => '149.1 cc',
                'ciclo_motor' => '4 Tiempos (4T)',
                'tipo_motor' => 'Monocilíndrico',
                'nro_valvulas' => '2',
                'potencia_maxima' => '12.1 HP @ 7750 RPM',
                'torque_maximo' => '12.5 Nm @ 6000 RPM',
                'alimentacion' => 'Carburador',
                'sistema_refrigeracion' => 'Aire',
                'sistema_encendido' => 'Eléctrico',
                'tipo_transmision' => 'Mecánica',
                'transmision_detalle' => '5 velocidades',
                'transmision_final' => 'Cadena',
                'tipo_traccion' => '2WD (4x2)',
                'tipo_clutch' => 'Húmedo',
                'tipo_chasis' => 'Tipo tubular',
                'suspension_delantera' => 'Horquilla Telescópica',
                'suspension_trasera' => 'Monoamortiguador',
                'freno_delantero_tipo' => 'Disco Hidráulico',
                'freno_trasero_tipo' => 'Tambor',
                'tecnologia_frenado' => 'Ninguno',
                'medida_neumatico_delantero' => '90/90-19',
                'medida_neumatico_trasero' => '110/90-17',
                'tipo_rin' => 'Radios de alambre',
                'peso_seco_kg' => 129.00,
                'capacidad_tanque_galones' => '3.1 gales',
                'capacidad_carga_kg' => '150 kg',
                'dimensiones_largo_ancho_alto' => '2100mm x 820mm x 1125mm',
                'distancia_suelo_mm' => '245mm',
                'anio_fabricacion_modelo' => 2026,
                'norma_emisiones' => 'Euro 3',
                'posicion_manejo' => 'Ergonómica',
                'tipo_iluminacion' => 'Halógeno',
                'tipo_tablero' => 'Analógico',
                'extras_equipamiento' => 'Parrilla trasera de fábrica para carga, protectores de horquilla',
                'material_construccion' => 'Acero y plástico ABS',
                'nro_parte_fabricante' => 'XR150L-HON-2026',
                'modelos_compatibles' => 'Repuestos compatibles con series XR125 y XR150',
                'origen_pais' => 'China / Japón',
                'created_by' => null,
                'updated_by' => null,
                'deleted_by' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 2,
                'producto_id' => 5,
                'tipo_vehiculo' => 'Pistera', // Categoría Hyper Naked / Street
                'cilindraje' => '155 cc',
                'ciclo_motor' => '4 Tiempos (4T)',
                'tipo_motor' => 'Monocilíndrico',
                'nro_valvulas' => '4',
                'potencia_maxima' => '19.0 HP @ 10000 RPM',
                'torque_maximo' => '14.7 Nm @ 8500 RPM',
                'alimentacion' => 'Inyección Electrónica (EFI)',
                'sistema_refrigeracion' => 'Líquida',
                'sistema_encendido' => 'Eléctrico',
                'tipo_transmision' => 'Mecánica',
                'transmision_detalle' => '6 velocidades con sistema VVA (Válvulas Variables)',
                'transmision_final' => 'Cadena',
                'tipo_traccion' => '2WD (4x2)',
                'tipo_clutch' => 'Anti-rebote', // Cuenta con Embrague Asistido y Anti-rebote (A&S)
                'tipo_chasis' => 'Cuna de acero', // Chasis DeltaBox insignia de Yamaha
                'suspension_delantera' => 'Horquilla Invertida',
                'suspension_trasera' => 'Monoamortiguador',
                'freno_delantero_tipo' => 'Disco Hidráulico',
                'freno_trasero_tipo' => 'Disco Hidráulico',
                'tecnologia_frenado' => 'ABS Single Channel',
                'medida_neumatico_delantero' => '100/80-17',
                'medida_neumatico_trasero' => '140/70-17',
                'tipo_rin' => 'Aleación',
                'peso_seco_kg' => 139.00,
                'capacidad_tanque_galones' => '2.6 galones',
                'capacidad_carga_kg' => '130 kg',
                'dimensiones_largo_ancho_alto' => '2020mm x 800mm x 1070mm',
                'distancia_suelo_mm' => '170mm',
                'anio_fabricacion_modelo' => 2026,
                'norma_emisiones' => 'Euro 5',
                'posicion_manejo' => 'Agresiva',
                'tipo_iluminacion' => 'LED',
                'tipo_tablero' => 'Pantalla TFT / LCD',
                'extras_equipamiento' => 'Conectividad Bluetooth Y-Connect, Luces de posición LED diurnas',
                'material_construccion' => 'Aluminio, acero Deltabox y polímeros de alta resistencia',
                'nro_parte_fabricante' => 'MT15-YAM-2026',
                'modelos_compatibles' => 'Comparte componentes de motor con la Yamaha R15 V4',
                'origen_pais' => 'India / Japón',
                'created_by' => null,
                'updated_by' => null,
                'deleted_by' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];
        foreach ($EspecificacionesVehiculos as $EspecificacionesVehiculo) {
            ProductoEspecificacion::create($EspecificacionesVehiculo);
        }
    }
}
