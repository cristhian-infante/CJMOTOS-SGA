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
        Schema::create('motivo_cancelacion', function (Blueprint $table) {
            $table->id();
            $table->string('motivo', 150)->unique();
            $table->text('descripcion')->nullable();
            $table->enum('tipo', ['perdida', 'liberacion'])->default('perdida');
            
            $table->boolean('requiere_comentario')->default(true);
            
            $table->integer('orden')->default(0);
            
            $table->boolean('esta_activo')->default(true);
            
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
            
            // Índices para mejorar rendimiento
            $table->index('tipo');
            $table->index('esta_activo');
            $table->index('orden');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('motivo_cancelacion');
    }
};