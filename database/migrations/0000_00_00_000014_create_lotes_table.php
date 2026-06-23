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
        Schema::create('lotes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('producto_id')->constrained('productos')->onDelete('cascade');
            $table->foreignId('compra_id')->nullable()->constrained('compras')->onDelete('restrict');
            $table->string('numero_lote', 50); 
            // Los precios viven aquí, protegiendo el historial económico:
            $table->decimal('precio_compra_unitario', 12, 2)->default(0);
            $table->decimal('precio_venta_publico', 12, 2)->default(0);
            $table->decimal('precio_mayorista', 12, 2)->nullable();
            $table->enum('moneda', ['PEN', 'USD', 'CNY', 'EUR'])->default('PEN');
            $table->decimal('tipo_cambio', 10, 4)->nullable();
            // Información del Lote
            $table->date('fecha_fabricacion')->nullable();
            $table->date('fecha_vencimiento')->nullable();            
            // Auditoría
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            // Índice único para evitar duplicar lotes del mismo producto
            $table->unique(['producto_id', 'numero_lote'], 'idx_producto_lote_unico');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lotes');
    }
};
