<?php

namespace App\Models\Inventario;

use Illuminate\Database\Eloquent\Model;
use App\Models\Auth\User;
use App\Models\General\Sucursal;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Logistica\ContenedorLPN;

class Ubicacion extends Model
{
    use SoftDeletes, LogsActivity;
    
    protected $table = 'ubicaciones';

    protected $fillable = [
        'sucursal_id',
        'codigo_barras',
        'pasillo',
        'rack',
        'nivel',
        'estado',
        'tipo_almacenamiento',
        'capacidad_volumetrica',
        'created_by',
        'updated_by',
        'deleted_by',
    ];

    //Auditorias
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }   
    
    //Relaciones
    public function sucursal() { return $this->belongsTo(Sucursal::class, 'sucursal_id'); } 
    public function contenedores_lpn() { return $this->hasMany(ContenedorLPN::class, 'ubicacion_id'); }   

    //Configuración de Spatie Activitylog
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Ubicaciones');
    }

    public function tapActivity(\Spatie\Activitylog\Models\Activity $activity, string $eventName)
    {
        $sucursalNombre = $this->sucursal->nombre ?? 'Sucursal Desconocida';

        $descripciones = [
            'created'      => 'ha sido creada',
            'updated'      => 'ha sido actualizada',
            'deleted'      => 'ha sido enviada a la papelera',
            'restored'     => 'ha sido restaurada',
            'forceDeleted' => 'ha sido eliminada permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        // Mostramos información clave para identificarla
        $activity->description = "La ubicación " . $this->nombre . " " . $descripcion . ".";
    }   
}
