<?php

namespace App\Models\Inventario;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use App\Models\Inventario\Producto;
use App\Models\inventario\Ubicacion;
use App\Models\Auth\User;
use App\Models\Inventario\Lote;
use Spatie\Activitylog\Models\Activity;
use App\Models\Logistica\LpnContenido;
use App\Models\Compras\Compra;
use App\Models\Compras\MotivoCancelacion;
use App\Models\Inventario\Kardex;
use App\Models\Compras\CompraDetalle;
use App\Models\Logistica\DetalleTransferencia;

class UnidadFisica extends Model
{
    use SoftDeletes, LogsActivity;

    protected $table = 'unidad_fisicas';

    protected $fillable = [
        'compra_id',        
        'producto_id',
        'lote_id',
        'nro_serie_chasis',
        'nro_motor',
        'color_nombre',
        'anio_fabricacion',
        'anio_modelo',
        'estado_stock',
        'motivo_cancelacion_id',
        'comentario_cancelacion',
        'created_by',
        'updated_by',
        'deleted_at', 
    ];

    // ======== AUDITORIAS =========
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }

    // ======== RELACIONES =========
    public function producto() { return $this->belongsTo(Producto::class, 'producto_id'); }
    public function ubicacion() { return $this->belongsTo(Ubicacion::class, 'ubicacion_id'); }
    public function lote() { return $this->belongsTo(Lote::class); }
    public function lpnContenidos(){ return $this->hasMany(LpnContenido::class); }
    public function ventaDetalles(){ return $this->hasMany(VentaDetalle::class);}
    public function kardex(){ return $this->hasMany(Kardex::class);}
    public function orden_compra() { return $this->belongsTo(Compra::class, 'compra_id'); }
    public function motivo_cancelacion() { return $this->belongsTo(MotivoCancelacion::class, 'motivo_cancelacion_id'); }
    public function detalle_oc() { return $this->belongsTo(CompraDetalle::class, 'detalle_oc_id'); }
    public function transferenciaDetalle(){ return $this->hasOne(DetalleTransferencia::class, 'unidad_fisica_id'); }
 

    // ======== CONFIGURACION DE SPATIE ACTIVITYLOG ===========
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];
    
    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Unidades Físicas');
    }
    
    public function tapActivity(Activity $activity, string $eventName)
    {
        $productoNombre = $this->producto->nombre ?? 'Producto Desconocido';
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
        $activity->description = "La unidad física (Chasis: {$this->nro_serie_chasis}) del producto " . $productoNombre . " en la sucursal " . $sucursalNombre . " " . $descripcion . ".";
    }
}
