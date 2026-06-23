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
        Schema::create('productos', function (Blueprint $table) {
            $table->id();
            $table->string('codigo_sku', 50)->unique();
            $table->string('codigo_barras', 100)->nullable()->unique();
            $table->string('nombre', 200);
            $table->string('slug', 200)->unique();
            $table->text('descripcion_corta')->nullable();
            $table->longText('descripcion_detallada')->nullable();                
            $table->foreignId('categoria_id')->constrained('categorias')->onDelete('restrict');
            $table->foreignId('marca_id')->constrained('marcas')->onDelete('restrict');
            $table->decimal('porcentaje_igv', 5, 2)->default(18.00);
            $table->enum('unidad_medida', ['unidad', 'par', 'set', 'caja', 'litro', 'galon'])->default('unidad');
            $table->unsignedInteger('stock_minimo_alerta')->default(2);
            $table->boolean('es_vehiculo')->default(false);
            $table->boolean('maneja_lote')->default(false);
            $table->string('imagen_principal')->nullable();
            $table->boolean('esta_activo')->default(true);
            //Auditores
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['codigo_sku', 'codigo_barras']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('productos');
    }
};
