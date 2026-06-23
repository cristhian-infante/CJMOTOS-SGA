<?php

namespace App\Models\Inventario;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\User;
use App\Models\General\Sucursal;
use App\Models\Inventario\Lote;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Models\Activity;


class ProductoStock extends Model
{
    use SoftDeletes, LogsActivity;

    protected $table = 'producto_stocks';

    protected $fillable = [
        'producto_id',
        'sucursal_id',
        'lote_id',
        'stock_actual',
        'stock_reservado',
        'stock_en_transito',
        'created_by',
        'updated_by',
        'deleted_by'
    ];

    // ========== RELACIONES ==========

    public function producto(): BelongsTo  { return $this->belongsTo(Producto::class); }
    public function sucursal(): BelongsTo  { return $this->belongsTo(Sucursal::class);}
    public function lote(): BelongsTo { return $this->belongsTo(Lote::class);}

    // ========== AUDITORIAS ===========
    public function creado_por(): BelongsTo { return $this->belongsTo(User::class, 'created_by');}
    public function actualizado_por(): BelongsTo { return $this->belongsTo(User::class, 'updated_by');}
    public function eliminado_por(): BelongsTo { return $this->belongsTo(User::class, 'deleted_by');}

    // ========== CONFIGURACION DE SPATIE ACTIVITYLOG =========== 
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Producto Stocks');
    }
    
    public function tapActivity(Activity $activity, string $eventName)
    {
        $descripcion = [
            'created'      => 'ha sido creado',
            'updated'      => 'ha sido actualizado',
            'deleted'      => 'ha sido enviado a la papelera',
            'restored'     => 'ha sido restaurado',
            'forceDeleted' => 'ha sido eliminado permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "El stock del producto " . $this->producto->nombre . " " . $descripcion . ".";
    }

    
}