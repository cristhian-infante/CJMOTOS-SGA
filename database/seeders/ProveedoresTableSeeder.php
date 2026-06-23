<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Carbon;

class ProveedoresTableSeeder extends Seeder
{
    public function run(): void
    {
        // =============================================================
        // Proveedor 1: LOCAL - Perú
        // =============================================================
        DB::table('proveedores')->insert([
            'slug'=>'repuestos-motor-sac',
            'ruc' => '20100000001',
            'razon_social' => 'REPUESTOS MOTOR SAC',
            'nombre_comercial' => 'MOTOR',
            'contacto_nombre' => 'Luis Rodriguez',
            'correo' => 'repuestos.motor@gmail.com',
            'telefono' => '987654321',
            'whatsapp' => '987654321',
            'direccion' => 'Av. Argentina 1234, Lima, Perú',
            'web' => 'www.repuestosmotor.com.pe',
            'tipo_persona' => 'juridica',
            'representante_legal' => 'Luis Rodriguez Pérez',
            'codigo_contribuyente' => '20100000001',
            'pais_origen' => 'Perú',
            'codigo_aduanero' => null,
            'numero_partida_arancelaria' => null,
            'incoterm' => null,
            'puerto_embarque' => null,
            'puerto_llegada' => null,
            'tiempo_entrega_dias' => 2,
            'es_importador_directo' => false,
            'moneda_contrato' => 'PEN',
            'ajuste_tipo_cambio' => false,
            'plazo_credito_dias' => 30,
            'descuento_volumen_porcentaje' => 5.00,
            'condicion_pago' => 'credito',
            'banco' => 'BCP',
            'numero_cuenta' => '191-1234567-89',
            'tipo_cuenta' => 'corriente',
            'cci' => '00219100123456789012',
            'es_fabricante' => false,
            'es_distribuidor' => true,
            'stock_minimo_compra' => 10,
            'politica_devolucion_dias' => 15,
            'certificacion_calidad' => true,
            'fecha_ultima_auditoria_calidad' => '2024-01-15',
            'fecha_certificacion_iso' => '2023-06-10',
            'esta_activo' => true,
            'observaciones' => 'Proveedor principal de repuestos para motos lineales',
            'clasificacion' => 'nacional',
            // ALMACENAR COMO JSON (IDs de marcas, categorías y sucursales)
            'marcas_suministradas_ids' => json_encode([2, 1, 3]), // Honda(2), Yamaha(1), Suzuki(3)
            'categorias_suministradas_ids' => json_encode([3, 4]), // Repuestos(3), Accesorios(4)
            'sucursales_cobertura_ids' => json_encode([1, 2, 3]), // Sucursales 1,2,3
            'created_by' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // =============================================================
        // Proveedor 2: EXTRANJERO - China (Importador)
        // =============================================================
        DB::table('proveedores')->insert([
            'slug'=> 'china-motorparts-international-ltd',
            'ruc' => '20345678901',
            'razon_social' => 'CHINA MOTORPARTS INTERNATIONAL LTD',
            'nombre_comercial' => 'CHINA MOTORPARTS',
            'contacto_nombre' => 'Wei Zhang',
            'correo' => 'ventas@chinamotorparts.com',
            'telefono' => '+86 13800138000',
            'whatsapp' => '+86 13800138000',
            'direccion' => 'No. 888, Longhua Road, Shanghai, China',
            'web' => 'www.chinamotorparts.com',
            'tipo_persona' => 'juridica',
            'representante_legal' => 'Wei Zhang',
            'codigo_contribuyente' => 'CN91310000672345678X',
            'pais_origen' => 'China',
            'codigo_aduanero' => 'AGENTE-IMP-001',
            'numero_partida_arancelaria' => '8714.10.00.00',
            'incoterm' => 'CIF',
            'puerto_embarque' => 'Shanghai',
            'puerto_llegada' => 'Callao',
            'tiempo_entrega_dias' => 45,
            'es_importador_directo' => true,
            'moneda_contrato' => 'USD',
            'ajuste_tipo_cambio' => true,
            'plazo_credito_dias' => 60,
            'descuento_volumen_porcentaje' => 12.50,
            'condicion_pago' => 'credito',
            'banco' => 'Bank of China',
            'numero_cuenta' => '6013820800001234567',
            'tipo_cuenta' => 'corriente',
            'cci' => 'BKCHCNBJ123456789012',
            'es_fabricante' => true,
            'es_distribuidor' => false,
            'stock_minimo_compra' => 500,
            'politica_devolucion_dias' => 30,
            'certificacion_calidad' => true,
            'fecha_ultima_auditoria_calidad' => '2024-02-20',
            'fecha_certificacion_iso' => '2024-01-15',
            'esta_activo' => true,
            'observaciones' => 'Importador directo desde China. Especialistas en repuestos para motos de media y alta cilindrada. Mínimo de compra: 500 unidades',
            'clasificacion' => 'internacional',
            'marcas_suministradas_ids' => json_encode([7, 5, 2]), // BMW(7), KTM(5), Honda(2)
            'categorias_suministradas_ids' => json_encode([1, 2, 3]), // Motos(1), Scooters(2), Repuestos(3)
            'sucursales_cobertura_ids' => json_encode([1, 2]), // Sucursales 1 y 2
            'created_by' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}