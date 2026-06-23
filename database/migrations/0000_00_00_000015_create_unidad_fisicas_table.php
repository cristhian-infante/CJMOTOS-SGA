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
       Schema::create('unidad_fisicas', function (Blueprint $table) {
            $table->id();
            
            $table->foreignId('compra_id')->constrained('compras')->cascadeOnDelete();
            $table->foreignId('producto_id')->constrained('productos')->cascadeOnDelete();
            $table->foreignId('lote_id')->constrained('lotes')->restrictOnDelete();
            
            $table->string('nro_serie_chasis', 50)->unique();
            $table->string('nro_motor', 50)->unique()->nullable();
            $table->string('color_nombre')->nullable();
            $table->year('anio_fabricacion')->nullable();
            $table->year('anio_modelo')->nullable();
            $table->enum('estado_stock', [
                        'pendiente',      // 1. Unidad importada, aún no enviada a tránsito
                        'en_transito',    // 2. Enviada a tránsito
                        'en_recepcion',   // 3. En proceso de recepción
                        'disponible',     // 4. Recibida y disponible para venta
                        'defectuoso',     // 5. Recibida pero defectuosa
                        'faltante',       // 6. No se recibió físicamente
                        'separado',       // 7. Separado para un cliente
                        'vendido',        // 8. Vendido
                        'cancelado',       // 9. Cancelado
                        'liberado'        // 10. Libre para reasignar a una nueva OC
                    ])->default('pendiente');

            $table->unsignedBigInteger('motivo_cancelacion_id')->nullable();
            $table->text('comentario_cancelacion')->nullable();

            // Auditores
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
        Schema::dropIfExists('unidad_fisicas');
    }
};
