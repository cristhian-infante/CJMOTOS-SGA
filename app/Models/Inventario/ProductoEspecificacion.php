<?php

namespace App\Models\Inventario;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\AuditoriaTrait;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class ProductoEspecificacion extends Model
{
    use SoftDeletes,LogsActivity;
    protected $table = 'producto_especificaciones';

    protected $fillable = [
        'producto_id', //

        // ── CATEGORIZACIÓN TÉCNICA GENERAL ─────────────────────────────
        'tipo_vehiculo',

        // ── MOTOR Y RENDIMIENTO (MOTOS Y CUATRIMOTOS) ──────────────────
        'cilindraje', //
        'ciclo_motor',
        'tipo_motor', //
        'nro_valvulas', //
        'potencia_maxima',
        'torque_maximo',
        'alimentacion', //
        'sistema_refrigeracion', //
        'sistema_encendido', //

        // ── TRANSMISIÓN Y TRACCIÓN ─────────────────────────────────────
        'tipo_transmision',
        'transmision_detalle', //
        'transmision_final',
        'tipo_traccion',
        'tipo_clutch',

        // ── CHASIS, SUSPENSIÓN Y FRENOS ────────────────────────────────
        'tipo_chasis',
        'suspension_delantera', //
        'suspension_trasera', //
        'freno_delantero_tipo', //
        'freno_trasero_tipo', //
        'tecnologia_frenado', // 

        // ── RUEDAS Y MEDIDAS ───────────────────────────────────────────
        'medida_neumatico_delantero', //
        'medida_neumatico_trasero', //
        'tipo_rin',

        // ── DIMENSIONES, CAPACIDADES Y CARGA ───────────────────────────
        'peso_seco_kg', //
        'capacidad_tanque_galones', //
        'capacidad_carga_kg',
        'dimensiones_largo_ancho_alto',
        'distancia_suelo_mm',
        'anio_fabricacion_modelo', //

        // ── EQUIPAMIENTO Y ELECTRÓNICA ─────────────────────────────────
        'norma_emisiones',
        'posicion_manejo',
        'tipo_iluminacion',
        'tipo_tablero',
        'extras_equipamiento',

        // ── FICHA PARA REPUESTOS / OTROS ───────────────────────────────
        'material_construccion', //
        'nro_parte_fabricante', //
        'modelos_compatibles', //
        'origen_pais', //

        // ── AUDITORÍA Y CONTROL ────────────────────────────────────────
        'created_by', //
        'updated_by', //
        'deleted_by', //
    ];

    //Auditoria
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }

    //Relacion 
    public function producto() { return $this->belongsTo(Producto::class); }
    
    //Loggeamos las auditorias
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('producto_especificaciones');
    }

    public function tapActivity(\Spatie\Activitylog\Models\Activity $activity, string $eventName)
    {
        $descripciones = [
        'created'      => 'ha sido creada',
        'updated'      => 'ha sido actualizada',
        'deleted'      => 'ha sido enviada a la papelera',
        'restored'     => 'ha sido restaurada',
        'forceDeleted' => 'ha sido eliminada permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "La ficha técnica del producto '{$this->producto->nombre}' " . $descripcion . ".";
    }
}
