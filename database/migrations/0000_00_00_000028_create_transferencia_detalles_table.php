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
        Schema::create('transferencia_detalles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transferencia_id')->constrained('transferencias')->cascadeOnDelete();
            $table->foreignId('contenedor_lpn_id')->nullable()->constrained('contenedor_lpns');
            $table->foreignId('producto_id')->constrained('productos');

            $table->foreignId('lote_id')->nullable()->constrained('lotes')->nullOnDelete();
            $table->foreignId('unidad_fisica_id')->nullable()->constrained('unidad_fisicas');
            $table->integer('cantidad')->default(1);
            
            $table->integer('cantidad_recibida')->default(0);
            $table->text('observaciones_recepcion')->nullable();
            $table->decimal('costo_unitario', 12, 2)->default(0);
            //auditorias
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();     
            $table->timestamps();
            $table->softDeletes();

            $table->index(['transferencia_id', 'producto_id']);
            $table->index('cantidad_recibida');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transferencia_detalles');
    }
};
