<?php

namespace App\Models\Inventario;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use App\Models\Inventario\Producto;
use App\Models\Auth\User;

class Marca extends Model
{
    use SoftDeletes, LogsActivity;
    
    protected $table = 'marcas';

    protected $fillable = [
        'nombre',
        'descripcion',
        'esta_activo',
        'logo',
        'created_by',
        'updated_by',
        'deleted_by'
    ];

    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    // --- Relaciones ---
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }
    public function productos() { return $this->hasMany(Producto::class, 'marca_id'); }
    // --- Configuración de Spatie Activitylog ---

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Marcas');
    }
    
    public function tapActivity(\Spatie\Activitylog\Models\Activity $activity, string $eventName)
    {
        $descripciones = [
        'created'      => 'ha sido creado',
        'updated'      => 'ha sido actualizado',
        'deleted'      => 'ha sido enviado a la papelera',
        'restored'     => 'ha sido restaurado',
        'forceDeleted' => 'ha sido eliminado permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "La marca " . $this->nombre . " " . $descripcion . ".";
    }
}
