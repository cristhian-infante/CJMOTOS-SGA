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
        Schema::create('venta_detalles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('venta_id')->constrained('ventas')->cascadeOnDelete();
            $table->foreignId('producto_id')->constrained('productos');   
            $table->foreignId('lote_id')->nullable()->constrained('lotes');         
            $table->foreignId('unidad_fisica_id')->nullable()->constrained('unidad_fisicas');   
            $table->foreignId('contenedor_lpn_id')->nullable()->constrained('contenedor_lpns');      
            $table->integer('cantidad');
            $table->decimal('precio_unitario', 12, 2);
            $table->decimal('subtotal', 12, 2);
            $table->decimal('descuento', 12, 2)->default(0);
            
            
            // ── NUEVOS CAMPOS PARA CONTROL DE MARGEN ────────────────────────
            $table->decimal('costo_unitario', 12, 2)->nullable()->comment('Costo del producto al momento de venta');
            $table->decimal('comision_detalle', 12, 2)->default(0)->comment('Comisión específica para este detalle');
            $table->decimal('margen_ganancia', 12, 2)->nullable()->comment('Margen = precio_venta - costo');
            
            // ── AUDITORÍA ──────────────────────────────────────────────────
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
            
            // ── ÍNDICES ────────────────────────────────────────────────────
            $table->index(['venta_id', 'producto_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('venta_detalles');
    }
};
