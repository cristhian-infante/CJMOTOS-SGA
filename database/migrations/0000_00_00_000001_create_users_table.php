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
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->constrained('sucursales')->restrictOnDelete();
            $table->enum('tipo_documento', ['DNI', 'Pasaporte', 'Otro'])->default('DNI');
            $table->string('documento', 20)->unique();
            $table->string('nombres');                    // Nuevo: Nombre del usuario
            $table->string('apellidos');                  // Nuevo: Apellido del usuario
            $table->string('email')->unique();
            $table->string('username')->unique();        // Nuevo: Nombre de usuario para login
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->boolean('requiere_cambio_contrasena')->default(false);
            $table->string('telefono')->nullable();
            $table->string('direccion')->nullable();
            $table->enum('sexo', ['M', 'F', 'O'])->nullable();
            $table->boolean('esta_activo')->default(true);
            $table->rememberToken();
            $table->timestamps();
            $table->softDeletes();
            
            // Auditoría
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};
