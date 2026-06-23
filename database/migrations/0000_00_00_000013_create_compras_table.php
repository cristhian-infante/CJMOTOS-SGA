<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('compras', function (Blueprint $table) {
            $table->id();
            $table->string('numero_orden')->unique();
            $table->enum('tipo_compra', ['local', 'internacional'])->default('local');
            $table->foreignId('proveedor_id')->constrained('proveedores');
            $table->foreignId('sucursal_destino_id')->constrained('sucursales');
            
            // Logística Aduanera
            $table->string('incoterm', 10)->nullable();
            $table->string('lugar_incoterm', 50)->nullable();
            $table->string('nro_dua', 20)->nullable();
            $table->string('nro_bl', 30)->nullable();

            // Costos Detallados
            $table->enum('moneda', ['PEN', 'USD', 'EUR'])->default('PEN');
            $table->decimal('tipo_cambio', 10, 4)->default(1.0000);
            $table->decimal('impuestos', 12, 2)->default(0);
            $table->decimal('gastos_envio', 12, 2)->default(0);
            $table->decimal('seguro', 12, 2)->default(0);
            $table->decimal('gastos_aduana', 12, 2)->default(0);
            $table->decimal('total', 12, 2)->default(0);

            // Estados y Fechas
            $table->enum('estado', [
                    'pendiente',           // 1. OC creada, sin unidades importadas
                    'confirmado',          // 2. Unidades importadas, listas para enviar a tránsito
                    'en_transito',         // 3. Enviada a tránsito
                    'en_recepcion',        // 4. Preparada para recepción
                    'recibido_parcial',    // 5. Recepción parcial (faltan unidades)
                    'recibido',            // 6. Recepción completa
                    'cancelado'            // 7. Cancelada
                ])->default('pendiente');
            $table->enum('estado_pago', ['pendiente', 'parcial', 'pagado'])->default('pendiente');
            $table->dateTime('fecha_compra');
            $table->dateTime('fecha_llegada_estimada');
            $table->dateTime('fecha_llegada_real')->nullable();
            
            $table->foreignId('metodo_pago_id')->nullable()->constrained('metodos_pago');
            $table->text('observaciones')->nullable();
            $table->foreignId('motivo_cancelacion_id')->nullable()->constrained('motivo_cancelacion')->nullOnDelete();
            // Auditoría
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('compras');
    }
};
