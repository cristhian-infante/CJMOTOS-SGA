<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('proveedores', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            //Información Legal e Identidad
            $table->string('ruc', 11)->unique();
            $table->string('razon_social');
            $table->string('nombre_comercial')->nullable();
            
            // Datos de contacto
            $table->string('contacto_nombre')->nullable();
            $table->string('correo')->nullable();
            $table->string('telefono', 20)->nullable();
            $table->string('whatsapp', 20)->nullable();
            $table->string('direccion')->nullable();
            $table->string('web')->nullable();
            
            // Datos fiscales y legales
            $table->enum('tipo_persona', ['natural', 'juridica'])->default('juridica');
            $table->string('representante_legal', 200)->nullable();
            $table->string('codigo_contribuyente', 50)->nullable();
            
            // Datos de importación 
            $table->string('pais_origen', 100)->nullable();
            $table->string('codigo_aduanero', 50)->nullable();
            $table->string('numero_partida_arancelaria', 20)->nullable();
            $table->enum('incoterm', ['FOB', 'CIF', 'EXW', 'FCA', 'CPT'])->nullable();
            $table->string('puerto_embarque', 100)->nullable();
            $table->string('puerto_llegada', 100)->nullable();
            $table->integer('tiempo_entrega_dias')->nullable()->comment('Lead time de importación en días');
            $table->boolean('es_importador_directo')->default(false);
            
            // Moneda y condiciones financieras
            $table->enum('moneda_contrato', ['PEN', 'USD', 'CNY', 'EUR'])->default('PEN');
            $table->boolean('ajuste_tipo_cambio')->default(false);
            $table->tinyInteger('plazo_credito_dias')->default(0);
            $table->decimal('descuento_volumen_porcentaje', 5, 2)->default(0);
            $table->enum('condicion_pago', ['contado', 'credito', 'mixto'])->default('contado');
            
            // Datos bancarios
            $table->string('banco', 100)->nullable();
            $table->string('numero_cuenta', 30)->nullable();
            $table->enum('tipo_cuenta', ['ahorros', 'corriente'])->nullable();
            $table->string('cci', 30)->nullable();
            
            // Perfil comercial
            $table->boolean('es_fabricante')->default(false);
            $table->boolean('es_distribuidor')->default(true);
            $table->integer('stock_minimo_compra')->nullable()->comment('Pedido mínimo en unidades');
            
            // Control de calidad (Corregido a entero)
            $table->integer('politica_devolucion_dias')->default(7);
            $table->boolean('certificacion_calidad')->default(false);
            $table->date('fecha_ultima_auditoria_calidad')->nullable();
            $table->date('fecha_certificacion_iso')->nullable();
            
            // Estado y observaciones
            $table->boolean('esta_activo')->default(true);  
            $table->text('observaciones')->nullable();
            $table->json('marcas_suministradas_ids')->nullable();
            $table->json('categorias_suministradas_ids')->nullable();
            $table->json('sucursales_cobertura_ids')->nullable();
            $table->enum('clasificacion', ['local', 'nacional', 'internacional'])->default('nacional');
            
            // Auditorías        
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            // ============ ÍNDICES OPTIMIZADOS ============
            $table->index('razon_social');
            $table->index('nombre_comercial');
            $table->index('correo');
            
            // Índices compuestos (Sin duplicados individuales innecesarios)
            $table->index(['clasificacion', 'esta_activo'], 'idx_prov_cla_act');
            $table->index(['pais_origen', 'moneda_contrato'], 'idx_prov_pai_mon');
            $table->index(['es_importador_directo', 'es_fabricante', 'es_distribuidor'], 'idx_prov_perfil');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('proveedores');
    }
};