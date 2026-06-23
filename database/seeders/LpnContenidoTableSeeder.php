<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Logistica\ContenedorLpn;
use App\Models\Logistica\LpnContenido;
use App\Models\Inventario\Producto;
use App\Models\Inventario\UnidadFisica;
use App\Models\Inventario\Lote;
use App\Models\Compras\Compra;
use App\Models\Compras\CompraDetalle;
use App\Models\General\Sucursal;
use App\Models\Inventario\Ubicacion;
use Carbon\Carbon;
use Illuminate\Support\Facades\Schema;

class LpnContenidoTableSeeder extends Seeder
{
    public function run(): void
    {
        // ✅ Deshabilitar restricciones de clave foránea (multi-DB)
        Schema::disableForeignKeyConstraints();
        
        // Limpiar tablas
        LpnContenido::truncate();
        ContenedorLpn::truncate();
        
        // ✅ Habilitar restricciones
        Schema::enableForeignKeyConstraints();
        
        $this->command->info("\n========== INICIANDO LPN CONTENIDO SEEDER ==========\n");
        
        $sucursalLima = Sucursal::where('codigo', 'CJM-LIM-01')->first()->id;
        
        // =============================================================
        // 1. OBTENER COMPRAS Y SUS LOTES
        // =============================================================
        
        $compraOC2 = Compra::where('numero_orden', 'OC-2026-01-02')->first();
        $loteOC2 = Lote::where('numero_lote', 'LOTE-MOTUL-003')->first();
        $detalleOC2 = CompraDetalle::where('compra_id', $compraOC2?->id)->where('producto_id', 1)->first();
        
        $compraOC5 = Compra::where('numero_orden', 'OC-2026-01-05')->first();
        $loteOC5 = Lote::where('numero_lote', 'LOTE-MOTUL-001')->first();
        $detalleOC5 = CompraDetalle::where('compra_id', $compraOC5?->id)->where('producto_id', 1)->first();
        
        $compraOC6 = Compra::where('numero_orden', 'OC-2026-01-06')->first();
        $loteOC6 = Lote::where('numero_lote', 'LOTE-MOTUL-002')->first();
        $detalleOC6 = CompraDetalle::where('compra_id', $compraOC6?->id)->where('producto_id', 1)->first();
        
        $compraOC7 = Compra::where('numero_orden', 'OC-2026-01-07')->first();
        $loteOC7 = Lote::where('numero_lote', 'LOTE-YUASA-001')->first();
        $detalleOC7 = CompraDetalle::where('compra_id', $compraOC7?->id)->where('producto_id', 2)->first();
        
        $compraOC8 = Compra::where('numero_orden', 'OC-2026-01-08')->first();
        $loteOC8 = Lote::where('numero_lote', 'LOTE-YUASA-002')->first();
        $detalleOC8 = CompraDetalle::where('compra_id', $compraOC8?->id)->where('producto_id', 2)->first();
        
        $compraOC9 = Compra::where('numero_orden', 'OC-2026-01-09')->first();
        $loteOC9 = Lote::where('numero_lote', 'LOTE-FILTRO-001')->first();
        $detalleOC9 = CompraDetalle::where('compra_id', $compraOC9?->id)->where('producto_id', 3)->first();
        
        // =============================================================
        // 2. OBTENER UNIDADES FÍSICAS POR PRODUCTO
        // =============================================================
        
        $hondas = UnidadFisica::where('producto_id', 4)->get();
        $yamahas = UnidadFisica::where('producto_id', 5)->get();
        $ktms = UnidadFisica::where('producto_id', 6)->get();
        
        $this->command->info("📊 Unidades encontradas: Hondas: {$hondas->count()}, Yamahas: {$yamahas->count()}, KTMs: {$ktms->count()}");
        
        // =============================================================
        // 3. CREAR CTNs PARA PRODUCTOS GENERALES Y ASIGNAR CONTENIDO
        // =============================================================
        
        $contenidos = [];
        $ctnCounter = 1;
        
        $productosGenerales = [
            [
                'detalle' => $detalleOC2,
                'lote' => $loteOC2,
                'producto_id' => 1,
                'cantidad' => 250,
                'descripcion' => 'OC-2026-01-02 Aceite Motul',
            ],
            [
                'detalle' => $detalleOC2,
                'lote' => $loteOC2,
                'producto_id' => 1,
                'cantidad' => 50,
                'descripcion' => 'OC-2026-01-02 Aceite Motul',
            ],
            [
                'detalle' => $detalleOC5,
                'lote' => $loteOC5,
                'producto_id' => 1,
                'cantidad' => 200,
                'descripcion' => 'OC-2026-01-05 Aceite Motul',
            ],
            [
                'detalle' => $detalleOC6,
                'lote' => $loteOC6,
                'producto_id' => 1,
                'cantidad' => 150,
                'descripcion' => 'OC-2026-01-06 Aceite Motul',
            ],
            [
                'detalle' => $detalleOC7,
                'lote' => $loteOC7,
                'producto_id' => 2,
                'cantidad' => 100,
                'descripcion' => 'OC-2026-01-07 Baterías Yuasa',
            ],
            [
                'detalle' => $detalleOC8,
                'lote' => $loteOC8,
                'producto_id' => 2,
                'cantidad' => 50,
                'descripcion' => 'OC-2026-01-08 Baterías Yuasa',
            ],
            [
                'detalle' => $detalleOC9,
                'lote' => $loteOC9,
                'producto_id' => 3,
                'cantidad' => 70,
                'descripcion' => 'OC-2026-01-09 Filtros de Aire',
            ],
            [
                'detalle' => $detalleOC9,
                'lote' => $loteOC9,
                'producto_id' => 3,
                'cantidad' => 30,
                'descripcion' => 'OC-2026-01-09 Filtros de Aire',
            ],
        ];

        // Deshabilitar restricciones antes de insertar
        Schema::disableForeignKeyConstraints();

        foreach ($productosGenerales as $item) {
            if (!$item['detalle'] || !$item['lote']) {
                $this->command->warn("⚠️ No se pudo generar {$item['descripcion']}");
                continue;
            }

            // Buscar una ubicación libre para el CTN
            $ubicacion = Ubicacion::where('sucursal_id', $sucursalLima)
                ->where('tipo_almacenamiento', 'REPUESTOS')
                ->where('estado', 'LIBRE')
                ->first();
            
            if (!$ubicacion) {
                $this->command->error("❌ No hay ubicaciones libres para CTN");
                return;
            }
            
            // Crear el CTN
            $codigoLpn = 'CTNLIM01' . str_pad($ctnCounter++, 8, '0', STR_PAD_LEFT);
            $ctn = ContenedorLpn::create([
                'codigo_lpn' => $codigoLpn,
                'sucursal_id' => $sucursalLima,
                'ubicacion_id' => $ubicacion->id,
                'estado' => 'CON_STOCK',
                'tipo_lpn' => 'CTN',
                'created_by' => 1,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ]);
            
            // Marcar ubicación como ocupada
            $ubicacion->update(['estado' => 'OCUPADO']);
            
            // Asignar contenido
            $contenidos[] = [
                'contenedor_lpn_id' => $ctn->id,
                'producto_id' => $item['producto_id'],
                'compra_detalle_id' => $item['detalle']->id,
                'lote_id' => $item['lote']->id,
                'unidad_fisica_id' => null,
                'cantidad' => $item['cantidad'],
                'created_by' => 1,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ];

            $this->command->info("✅ CTN {$codigoLpn} → {$item['descripcion']} ({$item['cantidad']}u)");
        }
        
        // =============================================================
        // 4. CREAR LPNs PARA VEHÍCULOS Y ASIGNAR CONTENIDO
        // =============================================================

        if ($hondas->count() > 0 || $yamahas->count() > 0 || $ktms->count() > 0) {
            $this->command->info("\n🚗 Asignando vehículos...");
            
            $lpnCounter = 1;

            // ========== HONDAS (2 por LPN) ==========
            foreach ($hondas->chunk(2) as $chunk) {
                // Buscar ubicación VIN libre
                $ubicacion = Ubicacion::where('sucursal_id', $sucursalLima)
                    ->where('tipo_almacenamiento', 'VIN')
                    ->where('estado', 'LIBRE')
                    ->first();
                
                if (!$ubicacion) {
                    $this->command->error("❌ No hay ubicaciones libres para LPN de Hondas");
                    break;
                }
                
                // Crear LPN
                $codigoLpn = 'LPNLIM01' . str_pad($lpnCounter++, 8, '0', STR_PAD_LEFT);
                $lpn = ContenedorLpn::create([
                    'codigo_lpn' => $codigoLpn,
                    'sucursal_id' => $sucursalLima,
                    'ubicacion_id' => $ubicacion->id,
                    'estado' => 'CON_STOCK',
                    'tipo_lpn' => 'LPN',
                    'created_by' => 1,
                    'created_at' => Carbon::now(),
                    'updated_at' => Carbon::now(),
                ]);
                
                // Marcar ubicación como ocupada
                $ubicacion->update(['estado' => 'OCUPADO']);
                
                // Asignar unidades
                foreach ($chunk as $unidad) {
                    $contenidos[] = [
                        'contenedor_lpn_id' => $lpn->id,
                        'producto_id' => 4,
                        'compra_detalle_id' => null,
                        'lote_id' => $unidad->lote_id,
                        'unidad_fisica_id' => $unidad->id,
                        'cantidad' => 1,
                        'created_by' => 1,
                        'created_at' => Carbon::now(),
                        'updated_at' => Carbon::now(),
                    ];
                }
                $this->command->info("✅ LPN {$codigoLpn} → " . $chunk->count() . " Hondas");
            }

            // ========== YAMAHA (3 por LPN) ==========
            foreach ($yamahas->chunk(3) as $chunk) {
                $ubicacion = Ubicacion::where('sucursal_id', $sucursalLima)
                    ->where('tipo_almacenamiento', 'VIN')
                    ->where('estado', 'LIBRE')
                    ->first();
                
                if (!$ubicacion) {
                    $this->command->error("❌ No hay ubicaciones libres para LPN de Yamahas");
                    break;
                }
                
                $codigoLpn = 'LPNLIM01' . str_pad($lpnCounter++, 8, '0', STR_PAD_LEFT);
                $lpn = ContenedorLpn::create([
                    'codigo_lpn' => $codigoLpn,
                    'sucursal_id' => $sucursalLima,
                    'ubicacion_id' => $ubicacion->id,
                    'estado' => 'CON_STOCK',
                    'tipo_lpn' => 'LPN',
                    'created_by' => 1,
                    'created_at' => Carbon::now(),
                    'updated_at' => Carbon::now(),
                ]);
                
                $ubicacion->update(['estado' => 'OCUPADO']);
                
                foreach ($chunk as $unidad) {
                    $contenidos[] = [
                        'contenedor_lpn_id' => $lpn->id,
                        'producto_id' => 5,
                        'compra_detalle_id' => null,
                        'lote_id' => $unidad->lote_id,
                        'unidad_fisica_id' => $unidad->id,
                        'cantidad' => 1,
                        'created_by' => 1,
                        'created_at' => Carbon::now(),
                        'updated_at' => Carbon::now(),
                    ];
                }
                $this->command->info("✅ LPN {$codigoLpn} → " . $chunk->count() . " Yamahas");
            }

            // ========== KTMs (2 por LPN) ==========
            foreach ($ktms->chunk(2) as $chunk) {
                $ubicacion = Ubicacion::where('sucursal_id', $sucursalLima)
                    ->where('tipo_almacenamiento', 'VIN')
                    ->where('estado', 'LIBRE')
                    ->first();
                
                if (!$ubicacion) {
                    $this->command->error("❌ No hay ubicaciones libres para LPN de KTMs");
                    break;
                }
                
                $codigoLpn = 'LPNLIM01' . str_pad($lpnCounter++, 8, '0', STR_PAD_LEFT);
                $lpn = ContenedorLpn::create([
                    'codigo_lpn' => $codigoLpn,
                    'sucursal_id' => $sucursalLima,
                    'ubicacion_id' => $ubicacion->id,
                    'estado' => 'CON_STOCK',
                    'tipo_lpn' => 'LPN',
                    'created_by' => 1,
                    'created_at' => Carbon::now(),
                    'updated_at' => Carbon::now(),
                ]);
                
                $ubicacion->update(['estado' => 'OCUPADO']);
                
                foreach ($chunk as $unidad) {
                    $contenidos[] = [
                        'contenedor_lpn_id' => $lpn->id,
                        'producto_id' => 6,
                        'compra_detalle_id' => null,
                        'lote_id' => $unidad->lote_id,
                        'unidad_fisica_id' => $unidad->id,
                        'cantidad' => 1,
                        'created_by' => 1,
                        'created_at' => Carbon::now(),
                        'updated_at' => Carbon::now(),
                    ];
                }
                $this->command->info("✅ LPN {$codigoLpn} → " . $chunk->count() . " KTMs");
            }
        }
        
        // =============================================================
        // 5. GUARDAR CONTENIDOS
        // =============================================================
        
        foreach ($contenidos as $contenido) {
            LpnContenido::create($contenido);
        }
        
        // ✅ Habilitar restricciones
        Schema::enableForeignKeyConstraints();
        
        $this->command->info("\n✅ ========== SEEDER COMPLETADO ==========");
        $this->command->info("📦 Total registros creados: " . count($contenidos));
    }
}