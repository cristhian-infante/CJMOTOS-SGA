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
        Schema::create('producto_especificaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('producto_id')->unique()->constrained('productos')->cascadeOnDelete();

            // ── CATEGORIZACIÓN TÉCNICA GENERAL ─────────────────────────────
            $table->enum('tipo_vehiculo', ['Pistera', 'Chacra / Todo Terreno', 'Scooter', 'Cruiser', 'Cuatrimoto (ATV)', 'UTV', 'Carguero'])->nullable();

            // ── MOTOR Y RENDIMIENTO (MOTOS Y CUATRIMOTOS) ──────────────────
            $table->string('cilindraje', 50)->nullable(); // Ej: 292cc
            $table->enum('ciclo_motor', ['2 Tiempos (2T)', '4 Tiempos (4T)'])->nullable();
            $table->enum('tipo_motor', ['Monocilíndrico', 'Bicilíndrico', 'Tricilíndrico', 'Tetracilíndrico', 'V-Twin'])->nullable(); 
            $table->enum('nro_valvulas', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'])->nullable();
            $table->string('potencia_maxima', 100)->nullable(); // Ej: 28 HP @ 8500 RPM
            $table->string('torque_maximo', 100)->nullable();   // Ej: 25 Nm @ 7000 RPM
            $table->enum('alimentacion', ['Carburador', 'Inyección Electrónica (EFI)'])->nullable();
            $table->enum('sistema_refrigeracion', ['Aire', 'Líquida', 'Aceite', 'Aire asistido por ventilador'])->nullable(); // Ventilador es común en cuatrimotos fijas
            $table->enum('sistema_encendido', ['Eléctrico', 'Patada', 'Ambos'])->nullable();

            // ── TRANSMISIÓN Y TRACCIÓN ─────────────────────────────────────
            $table->enum('tipo_transmision', ['Mecánica', 'Automática (CVT)', 'Semiautomática'])->nullable();
            $table->string('transmision_detalle')->nullable(); // Ej: 6 velocidades / Automática con Reversa (R-N-H-L)
            $table->enum('transmision_final', ['Cadena', 'Cardán (Eje)', 'Correa'])->nullable(); // Cardán es rey en cuatrimotos
            $table->enum('tipo_traccion', ['2WD (4x2)', '4WD (4x4)', '4WD con Bloqueo de Diferencial'])->nullable(); // Exclusivo de cuatrimotos/UTVs
            $table->enum('tipo_clutch', ['Húmedo', 'Seco', 'Anti-rebote', 'Automático Centrífugo'])->nullable();

            // ── CHASIS, SUSPENSIÓN Y FRENOS ────────────────────────────────
            $table->enum('tipo_chasis', ['Tipo viga', 'Tipo tubular', 'Cuna de acero'])->nullable();
            $table->enum('suspension_delantera', ['Horquilla Telescópica', 'Horquilla Invertida', 'Doble brazo en A (Independiente)'])->nullable(); // Doble brazo en A es para Cuatrimotos
            $table->enum('suspension_trasera', ['Monoamortiguador', 'Doble Amortiguador', 'Brazo oscilante con doble amortiguador'])->nullable();
            
            $table->enum('freno_delantero_tipo', ['Tambor', 'Disco Hidráulico', 'Disco Ventilado', 'Doble Disco Hidráulico'])->nullable(); // Cuatrimotos llevan doble disco adelante
            $table->enum('freno_trasero_tipo', ['Tambor', 'Disco Hidráulico', 'Disco Ventilado'])->nullable();
            $table->enum('tecnologia_frenado', ['ABS Dual Channel', 'ABS Single Channel', 'CBS', 'Ninguno'])->nullable(); 

            // ── RUEDAS Y MEDIDAS ───────────────────────────────────────────
            $table->string('medida_neumatico_delantero')->nullable(); // Ej en Moto: 110/70-17 | Ej en Cuatrimoto: 25x8-12
            $table->string('medida_neumatico_trasero')->nullable();  // Ej en Moto: 140/75-17 | Ej en Cuatrimoto: 25x10-12
            $table->string('tipo_rin', 100)->nullable(); // Ej: Aleación, Radios de alambre, Acero estampado, Aluminio

            // ── DIMENSIONES, CAPACIDADES Y CARGA ───────────────────────────
            $table->decimal('peso_seco_kg', 8, 2)->nullable();
            $table->string('capacidad_tanque_galones')->nullable();
            $table->string('capacidad_carga_kg')->nullable(); // Muy buscado en Cuatrimotos y Cargueros
            $table->string('dimensiones_largo_ancho_alto')->nullable(); // Ej: 2150mm x 1150mm x 1200mm
            $table->string('distancia_suelo_mm')->nullable(); // Clave para cuatrimotos todo terreno
            $table->year('anio_fabricacion_modelo')->nullable();

            // ── EQUIPAMIENTO Y ELECTRÓNICA ─────────────────────────────────
            $table->enum('norma_emisiones', ['Euro 3', 'Euro 4', 'Euro 5', 'EPA'])->nullable();
            $table->enum('posicion_manejo', ['Agresiva', 'Ergonómica', 'Touring', 'Trabajo / Utilitaria'])->nullable();
            $table->enum('tipo_iluminacion', ['Halógeno', 'LED', 'Mixto'])->nullable();
            $table->enum('tipo_tablero', ['Analógico', 'Digital', 'Mixto', 'Pantalla TFT / LCD'])->nullable();
            $table->text('extras_equipamiento')->nullable()->comment('Ej: Winche eléctrico, Bola de remolque, Defensas, Protectores de puños');

            // ── FICHA PARA REPUESTOS / OTROS ───────────────────────────────
            $table->string('material_construccion')->nullable();
            $table->string('nro_parte_fabricante')->nullable()->comment('Código original de fábrica');
            $table->text('modelos_compatibles')->nullable()->comment('Lista de motos donde encaja');
            $table->string('origen_pais')->nullable();

            // ── AUDITORÍA Y CONTROL ────────────────────────────────────────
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
        Schema::dropIfExists('producto_especificaciones');
    }
};
