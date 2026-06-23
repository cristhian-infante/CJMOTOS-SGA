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
       Schema::create('lpn_contenidos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contenedor_lpn_id')->constrained('contenedor_lpns')->cascadeOnDelete();
            $table->foreignId('producto_id')->constrained('productos');
            $table->foreignId('compra_detalle_id')->nullable()->constrained('compra_detalles');
            $table->foreignId('lote_id')->nullable()->constrained('lotes')->nullOnDelete();
            $table->foreignId('unidad_fisica_id')->nullable()->constrained('unidad_fisicas');
            $table->integer('cantidad')->default(1);
            
            // Auditores            
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['contenedor_lpn_id', 'lote_id', 'unidad_fisica_id'], 'lpn_unidad_unico');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lpn_contenidos');
    }
};
