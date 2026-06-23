<?php

namespace App\Models\Inventario;
use App\Models\Auth\User;
use App\Models\General\Sucursal;
use App\Models\Inventario\Lote;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\Traits\HasActivity;
use Spatie\Activitylog\LogOptions;
use Illuminate\Database\Eloquent\SoftDeletes;

class LoteSucursal extends Model
{
    use LogsActivity, SoftDeletes;
    protected $table = 'lote_sucursal';
    
    protected $fillable = [
        'lote_id',
        'sucursal_id',
        'stock_actual',
        'stock_reservado',
        'stock_en_transito',
        'created_by',
        'updated_by',
        'deleted_by',
        'created_at',
        'updated_at',
        'deleted_at',
    ];

    //Audotorias
    public function creado_por(){return $this->belongsTo(User::class, 'created_by');}
    public function actualizado_por(){return $this->belongsTo(User::class, 'updated_by');}
    public function eliminado_por(){return $this->belongsTo(User::class, 'deleted_by');}

    //Relaciones
    public function lote(){return $this->belongsTo(Lote::class, 'lote_id');}
    public function sucursal(){return $this->belongsTo(Sucursal::class, 'sucursal_id');}

    public function inventarioRepuestos()
{
    return $this->hasManyThrough(
        \App\Models\Inventario\LoteSucursal::class, // Modelo de destino
        \App\Models\Inventario\Lote::class,         // Modelo intermedio
        'producto_id',                              // Llave foránea en tabla 'lotes'
        'lote_id',                                  // Llave foránea en tabla 'lote_sucursal'
        'id',                                       // Llave local en tabla 'productos'
        'id'                                        // Llave local en tabla 'lotes'
    );
}

    // Configuracion Spatie Activitylog
    
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    
    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('LoteSucursales');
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
        
        $activity->description = "El lote " . $this->nombre . " " . $descripcion . ".";
    }
}
