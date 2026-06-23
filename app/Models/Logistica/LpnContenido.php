<?php

namespace App\Models\Logistica;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Auth\User;
use App\Models\Inventario\Producto;
use App\Models\Inventario\UnidadFisica;
use App\Models\Compras\CompraDetalle;
use App\Models\Logistica\ContenedorLpn;
use App\Models\Inventario\Ubicacion;
use App\Models\Inventario\Lote;

class LpnContenido extends Model
{
    protected $table = 'lpn_contenidos';

    protected $fillable = [
        'contenedor_lpn_id',
        'producto_id',
        'compra_detalle_id',
        'lote_id',
        'unidad_fisica_id',
        'cantidad',
        'created_by',
        'updated_by',
        'deleted_by',
    ];

    //Relaciones
    public function contenedorLpn() { return $this->belongsTo(ContenedorLpn::class, 'contenedor_lpn_id'); }
    public function producto() { return $this->belongsTo(Producto::class, 'producto_id'); }
    public function lote() { return $this->belongsTo(Lote::class, 'lote_id'); }
    public function unidadFisica() { return $this->belongsTo(UnidadFisica::class, 'unidad_fisica_id'); }
    public function compraDetalle() { return $this->belongsTo(CompraDetalle::class, 'compra_detalle_id'); }
    public function ubicacion() { return $this->belongsTo(Ubicacion::class, 'ubicacion_id'); }

    
    //Auditoria
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }
    
    //Configuracion de Spatie ActivityLog
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('LPN Contenido');
    }

    public function tapActivity(\Spatie\Activitylog\Models\Activity $activity, string $eventName)
    {
        $descripciones = [
            'created'      => 'ha sido agregado',
            'updated'      => 'ha sido actualizado',
            'deleted'      => 'ha sido enviado a la papelera',
            'restored'     => 'ha sido restaurado',
            'forceDeleted' => 'ha sido eliminado permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "El LPN " . $this->codigo_lpn . " " . $descripcion . ".";
    }
}
